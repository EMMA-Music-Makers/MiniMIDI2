import React from 'react';
import { Instrument } from '../types';
import { ControlsVisualization } from './ControlsVisualization';
import '../styles/DiagnosticTab.css';

interface DiagnosticTabProps {
  instruments: Record<number, Instrument>;
  connected: boolean;
}

export const DiagnosticTab: React.FC<DiagnosticTabProps> = ({ instruments, connected }) => {
  const getSignalQuality = (rssi: number): string => {
    if (rssi >= -50) return '🟢 Excellent';
    if (rssi >= -60) return '🟡 Good';
    if (rssi >= -70) return '🟠 Fair';
    return '🔴 Poor';
  };

  const getBatteryStatus = (battery: number): string => {
    if (battery >= 80) return '🔋 Full';
    if (battery >= 50) return '🔌 Good';
    if (battery >= 20) return '⚠️ Low';
    return '🚨 Critical';
  };

  const formatTime = (timestamp: number): string => {
    if (!timestamp) return 'Never';
    const diff = Date.now() - timestamp;
    if (diff < 1000) return 'Just now';
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return `${Math.floor(diff / 3600000)}h ago`;
  };

  return (
    <div className="diagnostic-tab">
      <h1>🔍 Diagnòstic / Telemetria</h1>

      <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
        <div className="status-indicator">
          {connected ? '🟢' : '🔴'}
        </div>
        <span>{connected ? 'Connectat al Receptor' : 'Desconnectat'}</span>
      </div>

      <div className="instruments-grid">
        {[1, 2, 3].map(id => {
          const instrument = instruments[id];
          if (!instrument) return null;

          return (
            <div key={id} className="instrument-card">
              <div className="card-header" style={{ backgroundColor: instrument.color }}>
                <h3>{instrument.name}</h3>
                <div className="device-status">
                  {instrument.active ? '✅ Active' : '⏸️ Muted'}
                </div>
              </div>

              <div className="card-body">
                {/* Battery */}
                <div className="telemetry-row">
                  <label>Bateria:</label>
                  <div className="telemetry-value">
                    <span className="value">{instrument.battery}%</span>
                    <span className="status">{getBatteryStatus(instrument.battery)}</span>
                  </div>
                </div>

                {/* Signal Strength */}
                <div className="telemetry-row">
                  <label>RSSI Instrument:</label>
                  <div className="telemetry-value">
                    <span className="value">{instrument.rssiInstrument} dBm</span>
                    <span className="status">{getSignalQuality(instrument.rssiInstrument)}</span>
                  </div>
                </div>

                <div className="telemetry-row">
                  <label>RSSI Receptor:</label>
                  <div className="telemetry-value">
                    <span className="value">{instrument.rssiReceptor} dBm</span>
                    <span className="status">{getSignalQuality(instrument.rssiReceptor)}</span>
                  </div>
                </div>

                {/* Latency */}
                <div className="telemetry-row">
                  <label>Latència:</label>
                  <div className="telemetry-value">
                    <span className="value">{instrument.latency}ms</span>
                    {instrument.latency < 100 ? (
                      <span className="status">🟢 Good</span>
                    ) : instrument.latency < 200 ? (
                      <span className="status">🟡 Acceptable</span>
                    ) : (
                      <span className="status">🔴 High</span>
                    )}
                  </div>
                </div>

                {/* Current Set */}
                <div className="telemetry-row">
                  <label>Set Actual:</label>
                  <div className="telemetry-value">
                    <span className="value">Set {instrument.set}</span>
                  </div>
                </div>

                {/* Last Seen */}
                <div className="telemetry-row last">
                  <label>Darrera Activitat:</label>
                  <div className="telemetry-value">
                    <span className="value">{formatTime(instrument.lastSeen)}</span>
                  </div>
                </div>

                {/* Controls Visualization */}
                <ControlsVisualization
                  instrumentId={id}
                  instrumentName={instrument.name}
                  color={instrument.color}
                  recentActivity={instrument.recentActivity}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Signal Strength Chart Info */}
      <div className="diagnostic-info">
        <h3>ℹ️ Interpretació de les Dades</h3>
        <div className="info-grid">
          <div className="info-item">
            <h4>RSSI (Received Signal Strength Indicator)</h4>
            <p>
              • <strong>-30 a -50 dBm:</strong> Senyal molt forte<br/>
              • <strong>-50 a -60 dBm:</strong> Senyal bona<br/>
              • <strong>-60 a -70 dBm:</strong> Senyal acceptable<br/>
              • <strong>Pitjor que -70 dBm:</strong> Senyal feble
            </p>
          </div>
          <div className="info-item">
            <h4>Latència (ms)</h4>
            <p>
              Temps de resposta entre el MiniMIDI i el receptor<br/>
              • <strong>&lt;100ms:</strong> Excelent<br/>
              • <strong>100-200ms:</strong> Acceptable<br/>
              • <strong>&gt;200ms:</strong> Problemàtic
            </p>
          </div>
          <div className="info-item">
            <h4>Bateria</h4>
            <p>
              Nivell de càrrega de la bateria del MiniMIDI<br/>
              • <strong>80-100%:</strong> Completa<br/>
              • <strong>50-80%:</strong> Bona<br/>
              • <strong>20-50%:</strong> Baixa (recarregar aviat)<br/>
              • <strong>&lt;20%:</strong> Crítica
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
