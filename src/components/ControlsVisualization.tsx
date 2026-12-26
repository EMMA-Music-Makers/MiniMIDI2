import React, { useState, useEffect } from 'react';
import '../styles/ControlsVisualization.css';

interface ControlState {
  button1: boolean;
  button2: boolean;
  button3: boolean;
  button4: boolean;
  pot1: number; // 0-127
  pot2: number; // 0-127
  lastUpdated: Record<string, number>;
}

interface ControlsVisualizationProps {
  instrumentId: number;
  instrumentName: string;
  color: string;
  recentActivity: Array<{ element: number; value: number; timestamp: number }>;
}

export const ControlsVisualization: React.FC<ControlsVisualizationProps> = ({
  instrumentId,
  instrumentName,
  color,
  recentActivity,
}) => {
  const [controls, setControls] = useState<ControlState>({
    button1: false,
    button2: false,
    button3: false,
    button4: false,
    pot1: 0,
    pot2: 0,
    lastUpdated: {},
  });

  useEffect(() => {
    // Update control states based on recent activity
    recentActivity.forEach(activity => {
      const { element, value, timestamp } = activity;

      if (element === 1) {
        setControls(prev => ({
          ...prev,
          button1: value === 1,
          lastUpdated: { ...prev.lastUpdated, button1: timestamp },
        }));
      } else if (element === 2) {
        setControls(prev => ({
          ...prev,
          button2: value === 1,
          lastUpdated: { ...prev.lastUpdated, button2: timestamp },
        }));
      } else if (element === 3) {
        setControls(prev => ({
          ...prev,
          button3: value === 1,
          lastUpdated: { ...prev.lastUpdated, button3: timestamp },
        }));
      } else if (element === 4) {
        setControls(prev => ({
          ...prev,
          button4: value === 1,
          lastUpdated: { ...prev.lastUpdated, button4: timestamp },
        }));
      } else if (element === 11) {
        setControls(prev => ({
          ...prev,
          pot1: value,
          lastUpdated: { ...prev.lastUpdated, pot1: timestamp },
        }));
      } else if (element === 12) {
        setControls(prev => ({
          ...prev,
          pot2: value,
          lastUpdated: { ...prev.lastUpdated, pot2: timestamp },
        }));
      }
    });
  }, [recentActivity]);

  const getActivityIndicator = (lastUpdate: number): string => {
    if (!lastUpdate) return '';
    const elapsed = Date.now() - lastUpdate;
    if (elapsed < 200) return 'active-flash';
    if (elapsed < 500) return 'active-pulse';
    return '';
  };

  const BUTTON_NAMES = ['Button 1', 'Button 2', 'Button 3', 'Button 4'];
  const POT_NAMES = ['Pot 1 (CC1)', 'Pot 2 (CC2)'];

  return (
    <div className="controls-visualization">
      <div className="controls-section">
        <h4>🔘 Botons</h4>
        <div className="buttons-grid">
          {[
            { name: BUTTON_NAMES[0], state: controls.button1, element: 'button1' },
            { name: BUTTON_NAMES[1], state: controls.button2, element: 'button2' },
            { name: BUTTON_NAMES[2], state: controls.button3, element: 'button3' },
            { name: BUTTON_NAMES[3], state: controls.button4, element: 'button4' },
          ].map((btn, idx) => (
            <div
              key={idx}
              className={`button-display ${btn.state ? 'pressed' : ''} ${getActivityIndicator(
                controls.lastUpdated[btn.element]
              )}`}
              style={{
                backgroundColor: btn.state ? color : '#f0f0f0',
                borderColor: btn.state ? color : '#ccc',
              }}
            >
              <div className="button-name">{btn.name}</div>
              <div className="button-value">{btn.state ? '✓ PRESSED' : '• Released'}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="controls-section">
        <h4>🎚️ Potenciòmetres</h4>
        <div className="potentiometers-grid">
          {[
            { name: POT_NAMES[0], value: controls.pot1, element: 'pot1' },
            { name: POT_NAMES[1], value: controls.pot2, element: 'pot2' },
          ].map((pot, idx) => (
            <div
              key={idx}
              className={`potentiometer-display ${getActivityIndicator(
                controls.lastUpdated[pot.element]
              )}`}
            >
              <div className="pot-name">{pot.name}</div>

              {/* Visual fader */}
              <div className="pot-slider-container">
                <div className="pot-slider-background">
                  <div
                    className="pot-slider-fill"
                    style={{
                      height: `${(pot.value / 127) * 100}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
                <div className="pot-value-display">
                  <span className="pot-value-number">{pot.value}</span>
                  <span className="pot-value-percent">{Math.round((pot.value / 127) * 100)}%</span>
                </div>
              </div>

              {/* Circular knob representation */}
              <div className="pot-knob">
                <div
                  className="pot-knob-indicator"
                  style={{
                    transform: `rotate(${(pot.value / 127) * 270 - 135}deg)`,
                    backgroundColor: color,
                  }}
                />
                <div className="pot-knob-center" style={{ backgroundColor: color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="controls-timeline">
        <h4>📊 Activity Timeline</h4>
        <div className="timeline">
          {recentActivity.slice(-8).map((activity, idx) => {
            let label = '';
            if (activity.element >= 1 && activity.element <= 4) {
              label = `Button ${activity.element}`;
            } else if (activity.element === 11) {
              label = `Pot 1: ${activity.value}`;
            } else if (activity.element === 12) {
              label = `Pot 2: ${activity.value}`;
            }

            const elapsed = Date.now() - activity.timestamp;
            let timeStr = '';
            if (elapsed < 1000) timeStr = 'Just now';
            else if (elapsed < 60000) timeStr = `${Math.floor(elapsed / 1000)}s ago`;
            else timeStr = `${Math.floor(elapsed / 60000)}m ago`;

            return (
              <div key={idx} className="timeline-item">
                <div className="timeline-dot" style={{ backgroundColor: color }} />
                <div className="timeline-content">
                  <span className="timeline-label">{label}</span>
                  <span className="timeline-time">{timeStr}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
