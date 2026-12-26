import Soundfont from 'soundfont-player';

export interface SoundFontNote {
  note: number;
  velocity: number;
  duration?: number;
}

export class SoundFontAudioService {
  private ac: AudioContext | null = null;
  private instrument: any = null;
  private isInitialized = false;
  private currentInstrument = 'acoustic_grand_piano';

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    console.log('🎼 Initializing SoundFont Audio Service...');

    try {
      // Create AudioContext
      this.ac = new (window.AudioContext || (window as any).webkitAudioContext)();
      console.log('✅ AudioContext created');

      // Load default instrument (piano)
      await this.loadInstrument('acoustic_grand_piano');

      this.isInitialized = true;
      console.log('✅ SoundFont Audio Service initialized');
    } catch (error) {
      console.error('❌ Error initializing SoundFont:', error);
      throw error;
    }
  }

  async loadInstrument(instrumentName: string): Promise<void> {
    if (!this.ac) {
      console.error('❌ AudioContext not initialized');
      return;
    }

    try {
      console.log(`🎼 Loading instrument: ${instrumentName}...`);
      this.instrument = await Soundfont.instrument(this.ac, instrumentName);
      this.currentInstrument = instrumentName;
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
   * Play a MIDI note using the loaded instrument
   */
  playNote(midi: number, velocity: number = 127, duration: number = 1): void {
    if (!this.instrument) {
      console.error('❌ No instrument loaded');
      return;
    }

    if (!this.ac) {
      console.error('❌ AudioContext not initialized');
      return;
    }

    try {
      const volume = velocity / 127;
      console.log(`🎵 Playing MIDI note: ${midi}, velocity: ${velocity}, duration: ${duration}s`);

      // Resume AudioContext if suspended
      if (this.ac.state === 'suspended') {
        this.ac.resume().then(() => {
          console.log('✅ AudioContext resumed');
        });
      }

      // Play the note
      this.instrument.play(midi, this.ac.currentTime, {
        duration: duration,
        gain: volume
      });
    } catch (error) {
      console.error('❌ Error playing note:', error);
    }
  }

  /**
   * Stop a note
   */
  stopNote(midi: number): void {
    if (!this.instrument) {
      console.error('❌ No instrument loaded');
      return;
    }

    try {
      console.log(`⏹️ Stopping MIDI note: ${midi}`);
      this.instrument.stop([midi]);
    } catch (error) {
      console.error('❌ Error stopping note:', error);
    }
  }

  /**
   * Get available instruments
   */
  getAvailableInstruments(): string[] {
    // Most common GM instruments
    return [
      'acoustic_grand_piano',
      'bright_acoustic_piano',
      'electric_grand_piano',
      'honky_tonk_piano',
      'electric_piano_1',
      'electric_piano_2',
      'harpsichord',
      'clavier',
      'celesta',
      'glockenspiel',
      'music_box',
      'vibraphone',
      'marimba',
      'xylophone',
      'tubular_bells',
      'dulcimer',
      'drawbar_organ',
      'percussive_organ',
      'rock_organ',
      'church_organ',
      'accordion',
      'harmonica',
      'acoustic_guitar_nylon',
      'acoustic_guitar_steel',
      'electric_guitar_jazz',
      'electric_guitar_clean',
      'electric_guitar_muted',
      'overdriven_guitar',
      'distortion_guitar',
      'guitar_harmonics',
      'acoustic_bass',
      'electric_bass_finger',
      'electric_bass_pick',
      'fretless_bass',
      'slap_bass_1',
      'slap_bass_2',
      'synth_bass_1',
      'synth_bass_2',
      'violin',
      'viola',
      'cello',
      'contrabass',
      'tremolo_strings',
      'pizzicato_strings',
      'orchestral_harp',
      'timpani',
      'string_ensemble_1',
      'string_ensemble_2',
      'synthstrings_1',
      'synthstrings_2',
      'choir_aahs',
      'choir_oohs',
      'synth_choir',
      'orchestra_hit',
      'trumpet',
      'trombone',
      'tuba',
      'muted_trumpet',
      'french_horn',
      'brass_section',
      'synthbrass_1',
      'synthbrass_2',
      'soprano_sax',
      'alto_sax',
      'tenor_sax',
      'baritone_sax',
      'oboe',
      'english_horn',
      'bassoon',
      'clarinet',
      'piccolo',
      'flute',
      'recorder',
      'pan_flute',
      'blown_bottle',
      'shakuhachi',
      'whistle',
      'ocarina',
      'lead_1_square',
      'lead_2_sawtooth',
      'lead_3_calliope',
      'lead_4_chiff',
      'lead_5_charang',
      'lead_6_voice',
      'lead_7_fifths',
      'lead_8_bass_lead',
      'pad_1_new_age',
      'pad_2_warm',
      'pad_3_polysynth',
      'pad_4_choir',
      'pad_5_bowed',
      'pad_6_metallic',
      'pad_7_halo',
      'pad_8_sweep',
      'fx_1_rain',
      'fx_2_soundtrack',
      'fx_3_crystal',
      'fx_4_atmosphere',
      'fx_5_brightness',
      'fx_6_goblins',
      'fx_7_echoes',
      'fx_8_sci_fi',
      'sitar',
      'banjo',
      'shamisen',
      'koto',
      'kalimba',
      'bagpipe',
      'fiddle',
      'shanai',
      'tinkle_bell',
      'agogo',
      'steel_drums',
      'woodblock',
      'taiko_drum',
      'melodic_tom',
      'synth_drum',
      'reverse_cymbal',
      'guitar_fret_noise',
      'breath_noise',
      'seashore',
      'bird_tweet',
      'telephone_ring',
      'helicopter',
      'applause',
      'gunshot'
    ];
  }

  async dispose(): Promise<void> {
    if (this.ac) {
      this.ac.close();
      this.ac = null;
    }
    this.instrument = null;
    this.isInitialized = false;
    console.log('✅ SoundFont Audio Service disposed');
  }
}

export const soundFontAudioService = new SoundFontAudioService();
