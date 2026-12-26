import React, { useState, useEffect } from 'react';
import '../styles/MelodyConfig.css';

interface NoteEvent {
  time: number;
  instrumentId: number;
  buttonIndex: number;
  note: number;
  color: string;
}

interface MelodyConfiguration {
  name: string;
  tempo: number;
  notes: NoteEvent[];
  createdAt: string;
}

interface MelodyConfigProps {
  currentMelody?: MelodyConfiguration;
  onMelodyChange: (melody: MelodyConfiguration) => void;
}

export const MelodyConfig: React.FC<MelodyConfigProps> = ({ currentMelody, onMelodyChange }) => {
  const [melodyName, setMelodyName] = useState('el-noi-de-la-mare');
  const [savedMelodies, setSavedMelodies] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);

  const BUTTON_COLORS: Record<number, string> = {
    1: '#FF5252',  // Vermell
    2: '#2196F3',  // Blau
    3: '#4CAF50',  // Verd
    4: '#FFC107',  // Groc
  };

  // Carregar list de melodies guardades al iniciar
  useEffect(() => {
    loadSavedMelodies();
  }, []);

  const loadSavedMelodies = () => {
    const melodies: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('melody_')) {
        const name = key.replace('melody_', '');
        melodies.push(name);
      }
    }
    setSavedMelodies(melodies);
  };

  const saveMelodyToStorage = (name: string, melody: MelodyConfiguration) => {
    const key = `melody_${name}`;
    localStorage.setItem(key, JSON.stringify(melody));
    loadSavedMelodies();
  };

  const loadMelodyFromStorage = (name: string) => {
    const key = `melody_${name}`;
    const data = localStorage.getItem(key);
    if (data) {
      try {
        const melody: MelodyConfiguration = JSON.parse(data);
        onMelodyChange(melody);
        return melody;
      } catch (error) {
        console.error('Error loading melody:', error);
      }
    }
    return null;
  };

  const DEFAULT_NOTES: NoteEvent[] = [
    // "El noi de la mare" - Partitura correcta
    { time: 1000, instrumentId: 1, buttonIndex: 1, note: 60, color: '#FF5252' },
    { time: 1600, instrumentId: 1, buttonIndex: 2, note: 60, color: '#2196F3' },
    { time: 2200, instrumentId: 1, buttonIndex: 3, note: 62, color: '#4CAF50' },
    { time: 2800, instrumentId: 1, buttonIndex: 4, note: 60, color: '#FFC107' },
    { time: 3400, instrumentId: 2, buttonIndex: 1, note: 59, color: '#FF5252' },
    { time: 4000, instrumentId: 2, buttonIndex: 2, note: 57, color: '#2196F3' },
    { time: 4600, instrumentId: 2, buttonIndex: 3, note: 55, color: '#4CAF50' },
    { time: 5200, instrumentId: 2, buttonIndex: 4, note: 55, color: '#FFC107' },
    { time: 5800, instrumentId: 3, buttonIndex: 1, note: 57, color: '#FF5252' },
    { time: 6400, instrumentId: 3, buttonIndex: 2, note: 59, color: '#2196F3' },
    { time: 7000, instrumentId: 3, buttonIndex: 3, note: 60, color: '#4CAF50' },
    { time: 7600, instrumentId: 3, buttonIndex: 4, note: 60, color: '#FFC107' },
    { time: 8200, instrumentId: 1, buttonIndex: 1, note: 60, color: '#FF5252' },
    { time: 8800, instrumentId: 1, buttonIndex: 2, note: 62, color: '#2196F3' },
    { time: 9400, instrumentId: 1, buttonIndex: 3, note: 60, color: '#4CAF50' },
    { time: 10000, instrumentId: 1, buttonIndex: 4, note: 59, color: '#FFC107' },
    { time: 10600, instrumentId: 2, buttonIndex: 1, note: 57, color: '#FF5252' },
    { time: 11200, instrumentId: 2, buttonIndex: 2, note: 55, color: '#2196F3' },
    { time: 11800, instrumentId: 2, buttonIndex: 3, note: 55, color: '#4CAF50' },
    { time: 12400, instrumentId: 2, buttonIndex: 4, note: 57, color: '#FFC107' },
    { time: 13000, instrumentId: 3, buttonIndex: 1, note: 59, color: '#FF5252' },
    { time: 13600, instrumentId: 3, buttonIndex: 2, note: 60, color: '#2196F3' },
    { time: 14200, instrumentId: 3, buttonIndex: 3, note: 60, color: '#4CAF50' },
    { time: 14800, instrumentId: 3, buttonIndex: 4, note: 59, color: '#FFC107' },
    { time: 15400, instrumentId: 1, buttonIndex: 1, note: 57, color: '#FF5252' },
    { time: 16000, instrumentId: 1, buttonIndex: 2, note: 55, color: '#2196F3' },
    { time: 16600, instrumentId: 1, buttonIndex: 3, note: 55, color: '#4CAF50' },
    { time: 17200, instrumentId: 1, buttonIndex: 4, note: 57, color: '#FFC107' },
    { time: 17800, instrumentId: 2, buttonIndex: 1, note: 59, color: '#FF5252' },
    { time: 18400, instrumentId: 2, buttonIndex: 2, note: 60, color: '#2196F3' },
    { time: 19000, instrumentId: 2, buttonIndex: 3, note: 60, color: '#4CAF50' },
    { time: 19600, instrumentId: 2, buttonIndex: 4, note: 59, color: '#FFC107' },
    { time: 20200, instrumentId: 3, buttonIndex: 1, note: 57, color: '#FF5252' },
    { time: 20800, instrumentId: 3, buttonIndex: 2, note: 55, color: '#2196F3' },
    { time: 21400, instrumentId: 3, buttonIndex: 3, note: 55, color: '#4CAF50' },
    { time: 22000, instrumentId: 3, buttonIndex: 4, note: 60, color: '#FFC107' },
  ];

  const handleSaveMelody = () => {
    if (!melodyName.trim()) {
      alert('Entra un nom per a la melodia');
      return;
    }

    if (!currentMelody) {
      alert('No hi ha melodia actual per guardar');
      return;
    }

    const melody: MelodyConfiguration = {
      name: melodyName,
      tempo: currentMelody.tempo || 600,
      notes: currentMelody.notes,
      createdAt: new Date().toISOString(),
    };

    saveMelodyToStorage(melodyName, melody);
    alert(`âœ… Melodia guardada com: ${melodyName}`);
    setShowForm(false);
    setMelodyName('');
  };

  const handleLoadMelody = (name: string) => {
    const melody = loadMelodyFromStorage(name);
    if (melody) {
      alert(`âœ… Melodia carregada: ${name}`);
    } else {
      alert('âŒ Error carregant la melodia');
    }
  };

  const handleDeleteMelody = (name: string) => {
    if (window.confirm(`Â¿Eliminar la melodia "${name}"?`)) {
      localStorage.removeItem(`melody_${name}`);
      loadSavedMelodies();
      alert(`âœ… Melodia eliminada: ${name}`);
    }
  };

  const handleExportMelody = (name: string) => {
    const key = `melody_${name}`;
    const data = localStorage.getItem(key);
    if (data) {
      const melody = JSON.parse(data);
      const element = document.createElement('a');
      const file = new Blob([JSON.stringify(melody, null, 2)], { type: 'application/json' });
      element.href = URL.createObjectURL(file);
      element.download = `${name}.json`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  const handleImportMelody = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          try {
            const melody: MelodyConfiguration = JSON.parse(event.target.result);
            if (!melody.name || !melody.notes || !Array.isArray(melody.notes)) {
              alert('âŒ Fitxer JSON invÃ¡lid');
              return;
            }
            saveMelodyToStorage(melody.name, melody);
            alert(`âœ… Melodia importada: ${melody.name}`);
          } catch (error) {
            alert('âŒ Error important fitxer JSON');
            console.error(error);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="melody-config">
      <h2>ðŸŽµ ConfiguraciÃ³ de Melodia</h2>

      {/* Saved Melodies List */}
      <div className="saved-melodies">
        <h3>Melodies Guardades:</h3>
        {savedMelodies.length === 0 ? (
          <p className="no-melodies">No hi ha melodies guardades</p>
        ) : (
          <div className="melodies-list">
            {savedMelodies.map((name) => (
              <div key={name} className="melody-item">
                <div className="melody-info">
                  <span className="melody-name">ðŸŽ¼ {name}</span>
                </div>
                <div className="melody-actions">
                  <button
                    className="btn btn-load"
                    onClick={() => handleLoadMelody(name)}
                    title="Carregar aquesta melodia"
                  >
                    ðŸ“‚ Carregar
                  </button>
                  <button
                    className="btn btn-export"
                    onClick={() => handleExportMelody(name)}
                    title="Descarregar com a JSON"
                  >
                    ðŸ’¾ Exportar
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDeleteMelody(name)}
                    title="Eliminar aquesta melodia"
                  >
                    ðŸ—‘ï¸ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save/Import Actions */}
      <div className="melody-actions-section">
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'âŒ Tancar' : 'ðŸ’¾ Guardar Melodia Actual'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleImportMelody}
        >
          ðŸ“¥ Importar Fitxer JSON
        </button>
      </div>

      {/* Save Form */}
      {showForm && (
        <div className="save-form">
          <div className="form-group">
            <label htmlFor="melody-name">Nom de la melodia:</label>
            <input
              id="melody-name"
              type="text"
              placeholder="ex: el-noi-de-la-mare"
              value={melodyName}
              onChange={(e) => setMelodyName(e.target.value)}
              className="form-input"
            />
          </div>
          <button
            className="btn btn-success"
            onClick={handleSaveMelody}
          >
            âœ… Guardar
          </button>
        </div>
      )}

      {/* Info */}
      <div className="melody-info-box">
        <h3>â„¹ï¸ InformaciÃ³</h3>
        <ul>
          <li>ðŸŽ¼ Les melodies es guardan en el navegador (localStorage)</li>
          <li>ðŸ’¾ Pots exportar melodies com a JSON per compartir o fer backup</li>
          <li>ðŸ“¥ Pots importar fitxers JSON de melodies</li>
          <li>ðŸŽ® La melodia seleccionada es usarÃ  al joc</li>
        </ul>
      </div>
    </div>
  );
};

