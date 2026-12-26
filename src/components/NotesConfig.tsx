import React, { useState } from 'react';
import { Instrument } from '../types';
import '../styles/NotesConfig.css';

interface NotesConfigFileData {
  name: string;
  timestamp: string;
  instruments: Record<number, {
    name: string;
    sets: number[][];
  }>;
}

interface NotesConfigProps {
  instruments: Record<number, Instrument>;
  onConfigLoaded?: (instruments: Record<number, Instrument>) => void;
}

export const NotesConfig: React.FC<NotesConfigProps> = ({ instruments, onConfigLoaded }) => {
  const [configName, setConfigName] = useState('notes-config');
  const [savedConfigs, setSavedConfigs] = useState<string[]>([]);

  // Carregar list de configuracions guardades
  React.useEffect(() => {
    loadSavedConfigs();
  }, []);

  const loadSavedConfigs = () => {
    const configs: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('notes_config_')) {
        const name = key.replace('notes_config_', '');
        configs.push(name);
      }
    }
    setSavedConfigs(configs);
  };

  const handleSaveConfig = () => {
    if (!configName.trim()) {
      alert('⚠️ Entra un nom per a la configuració');
      return;
    }

    const configData: NotesConfigFileData = {
      name: configName,
      timestamp: new Date().toISOString(),
      instruments: {
        1: {
          name: instruments[1].name,
          sets: instruments[1].sets
        },
        2: {
          name: instruments[2].name,
          sets: instruments[2].sets
        },
        3: {
          name: instruments[3].name,
          sets: instruments[3].sets
        }
      }
    };

    // Guardar a localStorage
    const key = `notes_config_${configName}`;
    localStorage.setItem(key, JSON.stringify(configData));
    loadSavedConfigs();
    alert(`✅ Configuració guardada: ${configName}`);
    setConfigName('');
  };

  const handleExportConfig = (name: string) => {
    const key = `notes_config_${name}`;
    const data = localStorage.getItem(key);
    if (data) {
      const config = JSON.parse(data);
      const element = document.createElement('a');
      const file = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
      element.href = URL.createObjectURL(file);
      element.download = `${name}.json`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      alert(`✅ Configuració exportada: ${name}.json`);
    }
  };

  const handleLoadConfig = (name: string) => {
    const key = `notes_config_${name}`;
    const data = localStorage.getItem(key);
    if (data) {
      try {
        const config: NotesConfigFileData = JSON.parse(data);
        
        // Actualitzar els instruments amb les notes carregades
        const updatedInstruments: Record<number, Instrument> = { ...instruments };
        for (const [instId, instData] of Object.entries(config.instruments)) {
          const id = parseInt(instId);
          if (updatedInstruments[id]) {
            updatedInstruments[id] = {
              ...updatedInstruments[id],
              sets: instData.sets
            };
          }
        }
        
        // Notificar el component pare que carregui els nous instruments
        if (onConfigLoaded) {
          onConfigLoaded(updatedInstruments);
        }
        
        alert(`✅ Configuració carregada: ${name}`);
      } catch (error) {
        alert('❌ Error carregant la configuració');
      }
    }
  };

  const handleDeleteConfig = (name: string) => {
    if (window.confirm(`¿Eliminar la configuració "${name}"?`)) {
      localStorage.removeItem(`notes_config_${name}`);
      loadSavedConfigs();
      alert(`✅ Configuració eliminada: ${name}`);
    }
  };

  const handleImportConfig = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          try {
            const config: NotesConfigFileData = JSON.parse(event.target.result);
            if (!config.instruments || !config.name) {
              alert('❌ Fitxer JSON inválid - ha de tenir estructura de configuració de notes');
              return;
            }
            
            const key = `notes_config_${config.name}`;
            localStorage.setItem(key, JSON.stringify(config));
            loadSavedConfigs();
            alert(`✅ Configuració importada: ${config.name}`);
          } catch (error) {
            alert('❌ Error important fitxer JSON');
            console.error(error);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="notes-config">
      <h2>🎹 Configuració de Notes</h2>
      
      {/* Configuracions Guardades */}
      <div className="saved-configs-section">
        <h3>Configuracions Guardades:</h3>
        {savedConfigs.length === 0 ? (
          <p className="no-configs">No hi ha configuracions guardades</p>
        ) : (
          <div className="configs-list">
            {savedConfigs.map((name) => (
              <div key={name} className="config-item">
                <div className="config-info">
                  <span className="config-name">📋 {name}</span>
                </div>
                <div className="config-actions">
                  <button
                    className="btn btn-load"
                    onClick={() => handleLoadConfig(name)}
                    title="Carregar aquesta configuració"
                  >
                    📂 Carregar
                  </button>
                  <button
                    className="btn btn-export"
                    onClick={() => handleExportConfig(name)}
                    title="Descarregar com a JSON"
                  >
                    💾 Exportar
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDeleteConfig(name)}
                    title="Eliminar aquesta configuració"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accions */}
      <div className="config-actions-section">
        <div className="save-form">
          <div className="form-group">
            <label htmlFor="config-name">Nom de la configuració:</label>
            <input
              id="config-name"
              type="text"
              placeholder="ex: notes-gralla-estiu"
              value={configName}
              onChange={(e) => setConfigName(e.target.value)}
              className="form-input"
            />
          </div>
          <button
            className="btn btn-save"
            onClick={handleSaveConfig}
          >
            💾 Guardar Configuració Actual
          </button>
        </div>

        <button
          className="btn btn-import"
          onClick={handleImportConfig}
        >
          📥 Importar Fitxer JSON
        </button>
      </div>

      {/* Info */}
      <div className="notes-info-box">
        <h3>ℹ️ Informació</h3>
        <ul>
          <li>🎹 Aquesta configuració guarda l'assignació de notes MIDI a cada botó dels 3 MiniMIDI</li>
          <li>💾 Es guardà als 4 sets de cada instrument</li>
          <li>📋 Pots crear múltiples configuracions (una per a cada tipus de gralla, per exemple)</li>
          <li>📥 Importa configuracions que altres han compartit</li>
          <li>⚙️ La configuració es carrega des de IndexedDB al iniciar l'aplicació</li>
        </ul>
      </div>
    </div>
  );
};
