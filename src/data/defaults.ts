// MiniMIDI default configuration imported from Processing
// From stJordi.json with only instruments 1, 2, 3

export const DEFAULT_INSTRUMENTS = {
  1: {
    name: 'MiniMIDI 1 (Vermell)',
    color: '#FF5252',
    sets: [
      // Set 1: "El noi de la mare" - Notes de la primera frase
      [60, 62, 64, 65],  // Do, Re, Mi, Fa
      [41, 39, 37, 36],
      [50, 45, 53, 48],
      [41, 48, 50, 43]
    ]
  },
  2: {
    name: 'MiniMIDI 2 (Blau)',
    color: '#2196F3',
    sets: [
      // Set 1: "El noi de la mare" - Notes de la segona i tercera frase
      [67, 69, 71, 72],  // Sol, La, Si, Do
      [41, 39, 37, 36],
      [50, 45, 53, 48],
      [41, 48, 50, 43]
    ]
  },
  3: {
    name: 'MiniMIDI 3 (Verd)',
    color: '#4CAF50',
    sets: [
      // Set 1: "El noi de la mare" - Notes de la quarta frase
      [69, 71, 72, 50],  // La, Si, Do, Re (descens final)
      [56, 55, 53, 52],
      [69, 70, 72, 72],
      [81, 82, 83, 84]
    ]
  }
};

export const BUTTON_COLORS = [
  '#FF5252', // Red
  '#2196F3', // Blue
  '#4CAF50', // Green
  '#FFC107'  // Yellow
];

export const BUTTON_NAMES = [
  '🔘 Button 1',
  '🔘 Button 2',
  '🔘 Button 3',
  '🔘 Button 4'
];
