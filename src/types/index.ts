// MiniMIDI Types

export interface ActivityEvent {
  element: number; // 1-4 for buttons, 11-12 for pots
  value: number; // 0/1 for buttons, 0-127 for pots
  timestamp: number;
}

export interface Instrument {
  id: number;
  name: string;
  color: string;
  sets: number[][];
  battery: number;
  rssiInstrument: number;
  rssiReceptor: number;
  latency: number;
  set: number;
  lastSeen: number;
  active: boolean;
  recentActivity: ActivityEvent[]; // Last 20 events
}

export interface SerialMessage {
  type: 'TELEMETRY' | 'ACTIVITY' | 'READY' | 'ERROR';
  instrumentId?: number;
  battery?: number;
  rssiInstrument?: number;
  rssiReceptor?: number;
  set?: number;
  element?: number;
  value?: number;
  error?: string;
}

export interface AppState {
  connected: boolean;
  instruments: Record<number, Instrument>;
  selectedInstrument: number;
  selectedSet: number;
  selectedButton: number | null;
}

export const DEFAULT_NOTES_MIN = 48; // C3
export const DEFAULT_NOTES_MAX = 84; // C6

export const NOTE_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
];

export function midiNumberToName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const noteInOctave = midi % 12;
  return `${NOTE_NAMES[noteInOctave]}${octave}`;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
