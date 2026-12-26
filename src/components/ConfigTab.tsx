
import React, { useState, useEffect } from 'react';
import { Instrument, midiNumberToName, DEFAULT_NOTES_MIN, DEFAULT_NOTES_MAX } from '../types';
import { saveInstrumentConfig } from '../services/database';
import { BUTTON_COLORS, BUTTON_NAMES } from '../data/defaults';
import '../styles/ConfigTab.css';
import { NotesConfig } from './NotesConfig';

interface ConfigTabProps {
  instruments: Record<number, Instrument>;
  selectedInstrument: number;
  onSelectInstrument: (id: number) => void;
  onUpdateInstrument: (id: number, sets: number[][]) => void;
  onUpdateAllInstruments?: (instruments: Record<number, Instrument>) => void;
  currentSoundFont?: string | null;
}

export const ConfigTab: React.FC<ConfigTabProps> = ({
  instruments,
  selectedInstrument,
  onSelectInstrument,
  onUpdateInstrument,
  onUpdateAllInstruments,
  currentSoundFont
}) => {
  const [selectedSet, setSelectedSet] = useState(0);
  const [selectedButton, setSelectedButton] = useState<number | null>(null);
  const [currentNote, setCurrentNote] = useState<number>(60);

  const instrument = instruments[selectedInstrument];
  if (!instrument) return <div>No instrument selected</div>;

  const handleNoteChange = (buttonIdx: number, note: number) => {
    const newSets = instrument.sets.map(set => [...set]);
    newSets[selectedSet][buttonIdx] = note;
    onUpdateInstrument(selectedInstrument, newSets);
    saveInstrumentConfig(selectedInstrument, newSets);
  };

  const handlePlayNote = (note: number) => {
    setCurrentNote(note);
  };

  return (
    <div className="config-tab">
      <h1>âš™ï¸ ConfiguraciÃ³</h1>

      {/* Instrument Selector */}
      <div className="instrument-selector">
        <h2>Selecciona Instrument</h2>
        <div className="button-group">
          {[1, 2, 3].map(id => (
            <button
              key={id}
              className={`instrument-btn ${selectedInstrument === id ? 'active' : ''}`}
              style={{ borderColor: instruments[id]?.color || '#000' }}
              onClick={() => onSelectInstrument(id)}
            >
              {instruments[id]?.name || `Instrument ${id}`}
            </button>
          ))}
        </div>
      </div>

      {/* Set Selector */}
      <div className="set-selector">
        <h2>Selecciona Set</h2>
        <div className="button-group">
          {[0, 1, 2, 3].map(setIdx => (
            <button
              key={setIdx}
              className={`set-btn ${selectedSet === setIdx ? 'active' : ''}`}
              onClick={() => setSelectedSet(setIdx)}
            >
              Set {setIdx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Button Configuration Grid */}
      <div className="button-config-grid">
        <h2>Assignar Notes als Botons</h2>
        <div className="config-buttons">
          {instrument.sets[selectedSet].map((note, btnIdx) => (
            <div key={btnIdx} className="config-button-wrapper">
              <div
                className={`config-button ${selectedButton === btnIdx ? 'selected' : ''}`}
                style={{ backgroundColor: BUTTON_COLORS[btnIdx] }}
                onClick={() => setSelectedButton(btnIdx)}
              >
                <div className="button-label">{BUTTON_NAMES[btnIdx]}</div>
                <div className="button-note">{midiNumberToName(note)}</div>
                <div className="button-midi">({note})</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Note Selector */}
      {selectedButton !== null && (
        <div className="note-selector">
          <h2>Selecciona Nota per al BotÃ³ {selectedButton + 1}</h2>
          <div className="note-slider-container">
            <label>
              Nota: {midiNumberToName(instrument.sets[selectedSet][selectedButton])}
            </label>
            <input
              type="range"
              min={DEFAULT_NOTES_MIN}
              max={DEFAULT_NOTES_MAX}
              value={instrument.sets[selectedSet][selectedButton]}
              onChange={(e) => {
                const newNote = parseInt(e.target.value);
                handleNoteChange(selectedButton, newNote);
                handlePlayNote(newNote);
              }}
              className="note-slider"
            />
            <div className="midi-value-display">
              MIDI: {instrument.sets[selectedSet][selectedButton]}
            </div>
          </div>
        </div>
      )}      {/* Notes Configuration */}
      <NotesConfig 
        instruments={instruments}
        onConfigLoaded={(loadedInstruments) => {
          if (onUpdateAllInstruments) {
            onUpdateAllInstruments(loadedInstruments);
          }
          // Guardar la configuració carregada a la base de dades
          for (const [id, inst] of Object.entries(loadedInstruments)) {
            const instId = parseInt(id);
            saveInstrumentConfig(instId, inst.sets);
          }
        }}
      />

      {/* Configuration Info */}
      <div className="config-info">
        <h3>â„¹ï¸ InformaciÃ³ ConfiguraciÃ³</h3>
        <p>â€¢ Instrument: <strong>{instrument.name}</strong></p>
        <p>â€¢ Set Actual: <strong>{selectedSet + 1}</strong></p>
        <p>â€¢ Notes Range: <strong>C3 (48) - C6 (84)</strong></p>
        <p>â€¢ Els canvis es guardan automÃ ticament</p>
        <p>â€¢ SoundFont: <strong>{currentSoundFont || 'âš ï¸ No carregat - carrega un des de la capÃ§alera'}</strong></p>
      </div>
    </div>
  );
};




