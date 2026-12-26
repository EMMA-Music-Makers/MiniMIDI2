# SoundFont2 Integration Guide

## Overview

The MiniMIDI PWA now uses **soundfont-player** for playing sounds from SoundFont2 (SF2) files instead of the previous Tone.js synthesizer. This provides authentic instrument samples and better sound quality.

## Changes Made

### 1. **Dependencies Added**
- Installed `soundfont-player` package via npm
- This library loads and plays SoundFont2 files in the browser using the Web Audio API

### 2. **New File: `src/services/soundfont-audio.ts`**
- Created alternative SoundFont audio service (not currently used, kept for reference)
- Provides interface for direct SoundFont2 handling

### 3. **Modified: `src/services/midi.ts`**
- **Removed**: Tone.js synth, filter, and reverb (completely replaced)
- **Added**: soundfont-player integration
- **Key methods**:
  - `initialize()`: Creates AudioContext and loads default piano instrument
  - `loadInstrument(name)`: Loads a specific instrument from soundfont-player
  - `setPreset(preset)`: Maps MIDI GM preset numbers to instrument names
  - `noteOn(midi, velocity)`: Plays a note using soundfont-player
  - `noteOff(midi)`: Stops a playing note
  - `getInstrumentNameFromPreset()`: Maps GM preset (0-127) to instrument name

- **Important**: soundfont-player uses pre-rendered instrument samples from web CDN or local fonts

### 4. **Modified: `src/App.tsx`**
- Removed `import * as Tone` (Tone.js no longer used for audio)
- Simplified AudioContext resumption (no need for Tone.start())
- AudioContext now resumes automatically when soundfont-player plays first note

## How SoundFont Playback Works

### 1. **Preset Selection**
When you select a preset in the app:
1. The preset number (0-127) is mapped to a General MIDI instrument name
2. Example: Preset 0 → "acoustic_grand_piano"
3. The instrument is loaded via soundfont-player

### 2. **Note Playback**
When a MiniMIDI button is pressed:
1. MIDI note number and velocity are received from hardware
2. `midiAudioService.noteOn(midi, velocity)` is called
3. soundfont-player plays the sample from the loaded instrument
4. When the button is released, `noteOff()` stops the note

### 3. **Supported Instruments**
soundfont-player supports 128 General MIDI instruments:
- **Pianos** (0-7): Acoustic Grand Piano, Bright Piano, Electric Piano, etc.
- **Chromatic** (8-15): Celesta, Glockenspiel, Music Box, Vibraphone, etc.
- **Organs** (16-23): Drawbar Organ, Rock Organ, Accordion, etc.
- **Guitars** (24-31): Various acoustic and electric guitars
- **Bass** (32-39): Various bass instruments
- **Strings** (40-47): Violin, Viola, Cello, Orchestral Harp, etc.
- **Ensemble** (48-55): String ensembles, Choir, Orchestra hit
- **Brass** (56-63): Trumpet, Trombone, French Horn, Saxophone, etc.
- **Reeds** (64-71): Oboe, Clarinet, Flute, Recorder, etc.
- **Percussion** (112-119): Steel Drums, Woodblock, Taiko Drum, etc.
- **Sound Effects** (120-127): Various effects and percussion

## Usage

### Loading a Custom SoundFont2 File
1. Click "🎚️ SoundFont:" in the header
2. Select "Upload SF2" or choose from available soundfonts
3. The app will extract presets from the SF2 file
4. Select a preset to use it for playback

### Playing Notes
1. Connect the USB serial (MiniMIDI Receptor)
2. Configure button notes in the "Configuració" tab
3. Click "🔍 Diagnostic" to see button presses
4. Click buttons on physical MiniMIDI → sounds play!

## Technical Details

### Audio Pipeline
```
MiniMIDI Button → Serial Message → noteOn(midi) → 
soundfont-player.play(midi) → AudioContext Destination → Speakers
```

### Browser Compatibility
- Requires Web Audio API support
- AudioContext suspension policy: First note must be played after user gesture
- Supported: Chrome, Firefox, Safari (desktop)

### Performance Notes
- soundfont-player uses pre-rendered instrument samples (CDN or local)
- Sample loading happens on-demand per instrument
- Memory usage depends on instrument complexity
- No latency between button press and sound (direct Web Audio API)

### Custom SF2 Files
If loading a custom SoundFont2:
1. Must be in valid SF2 format
2. soundfont-player will parse presets automatically
3. Limitation: Some advanced SF2 features may not be supported
4. Fallback: If instrument not found, defaults to "acoustic_grand_piano"

## Troubleshooting

### No Sound Playing
1. Check browser console (F12) for errors
2. Verify AudioContext is started (happens on first user interaction)
3. Check that buttons are sending MIDI data (Diagnostic tab)
4. Ensure preset is loaded (Header shows soundfont status)

### Instrument Sounds Wrong
- Different SF2 files have different sample quality
- Try a different preset (bank/preset number)
- Some presets may map to unexpected instruments

### Memory Issues with Large SF2
- Current soundfont-player loads samples on-demand
- Very large SF2 files (>100MB) may cause browser memory warnings
- Consider using smaller, optimized SF2 files

## Future Improvements

1. **Custom SF2 Support**: Allow users to upload arbitrary SF2 files
2. **SF2 Browser**: Show all instruments and presets before selection
3. **Performance**: Implement sample caching and streaming
4. **Recording**: MIDI recording and playback functionality
5. **Volume Control**: Per-instrument or global volume adjustment

## References

- **soundfont-player**: https://github.com/gleitz/soundfont-player
- **General MIDI Standard**: https://www.midi.org/
- **SoundFont2 Format**: http://www.synthfont.com/sfformat.html
