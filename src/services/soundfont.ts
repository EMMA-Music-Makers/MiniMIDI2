// SoundFont Management Service

const DB_NAME = 'minimimdi-soundfonts';
const STORE_NAME = 'soundfonts';
const SETTINGS_STORE = 'settings';

export interface SoundFontMetadata {
  name: string;
  timestamp: number;
  size: number;
  type: 'uploaded' | 'default';
}

export interface SoundFontPreset {
  bank: number;
  preset: number;
  name: string;
}

class SoundFontService {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void>;

  constructor() {
    this.initPromise = this.initDB();
  }

  private async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'name' });
        }
        if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
          db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
        }
      };
    });
  }

  private async ensureInitialized(): Promise<IDBDatabase> {
    await this.initPromise;
    if (!this.db) {
      throw new Error('SoundFont database not initialized');
    }
    return this.db;
  }

  /**
   * Save a SoundFont file to IndexedDB
   */
  async saveSoundFont(file: File): Promise<SoundFontMetadata> {
    if (!file.name.toLowerCase().endsWith('.sf2')) {
      throw new Error('Only .sf2 files are supported');
    }

    const db = await this.ensureInitialized();
    const arrayBuffer = await file.arrayBuffer();

    const metadata: SoundFontMetadata = {
      name: file.name,
      timestamp: Date.now(),
      size: file.size,
      type: 'uploaded'
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      const request = store.put({
        ...metadata,
        data: arrayBuffer
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        // Save as current soundfont
        this.setCurrentSoundFont(file.name).catch(console.error);
        resolve(metadata);
      };
    });
  }

  /**
   * Get a SoundFont file by name
   */
  async getSoundFont(name: string): Promise<ArrayBuffer | null> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(name);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        if (request.result?.data) {
          resolve(request.result.data);
        } else {
          resolve(null);
        }
      };
    });
  }

  /**
   * List all saved SoundFonts
   */
  async listSoundFonts(): Promise<SoundFontMetadata[]> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const results = request.result.map((item: any) => ({
          name: item.name,
          timestamp: item.timestamp,
          size: item.size,
          type: item.type
        }));
        resolve(results);
      };
    });
  }

  /**
   * Delete a SoundFont
   */
  async deleteSoundFont(name: string): Promise<void> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(name);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        // If this was the current soundfont, clear it
        this.getCurrentSoundFont().then(current => {
          if (current === name) {
            this.setCurrentSoundFont(null).catch(console.error);
          }
        });
        resolve();
      };
    });
  }

  /**
   * Set the current SoundFont
   */
  async setCurrentSoundFont(name: string | null): Promise<void> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readwrite');
      const store = transaction.objectStore(SETTINGS_STORE);
      const request = store.put({
        key: 'currentSoundFont',
        value: name
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Get the current SoundFont
   */
  async getCurrentSoundFont(): Promise<string | null> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readonly');
      const store = transaction.objectStore(SETTINGS_STORE);
      const request = store.get('currentSoundFont');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        resolve(request.result?.value || null);
      };
    });
  }

  /**
   * Clear all SoundFonts (use with caution!)
   */
  async clearAll(): Promise<void> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME, SETTINGS_STORE], 'readwrite');

      const storeRequest = transaction.objectStore(STORE_NAME).clear();
      const settingsRequest = transaction.objectStore(SETTINGS_STORE).clear();

      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();
    });
  }

  /**
   * Extract presets from a SoundFont file
   * Shows ONLY presets found in the SF2, not filled with GM presets
   */
  async extractPresetsFromSoundFont(data: ArrayBuffer): Promise<SoundFontPreset[]> {
    try {
      const view = new Uint8Array(data);
      const extractedPresets: SoundFontPreset[] = [];

      // SF2 file structure: RIFF header, then chunks
      // Look for "pdta" chunk which contains preset data
      let pdtaOffset = -1;
      let pdtaLength = 0;

      // Find the pdta (preset data) chunk
      for (let i = 0; i < view.length - 8; i++) {
        // Look for 'pdta' marker
        if (
          view[i] === 112 && // p
          view[i + 1] === 100 && // d
          view[i + 2] === 116 && // t
          view[i + 3] === 97 // a
        ) {
          pdtaOffset = i + 8; // Skip 'pdta' and length
          // Read length (little-endian)
          pdtaLength =
            view[i + 4] | (view[i + 5] << 8) | (view[i + 6] << 16) | (view[i + 7] << 24);
          break;
        }
      }

      if (pdtaOffset === -1) {
        // If no pdta found, return all GM presets
        console.log('⚠️ No pdta chunk found in SF2, using all GM presets');
        return this.getGenericPresets();
      }

      // Look for "phdr" (preset headers) sub-chunk within pdta
      let phdrOffset = -1;
      let phdrLength = 0;

      for (let i = pdtaOffset; i < pdtaOffset + pdtaLength - 8; i++) {
        if (
          view[i] === 112 && // p
          view[i + 1] === 104 && // h
          view[i + 2] === 100 && // d
          view[i + 3] === 114 // r
        ) {
          phdrOffset = i + 8;
          phdrLength =
            view[i + 4] | (view[i + 5] << 8) | (view[i + 6] << 16) | (view[i + 7] << 24);
          break;
        }
      }

      if (phdrOffset !== -1 && phdrLength > 0) {
        // Parse preset headers (38 bytes each)
        // Structure: name (20 bytes), preset (2), bank (2), presetBag (2), library (4), genre (4)
        const presetSize = 38;
        const presetCount = Math.floor(phdrLength / presetSize);

        for (let i = 0; i < presetCount - 1; i++) {
          // Skip last (terminator)
          const offset = phdrOffset + i * presetSize;

          // Extract preset name (null-terminated string, 20 bytes)
          let name = '';
          for (let j = 0; j < 20; j++) {
            const char = view[offset + j];
            if (char === 0) break;
            name += String.fromCharCode(char);
          }

          // Extract preset number (2 bytes, little-endian)
          const preset = view[offset + 20] | (view[offset + 21] << 8);

          // Extract bank (2 bytes, little-endian)
          const bank = view[offset + 22] | (view[offset + 23] << 8);

          extractedPresets.push({
            bank,
            preset,
            name: name.trim() || `Preset ${preset}`,
          });
        }
      }

      // If we extracted presets from SF2, return ONLY those (not filled with GM)
      if (extractedPresets.length > 0) {
        console.log(`✅ SF2 contains ${extractedPresets.length} presets`);
        return extractedPresets;
      }

      // If no presets found in SF2, return all GM presets
      console.log('⚠️ No presets found in SF2 phdr chunk, using all GM presets');
      return this.getGenericPresets();
    } catch (error) {
      console.error('Error extracting presets from SoundFont:', error);
      return this.getGenericPresets();
    }
  }

  /**
   * Get generic/fallback presets - ALL 128 GM PRESETS
   */
  private getGenericPresets(): SoundFontPreset[] {
    return [
      // PIANOS (0-7)
      { bank: 0, preset: 0, name: 'Acoustic Grand Piano' },
      { bank: 0, preset: 1, name: 'Bright Acoustic Piano' },
      { bank: 0, preset: 2, name: 'Electric Grand Piano' },
      { bank: 0, preset: 3, name: 'Honky-tonk Piano' },
      { bank: 0, preset: 4, name: 'Electric Piano 1' },
      { bank: 0, preset: 5, name: 'Electric Piano 2' },
      { bank: 0, preset: 6, name: 'Harpsichord' },
      { bank: 0, preset: 7, name: 'Clavi' },
      
      // CHROMATIC PERCUSSION (8-15)
      { bank: 0, preset: 8, name: 'Celesta' },
      { bank: 0, preset: 9, name: 'Glockenspiel' },
      { bank: 0, preset: 10, name: 'Music Box' },
      { bank: 0, preset: 11, name: 'Vibraphone' },
      { bank: 0, preset: 12, name: 'Marimba' },
      { bank: 0, preset: 13, name: 'Xylophone' },
      { bank: 0, preset: 14, name: 'Tubular Bells' },
      { bank: 0, preset: 15, name: 'Dulcimer' },
      
      // ORGAN (16-23)
      { bank: 0, preset: 16, name: 'Drawbar Organ' },
      { bank: 0, preset: 17, name: 'Percussive Organ' },
      { bank: 0, preset: 18, name: 'Rock Organ' },
      { bank: 0, preset: 19, name: 'Church Organ' },
      { bank: 0, preset: 20, name: 'Accordion' },
      { bank: 0, preset: 21, name: 'Harmonica' },
      { bank: 0, preset: 22, name: 'Acoustic Guitar (nylon)' },
      { bank: 0, preset: 23, name: 'Acoustic Guitar (steel)' },
      
      // GUITAR (24-31)
      { bank: 0, preset: 24, name: 'Electric Guitar (jazz)' },
      { bank: 0, preset: 25, name: 'Electric Guitar (clean)' },
      { bank: 0, preset: 26, name: 'Electric Guitar (muted)' },
      { bank: 0, preset: 27, name: 'Overdriven Guitar' },
      { bank: 0, preset: 28, name: 'Distortion Guitar' },
      { bank: 0, preset: 29, name: 'Guitar Harmonics' },
      { bank: 0, preset: 30, name: 'Acoustic Bass' },
      { bank: 0, preset: 31, name: 'Electric Bass (finger)' },
      
      // BASS (32-39)
      { bank: 0, preset: 32, name: 'Electric Bass (pick)' },
      { bank: 0, preset: 33, name: 'Fretless Bass' },
      { bank: 0, preset: 34, name: 'Slap Bass 1' },
      { bank: 0, preset: 35, name: 'Slap Bass 2' },
      { bank: 0, preset: 36, name: 'Synth Bass 1' },
      { bank: 0, preset: 37, name: 'Synth Bass 2' },
      { bank: 0, preset: 38, name: 'Violin' },
      { bank: 0, preset: 39, name: 'Viola' },
      
      // STRINGS (40-47)
      { bank: 0, preset: 40, name: 'Cello' },
      { bank: 0, preset: 41, name: 'Contrabass' },
      { bank: 0, preset: 42, name: 'Tremolo Strings' },
      { bank: 0, preset: 43, name: 'Pizzicato Strings' },
      { bank: 0, preset: 44, name: 'Orchestral Harp' },
      { bank: 0, preset: 45, name: 'Timpani' },
      { bank: 0, preset: 46, name: 'String Ensemble 1' },
      { bank: 0, preset: 47, name: 'String Ensemble 2' },
      
      // ENSEMBLE (48-55)
      { bank: 0, preset: 48, name: 'Synth Strings 1' },
      { bank: 0, preset: 49, name: 'Synth Strings 2' },
      { bank: 0, preset: 50, name: 'Choir Aahs' },
      { bank: 0, preset: 51, name: 'Choir Oohs' },
      { bank: 0, preset: 52, name: 'Synth Choir' },
      { bank: 0, preset: 53, name: 'Orchestra Hit' },
      { bank: 0, preset: 54, name: 'Trumpet' },
      { bank: 0, preset: 55, name: 'Trombone' },
      
      // BRASS (56-63)
      { bank: 0, preset: 56, name: 'Tuba' },
      { bank: 0, preset: 57, name: 'Muted Trumpet' },
      { bank: 0, preset: 58, name: 'French Horn' },
      { bank: 0, preset: 59, name: 'Brass Section' },
      { bank: 0, preset: 60, name: 'Synth Brass 1' },
      { bank: 0, preset: 61, name: 'Synth Brass 2' },
      { bank: 0, preset: 62, name: 'Soprano Sax' },
      { bank: 0, preset: 63, name: 'Alto Sax' },
      
      // REED (64-71)
      { bank: 0, preset: 64, name: 'Tenor Sax' },
      { bank: 0, preset: 65, name: 'Baritone Sax' },
      { bank: 0, preset: 66, name: 'Oboe' },
      { bank: 0, preset: 67, name: 'English Horn' },
      { bank: 0, preset: 68, name: 'Bassoon' },
      { bank: 0, preset: 69, name: 'Clarinet' },
      { bank: 0, preset: 70, name: 'Piccolo' },
      { bank: 0, preset: 71, name: 'Flute' },
      
      // PIPE (72-79)
      { bank: 0, preset: 72, name: 'Recorder' },
      { bank: 0, preset: 73, name: 'Pan Flute' },
      { bank: 0, preset: 74, name: 'Blown Bottle' },
      { bank: 0, preset: 75, name: 'Shakuhachi' },
      { bank: 0, preset: 76, name: 'Whistle' },
      { bank: 0, preset: 77, name: 'Ocarina' },
      { bank: 0, preset: 78, name: 'Lead 1 (square)' },
      { bank: 0, preset: 79, name: 'Lead 2 (sawtooth)' },
      
      // SYNTH LEAD (80-87)
      { bank: 0, preset: 80, name: 'Lead 3 (calliope)' },
      { bank: 0, preset: 81, name: 'Lead 4 (chiff)' },
      { bank: 0, preset: 82, name: 'Lead 5 (charang)' },
      { bank: 0, preset: 83, name: 'Lead 6 (voice)' },
      { bank: 0, preset: 84, name: 'Lead 7 (fifths)' },
      { bank: 0, preset: 85, name: 'Lead 8 (bass + lead)' },
      { bank: 0, preset: 86, name: 'Pad 1 (new age)' },
      { bank: 0, preset: 87, name: 'Pad 2 (warm)' },
      
      // SYNTH PAD (88-95)
      { bank: 0, preset: 88, name: 'Pad 3 (polysynth)' },
      { bank: 0, preset: 89, name: 'Pad 4 (choir)' },
      { bank: 0, preset: 90, name: 'Pad 5 (bowed)' },
      { bank: 0, preset: 91, name: 'Pad 6 (metallic)' },
      { bank: 0, preset: 92, name: 'Pad 7 (halo)' },
      { bank: 0, preset: 93, name: 'Pad 8 (sweep)' },
      { bank: 0, preset: 94, name: 'FX 1 (rain)' },
      { bank: 0, preset: 95, name: 'FX 2 (soundtrack)' },
      
      // SYNTH EFFECTS (96-103)
      { bank: 0, preset: 96, name: 'FX 3 (crystal)' },
      { bank: 0, preset: 97, name: 'FX 4 (atmosphere)' },
      { bank: 0, preset: 98, name: 'FX 5 (brightness)' },
      { bank: 0, preset: 99, name: 'FX 6 (goblins)' },
      { bank: 0, preset: 100, name: 'FX 7 (echoes)' },
      { bank: 0, preset: 101, name: 'FX 8 (sci-fi)' },
      { bank: 0, preset: 102, name: 'Sitar' },
      { bank: 0, preset: 103, name: 'Banjo' },
      
      // ETHNIC (104-111)
      { bank: 0, preset: 104, name: 'Shamisen' },
      { bank: 0, preset: 105, name: 'Koto' },
      { bank: 0, preset: 106, name: 'Kalimba' },
      { bank: 0, preset: 107, name: 'Bagpipe' },
      { bank: 0, preset: 108, name: 'Fiddle' },
      { bank: 0, preset: 109, name: 'Shanai' },
      { bank: 0, preset: 110, name: 'Tinkle Bell' },
      { bank: 0, preset: 111, name: 'Agogo' },
      
      // PERCUSSIVE (112-119)
      { bank: 0, preset: 112, name: 'Steel Drums' },
      { bank: 0, preset: 113, name: 'Woodblock' },
      { bank: 0, preset: 114, name: 'Taiko Drum' },
      { bank: 0, preset: 115, name: 'Melodic Tom' },
      { bank: 0, preset: 116, name: 'Synth Drum' },
      { bank: 0, preset: 117, name: 'Reverse Cymbal' },
      { bank: 0, preset: 118, name: 'Guitar Fret Noise' },
      { bank: 0, preset: 119, name: 'Breath Noise' },
      
      // SOUND EFFECTS (120-127)
      { bank: 0, preset: 120, name: 'Seashore' },
      { bank: 0, preset: 121, name: 'Bird Tweet' },
      { bank: 0, preset: 122, name: 'Telephone Ring' },
      { bank: 0, preset: 123, name: 'Helicopter' },
      { bank: 0, preset: 124, name: 'Applause' },
      { bank: 0, preset: 125, name: 'Gunshot' },
      { bank: 0, preset: 126, name: 'Synth Bass 1' },
      { bank: 0, preset: 127, name: 'Acoustic Grand Piano' },
    ];
  }

  /**
   * Set the current preset (bank:preset)
   */
  async setCurrentPreset(presetKey: string): Promise<void> {
    // presetKey format: "bank:preset"
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readwrite');
      const store = transaction.objectStore(SETTINGS_STORE);
      const request = store.put({
        key: 'currentPreset',
        value: presetKey
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Get the current preset
   */
  async getCurrentPreset(): Promise<string | null> {
    const db = await this.ensureInitialized();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readonly');
      const store = transaction.objectStore(SETTINGS_STORE);
      const request = store.get('currentPreset');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        resolve(request.result?.value || null);
      };
    });
  }
}

export const soundFontService = new SoundFontService();
