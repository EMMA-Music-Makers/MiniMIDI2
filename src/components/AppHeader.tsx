import React, { useState, useEffect } from 'react';
import { Instrument } from '../types';
import '../styles/AppHeader.css';

interface AppHeaderProps {
  connected: boolean;
  showPanel: 'none' | 'config' | 'diagnostic' | 'game';
  currentSoundFont: string | null;
  currentPreset: { bank: number; preset: number; name: string } | null;
  onConnect: () => void;
  onDisconnect: () => void;
  onTogglePanel: (panel: 'none' | 'config' | 'diagnostic' | 'game') => void;
  onSoundFontLoad: (file: File) => void;
  onSoundFontSelect: (name: string) => void;
  onPresetSelect: (bank: number, preset: number) => void;
  availableSoundFonts: string[];
  availablePresets: { bank: number; preset: number; name: string }[];
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  connected,
  showPanel,
  currentSoundFont,
  currentPreset,
  onConnect,
  onDisconnect,
  onTogglePanel,
  onSoundFontLoad,
  onSoundFontSelect,
  onPresetSelect,
  availableSoundFonts,
  availablePresets,
}) => {
  const [sfOpen, setSfOpen] = useState(false);
  const [presetOpen, setPresetOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.toLowerCase().endsWith('.sf2')) {
      onSoundFontLoad(file);
    } else {
      alert('Please select a valid .sf2 file');
    }
    // Reset input
    e.target.value = '';
  };

  const togglePanel = (panel: 'config' | 'diagnostic' | 'game') => {
    if (showPanel === panel) {
      onTogglePanel('none');
    } else {
      onTogglePanel(panel);
    }
  };

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Logo/Title */}
        <div className="header-title">
          <h1>🎵 MiniMIDI PWA</h1>
          <span className="connection-status-badge">
            {connected ? '🟢 Connectat' : '🔴 Desconnectat'}
          </span>
        </div>

        {/* Tabs */}
        <div className="header-tabs">
          <button
            className={`tab-button ${showPanel === 'config' ? 'active' : ''}`}
            onClick={() => togglePanel('config')}
            title={showPanel === 'config' ? 'Tancar configuració' : 'Obrir configuració'}
          >
            ⚙️ Configuració
          </button>
          <button
            className={`tab-button ${showPanel === 'diagnostic' ? 'active' : ''}`}
            onClick={() => togglePanel('diagnostic')}
            title={showPanel === 'diagnostic' ? 'Tancar diagnòstic' : 'Obrir diagnòstic'}
          >
            🔍 Diagnòstic
          </button>
          <button
            className={`tab-button ${showPanel === 'game' ? 'active' : ''}`}
            onClick={() => togglePanel('game')}
            title="Jugar"
          >
            🎮 Joc
          </button>
        </div>

        {/* Sound Font Controls */}
        <div className="header-soundfont">
          {/* SoundFont Selector */}
          <div className="soundfont-selector">
            <label>🎚️ SoundFont:</label>

            <div className="soundfont-dropdown">
              <button
                className="soundfont-button"
                onClick={() => setSfOpen(!sfOpen)}
                title={currentSoundFont || 'No SF2 carregat'}
              >
                {currentSoundFont ? (
                  <>
                    <span className="soundfont-name">{currentSoundFont}</span>
                    <span className="dropdown-arrow">▼</span>
                  </>
                ) : (
                  <>
                    <span className="soundfont-name placeholder">Selecciona o carrega SF2</span>
                    <span className="dropdown-arrow">▼</span>
                  </>
                )}
              </button>

              {sfOpen && (
                <div className="soundfont-menu">
                  {availableSoundFonts.length > 0 && (
                    <>
                      <div className="soundfont-menu-title">SoundFonts disponibles</div>
                      {availableSoundFonts.map(name => (
                        <button
                          key={name}
                          className={`soundfont-option ${currentSoundFont === name ? 'selected' : ''}`}
                          onClick={() => {
                            onSoundFontSelect(name);
                            setSfOpen(false);
                          }}
                        >
                          {currentSoundFont === name && '✓ '}
                          {name}
                        </button>
                      ))}
                      <div className="soundfont-menu-divider" />
                    </>
                  )}

                  {/* Upload Button in Menu */}
                  <label className="soundfont-upload">
                    <span>📤 Carrega SF2...</span>
                    <input
                      type="file"
                      accept=".sf2"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Preset Selector (only show if SoundFont is loaded) */}
          {currentSoundFont && availablePresets.length > 0 && (
            <div className="preset-selector">
              <label>🎹 Preset:</label>

              <div className="preset-dropdown">
                <button
                  className="preset-button"
                  onClick={() => setPresetOpen(!presetOpen)}
                  title={currentPreset?.name || 'Selecciona preset'}
                >
                  {currentPreset ? (
                    <>
                      <span className="preset-name">{currentPreset.name}</span>
                      <span className="dropdown-arrow">▼</span>
                    </>
                  ) : (
                    <>
                      <span className="preset-name placeholder">Selecciona Preset</span>
                      <span className="dropdown-arrow">▼</span>
                    </>
                  )}
                </button>

                {presetOpen && (
                  <div className="preset-menu">
                    <div className="preset-menu-title">Presets disponibles ({availablePresets.length})</div>
                    <div className="preset-list">
                      {availablePresets.map((p, idx) => (
                        <button
                          key={idx}
                          className={`preset-option ${
                            currentPreset?.preset === p.preset && currentPreset?.bank === p.bank
                              ? 'selected'
                              : ''
                          }`}
                          onClick={() => {
                            onPresetSelect(p.bank, p.preset);
                            setPresetOpen(false);
                          }}
                        >
                          {currentPreset?.preset === p.preset && currentPreset?.bank === p.bank && '✓ '}
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Connection Controls */}
        <div className="header-controls">
          {connected ? (
            <button
              className="btn btn-disconnect"
              onClick={onDisconnect}
              title="Desconnecta del receptor"
            >
              🔌 Desconnecta
            </button>
          ) : (
            <button
              className="btn btn-connect"
              onClick={onConnect}
              title="Connecta al receptor"
            >
              🔗 Connecta
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
