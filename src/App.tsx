import React, { useState, useEffect } from 'react';
import { Instrument, SerialMessage } from './types';
import { AppHeader } from './components/AppHeader';
import { ConfigTab } from './components/ConfigTab';
import { DiagnosticTab } from './components/DiagnosticTab';
import { GameTab } from './components/GameTab';
import { serialService } from './services/serial';
import { db, getInstrumentConfig, saveInstrumentConfig } from './services/database';
import { midiAudioService, PresetInfo } from './services/midi';
import { soundFontService, SoundFontPreset } from './services/soundfont';
import { DEFAULT_INSTRUMENTS } from './data/defaults';
import './styles/global.css';
import './styles/AppHeader.css';

function App() {
  const [connected, setConnected] = useState(false);
  const [showPanel, setShowPanel] = useState<'none' | 'config' | 'diagnostic' | 'game'>('none');
  const [selectedInstrument, setSelectedInstrument] = useState(1);
  const [currentSoundFont, setCurrentSoundFont] = useState<string | null>(null);
  const [availableSoundFonts, setAvailableSoundFonts] = useState<string[]>([]);
  const [availablePresets, setAvailablePresets] = useState<PresetInfo[]>([]);
  const [currentPreset, setCurrentPreset] = useState<PresetInfo | null>(null);
  
  const [instruments, setInstruments] = useState<Record<number, Instrument>>({
    1: { id: 1, name: 'MiniMIDI 1 (Vermell)', color: '#FF5252', sets: DEFAULT_INSTRUMENTS[1].sets, battery: 0, rssiInstrument: 0, rssiReceptor: 0, latency: 0, set: 1, lastSeen: 0, active: true, recentActivity: [] },
    2: { id: 2, name: 'MiniMIDI 2 (Blau)', color: '#2196F3', sets: DEFAULT_INSTRUMENTS[2].sets, battery: 0, rssiInstrument: 0, rssiReceptor: 0, latency: 0, set: 1, lastSeen: 0, active: true, recentActivity: [] },
    3: { id: 3, name: 'MiniMIDI 3 (Verd)', color: '#4CAF50', sets: DEFAULT_INSTRUMENTS[3].sets, battery: 0, rssiInstrument: 0, rssiReceptor: 0, latency: 0, set: 1, lastSeen: 0, active: true, recentActivity: [] }
  });

  // Initialize
  useEffect(() => {
    const initializeApp = async () => {
      console.log('ðŸš€ App initialization starting...');
      
      // Initialize MIDI Audio Service with SoundFont
      await midiAudioService.initialize();

      // Load saved configurations from IndexedDB
      for (let id = 1; id <= 3; id++) {
        try {
          const savedConfig = await getInstrumentConfig(id);
          if (savedConfig) {
            setInstruments(prev => ({
              ...prev,
              [id]: { ...prev[id], sets: savedConfig }
            }));
          }
        } catch (error) {
          console.error(`Error loading config for instrument ${id}:`, error);
        }
      }

      // Load SoundFont list
      try {
        const soundfonts = await soundFontService.listSoundFonts();
        const names = soundfonts.map(sf => sf.name);
        setAvailableSoundFonts(names);

        // Load current SoundFont
        const current = await soundFontService.getCurrentSoundFont();
        setCurrentSoundFont(current);

        // If we have a current soundfont, load its presets
        if (current) {
          const data = await soundFontService.getSoundFont(current);
          if (data) {
            const presets = await soundFontService.extractPresetsFromSoundFont(data);
            setAvailablePresets(presets);

            // Load saved preset
            const savedPreset = await soundFontService.getCurrentPreset();
            if (savedPreset) {
              const [bank, preset] = savedPreset.split(':').map(Number);
              const presetInfo = presets.find(p => p.bank === bank && p.preset === preset);
              if (presetInfo) {
                setCurrentPreset(presetInfo);
                midiAudioService.setPreset(presetInfo);
              }
            } else if (presets.length > 0) {
              // Default to first preset
              setCurrentPreset(presets[0]);
              midiAudioService.setPreset(presets[0]);
            }

            // Load SoundFont to audio service
            await midiAudioService.loadSoundFont(data, presets);
          }
        }
      } catch (error) {
        console.error('Error loading SoundFont list:', error);
      }
    };

    // Add global click handler to resume AudioContext (browser policy)
    // This must happen FIRST before MIDI notes are played
    let audioContextResumed = false;
    
    const resumeAudioContext = async () => {
      if (audioContextResumed) return; // Only do this once
      
      console.log('â–¶ï¸ User gesture detected - AudioContext will be resumed');
      audioContextResumed = true;
    };

    // Attach to multiple events to ensure we catch user interaction
    document.addEventListener('click', resumeAudioContext);
    document.addEventListener('touchstart', resumeAudioContext);
    document.addEventListener('keydown', resumeAudioContext);

    initializeApp();

    return () => {
      document.removeEventListener('click', resumeAudioContext);
      document.removeEventListener('touchstart', resumeAudioContext);
      document.removeEventListener('keydown', resumeAudioContext);
    };
  }, []);

  // Serial communication handler
  useEffect(() => {
    const unsubscribe = serialService.subscribe((message: SerialMessage) => {
      if (message.type === 'READY') {
        setConnected(true);
        console.log('Receptor ready');
      } else if (message.type === 'TELEMETRY' && message.instrumentId) {
        setInstruments(prev => ({
          ...prev,
          [message.instrumentId!]: {
            ...prev[message.instrumentId!],
            battery: message.battery || 0,
            rssiInstrument: message.rssiInstrument || 0,
            rssiReceptor: message.rssiReceptor || 0,
            set: message.set || 1,
            lastSeen: Date.now()
          }
        }));
      } else if (message.type === 'ACTIVITY' && message.instrumentId) {
        // Handle MIDI activity from buttons and store recent activity
        const instrument = instruments[message.instrumentId];
        if (instrument && message.element && message.value !== undefined) {
          // Store recent activity (keep last 20 events)
          const newActivity = {
            element: message.element,
            value: message.value,
            timestamp: Date.now()
          };
          
          setInstruments(prev => ({
            ...prev,
            [message.instrumentId!]: {
              ...prev[message.instrumentId!],
              recentActivity: [newActivity, ...prev[message.instrumentId!].recentActivity].slice(0, 20)
            }
          }));

          if (message.element >= 1 && message.element <= 4) {
            // Button press
            const note = instrument.sets[instrument.set - 1][message.element - 1];
            if (message.value === 1) {
              // Note ON
              console.log(`ðŸŽµ Note ON: instrumentId=${message.instrumentId}, element=${message.element}, note=${note}`);
              midiAudioService.noteOn(note, 127);
            } else {
              // Note OFF
              console.log(`ðŸ”‡ Note OFF: instrumentId=${message.instrumentId}, element=${message.element}, note=${note}`);
              midiAudioService.noteOff(note);
            }
          }
        }
      }
    });

    return unsubscribe;
  }, [instruments]);

  const handleConnectSerial = async () => {
    try {
      const success = await serialService.connect();
      if (success) {
        setConnected(true);
      } else {
        setConnected(false);
      }
    } catch (error) {
      console.error('Connection error:', error);
      setConnected(false);
    }
  };

  const handleDisconnectSerial = async () => {
    await serialService.disconnect();
    setConnected(false);
  };

  const handleUpdateInstrument = (id: number, sets: number[][]) => {
    setInstruments(prev => ({
      ...prev,
      [id]: { ...prev[id], sets }
    }));
  };

  const handleUpdateAllInstruments = (newInstruments: Record<number, Instrument>) => {
    setInstruments(newInstruments);
  };

  const handleSoundFontLoad = async (file: File) => {
    try {
      const metadata = await soundFontService.saveSoundFont(file);
      setCurrentSoundFont(metadata.name);
      setAvailableSoundFonts(prev => [...prev, metadata.name]);

      // Load SoundFont to audio service
      const data = await soundFontService.getSoundFont(metadata.name);
      if (data) {
        // Extract presets from the SF2 file
        const presets = await soundFontService.extractPresetsFromSoundFont(data);
        setAvailablePresets(presets);

        // Set first preset as default
        if (presets.length > 0) {
          setCurrentPreset(presets[0]);
          midiAudioService.setPreset(presets[0]);
          await soundFontService.setCurrentPreset(`${presets[0].bank}:${presets[0].preset}`);
        }

        // Load SoundFont to audio service
        await midiAudioService.loadSoundFont(data, presets);
      }

      console.log('SoundFont loaded:', metadata.name);
    } catch (error) {
      console.error('Error loading SoundFont:', error);
      alert('Error loading SoundFont: ' + (error as Error).message);
    }
  };

  const handleSoundFontSelect = async (name: string) => {
    try {
      setCurrentSoundFont(name);
      await soundFontService.setCurrentSoundFont(name);

      // Load SoundFont to audio service
      const data = await soundFontService.getSoundFont(name);
      if (data) {
        // Extract presets from the SF2 file
        const presets = await soundFontService.extractPresetsFromSoundFont(data);
        setAvailablePresets(presets);

        // Load saved preset or default to first
        const savedPreset = await soundFontService.getCurrentPreset();
        if (savedPreset) {
          const [bank, preset] = savedPreset.split(':').map(Number);
          const presetInfo = presets.find(p => p.bank === bank && p.preset === preset);
          if (presetInfo) {
            setCurrentPreset(presetInfo);
            midiAudioService.setPreset(presetInfo);
          }
        } else if (presets.length > 0) {
          setCurrentPreset(presets[0]);
          midiAudioService.setPreset(presets[0]);
          await soundFontService.setCurrentPreset(`${presets[0].bank}:${presets[0].preset}`);
        }

        // Load SoundFont to audio service
        await midiAudioService.loadSoundFont(data, presets);
      }
    } catch (error) {
      console.error('Error selecting SoundFont:', error);
      alert('Error selecting SoundFont: ' + (error as Error).message);
    }
  };

  const handlePresetSelect = async (bank: number, preset: number) => {
    try {
      const presetInfo = availablePresets.find(p => p.bank === bank && p.preset === preset);
      if (presetInfo) {
        setCurrentPreset(presetInfo);
        midiAudioService.setPreset(presetInfo);
        await soundFontService.setCurrentPreset(`${bank}:${preset}`);
        console.log('Preset changed to:', presetInfo.name);
      }
    } catch (error) {
      console.error('Error selecting preset:', error);
    }
  };

  return (
    <div className="app">
      <AppHeader
        connected={connected}
        showPanel={showPanel}
        currentSoundFont={currentSoundFont}
        currentPreset={currentPreset}
        onConnect={handleConnectSerial}
        onDisconnect={handleDisconnectSerial}
        onTogglePanel={setShowPanel}
        onSoundFontLoad={handleSoundFontLoad}
        onSoundFontSelect={handleSoundFontSelect}
        onPresetSelect={handlePresetSelect}
        availableSoundFonts={availableSoundFonts}
        availablePresets={availablePresets}
      />

      <div className="tab-content">
        {showPanel === 'config' && (
          <ConfigTab
            instruments={instruments}
            selectedInstrument={selectedInstrument}
            onSelectInstrument={setSelectedInstrument}
            onUpdateInstrument={handleUpdateInstrument}
            onUpdateAllInstruments={handleUpdateAllInstruments}
            currentSoundFont={currentSoundFont}
          />
        )}
        {showPanel === 'diagnostic' && (
          <DiagnosticTab
            instruments={instruments}
            connected={connected}
          />
        )}
        {showPanel === 'game' && (
          <GameTab
            instruments={instruments}
            connected={connected}
            recentActivity={instruments[1].recentActivity.length > 0 || instruments[2].recentActivity.length > 0 || instruments[3].recentActivity.length > 0
              ? {
                  1: instruments[1].recentActivity[0] || { element: 0, value: 0, timestamp: 0 },
                  2: instruments[2].recentActivity[0] || { element: 0, value: 0, timestamp: 0 },
                  3: instruments[3].recentActivity[0] || { element: 0, value: 0, timestamp: 0 },
                }
              : { 1: { element: 0, value: 0, timestamp: 0 }, 2: { element: 0, value: 0, timestamp: 0 }, 3: { element: 0, value: 0, timestamp: 0 } }
            }
            onUpdateInstruments={handleUpdateAllInstruments}
          />
        )}
      </div>
    </div>
  );
}

export default App;


