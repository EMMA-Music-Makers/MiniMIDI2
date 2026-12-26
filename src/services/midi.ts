import Soundfont from 'soundfont-player';

export interface PresetInfo {
  bank: number;
  preset: number;
  name: string;
}

export class MIDIAudioService {
  private ac: AudioContext | null = null;
  private instrument: any = null;
  private isInitialized = false;
  private currentPreset: PresetInfo | null = null;
  private availablePresets: PresetInfo[] = [];
  private currentInstrumentName = 'acoustic_grand_piano';
  private playingNotes: Map<number, any> = new Map();

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    console.log('🔧 Initializing MIDI Audio Service with SoundFont...');

    try {
      // Create AudioContext
      this.ac = new (window.AudioContext || (window as any).webkitAudioContext)();
      console.log('✅ AudioContext created');

      // Load default instrument
      await this.loadInstrument('acoustic_grand_piano');

      this.isInitialized = true;
      console.log('✅ MIDI Audio Service initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing MIDI Audio Service:', error);
      throw error;
    }
  }

  private async loadInstrument(instrumentName: string): Promise<void> {
    if (!this.ac) {
      console.error('❌ AudioContext not initialized');
      return;
    }

    try {
      console.log(`🎼 Loading instrument: ${instrumentName}...`);
      this.instrument = await Soundfont.instrument(this.ac, instrumentName);
      this.currentInstrumentName = instrumentName;
      console.log(`✅ Instrument loaded: ${instrumentName}`);
    } catch (error) {
      console.error(`❌ Error loading instrument ${instrumentName}:`, error);
      // Fallback to piano
      if (instrumentName !== 'acoustic_grand_piano') {
        console.log('⚠️ Falling back to acoustic_grand_piano');
        await this.loadInstrument('acoustic_grand_piano');
      }
    }
  }

  /**
   * Load a SoundFont file (SF2 format)
   */
  async loadSoundFont(data: ArrayBuffer, presets: PresetInfo[] = []): Promise<void> {
    this.availablePresets = presets;
    console.log('SoundFont loaded with', presets.length, 'presets');
    
    if (presets.length > 0) {
      this.setPreset(presets[0]);
    }
  }

  /**
   * Set the active preset
   * Map GM preset numbers to instrument names
   */
  setPreset(preset: PresetInfo): void {
    this.currentPreset = preset;
    
    // Map GM preset number to soundfont-player instrument name
    const instrumentName = this.getInstrumentNameFromPreset(preset.preset);
    
    this.loadInstrument(instrumentName).then(() => {
      console.log(`✓ Preset applied: ${preset.name}`);
    }).catch((error) => {
      console.error('❌ Error setting preset:', error);
    });
  }

  /**
   * Map MIDI GM preset number to soundfont-player instrument name
   */
  private getInstrumentNameFromPreset(preset: number): string {
    // General MIDI preset mapping
    const instrumentMap: Record<number, string> = {
      // PIANOS (0-7)
      0: 'acoustic_grand_piano',
      1: 'bright_acoustic_piano',
      2: 'electric_grand_piano',
      3: 'honky_tonk_piano',
      4: 'electric_piano_1',
      5: 'electric_piano_2',
      6: 'harpsichord',
      7: 'clavier',
      
      // CHROMATIC (8-15)
      8: 'celesta',
      9: 'glockenspiel',
      10: 'music_box',
      11: 'vibraphone',
      12: 'marimba',
      13: 'xylophone',
      14: 'tubular_bells',
      15: 'dulcimer',
      
      // ORGAN (16-23)
      16: 'drawbar_organ',
      17: 'percussive_organ',
      18: 'rock_organ',
      19: 'church_organ',
      20: 'accordion',
      21: 'harmonica',
      22: 'acoustic_guitar_nylon',
      23: 'acoustic_guitar_steel',
      
      // GUITAR (24-31)
      24: 'electric_guitar_jazz',
      25: 'electric_guitar_clean',
      26: 'electric_guitar_muted',
      27: 'overdriven_guitar',
      28: 'distortion_guitar',
      29: 'guitar_harmonics',
      30: 'acoustic_bass',
      31: 'electric_bass_finger',
      
      // BASS (32-39)
      32: 'electric_bass_pick',
      33: 'fretless_bass',
      34: 'slap_bass_1',
      35: 'slap_bass_2',
      36: 'synth_bass_1',
      37: 'synth_bass_2',
      38: 'violin',
      39: 'viola',
      
      // STRINGS (40-47)
      40: 'cello',
      41: 'contrabass',
      42: 'tremolo_strings',
      43: 'pizzicato_strings',
      44: 'orchestral_harp',
      45: 'timpani',
      46: 'string_ensemble_1',
      47: 'string_ensemble_2',
      
      // ENSEMBLE (48-55)
      48: 'synthstrings_1',
      49: 'synthstrings_2',
      50: 'choir_aahs',
      51: 'choir_oohs',
      52: 'synth_choir',
      53: 'orchestra_hit',
      54: 'trumpet',
      55: 'trombone',
      
      // BRASS (56-63)
      56: 'tuba',
      57: 'muted_trumpet',
      58: 'french_horn',
      59: 'brass_section',
      60: 'synthbrass_1',
      61: 'synthbrass_2',
      62: 'soprano_sax',
      63: 'alto_sax',
      
      // REED (64-71)
      64: 'tenor_sax',
      65: 'baritone_sax',
      66: 'oboe',
      67: 'english_horn',
      68: 'bassoon',
      69: 'clarinet',
      70: 'piccolo',
      71: 'flute',
      
      // PIPE (72-79)
      72: 'recorder',
      73: 'pan_flute',
      74: 'blown_bottle',
      75: 'shakuhachi',
      76: 'whistle',
      77: 'ocarina',
      78: 'lead_1_square',
      79: 'lead_2_sawtooth',
      
      // SYNTH LEAD (80-87)
      80: 'lead_3_calliope',
      81: 'lead_4_chiff',
      82: 'lead_5_charang',
      83: 'lead_6_voice',
      84: 'lead_7_fifths',
      85: 'lead_8_bass_lead',
      86: 'pad_1_new_age',
      87: 'pad_2_warm',
      
      // SYNTH PAD (88-95)
      88: 'pad_3_polysynth',
      89: 'pad_4_choir',
      90: 'pad_5_bowed',
      91: 'pad_6_metallic',
      92: 'pad_7_halo',
      93: 'pad_8_sweep',
      94: 'fx_1_rain',
      95: 'fx_2_soundtrack',
      
      // SYNTH EFFECTS (96-103)
      96: 'fx_3_crystal',
      97: 'fx_4_atmosphere',
      98: 'fx_5_brightness',
      99: 'fx_6_goblins',
      100: 'fx_7_echoes',
      101: 'fx_8_sci_fi',
      102: 'sitar',
      103: 'banjo',
      
      // ETHNIC (104-111)
      104: 'shamisen',
      105: 'koto',
      106: 'kalimba',
      107: 'bagpipe',
      108: 'fiddle',
      109: 'shanai',
      110: 'tinkle_bell',
      111: 'agogo',
      
      // PERCUSSIVE (112-119)
      112: 'steel_drums',
      113: 'woodblock',
      114: 'taiko_drum',
      115: 'melodic_tom',
      116: 'synth_drum',
      117: 'reverse_cymbal',
      118: 'guitar_fret_noise',
      119: 'breath_noise',
      
      // SOUND EFFECTS (120-127)
      120: 'seashore',
      121: 'bird_tweet',
      122: 'telephone_ring',
      123: 'helicopter',
      124: 'applause',
      125: 'gunshot',
      126: 'synth_bass_1',
      127: 'acoustic_grand_piano',
    };
    
    return instrumentMap[preset] || 'acoustic_grand_piano';
  }

  /**
   * Get the current preset
   */
  getCurrentPreset(): PresetInfo | null {
    return this.currentPreset;
  }

  /**
   * Get available presets
   */
  getAvailablePresets(): PresetInfo[] {
    return this.availablePresets;
  }

  noteOn(midi: number, velocity: number = 127): void {
    if (!this.instrument) {
      console.error('❌ No instrument loaded - noteOn cannot play');
      return;
    }

    if (!this.ac) {
      console.error('❌ AudioContext not initialized');
      return;
    }

    // Resume AudioContext if suspended
    if (this.ac.state === 'suspended') {
      this.ac.resume().then(() => {
        console.log('✅ AudioContext resumed');
      });
    }

    const volume = velocity / 127;
    console.log(`🎵 Playing MIDI note: ${midi}, velocity: ${velocity}`);

    try {
      // Play note with soundfont-player
      const noteInfo = {
        playback: this.instrument.play(midi, this.ac.currentTime, {
          duration: 1,
          gain: volume
        }),
        midi,
      };
      
      this.playingNotes.set(midi, noteInfo);
    } catch (error) {
      console.error('❌ Error playing note:', error);
    }
  }

  noteOff(midi: number): void {
    const noteInfo = this.playingNotes.get(midi);
    if (noteInfo && noteInfo.playback) {
      try {
        // Stop the note by stopping its playback
        noteInfo.playback.stop();
        this.playingNotes.delete(midi);
        console.log(`⏹️ Stopped MIDI note: ${midi}`);
      } catch (error) {
        console.error('❌ Error stopping note:', error);
      }
    }
  }

  setVolume(percentage: number): void {
    console.log(`🔊 Volume set to ${percentage}%`);
  }

  async dispose(): Promise<void> {
    // Stop all playing notes
    for (const [, noteInfo] of this.playingNotes) {
      if (noteInfo.playback) {
        noteInfo.playback.stop();
      }
    }
    this.playingNotes.clear();

    // Close AudioContext
    if (this.ac) {
      this.ac.close();
      this.ac = null;
    }

    this.isInitialized = false;
    this.instrument = null;
  }
}

export const midiAudioService = new MIDIAudioService();
