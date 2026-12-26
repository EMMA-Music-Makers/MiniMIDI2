# MiniMIDI PWA - Documentació de Desenvolupament

## 📋 Resum del Projecte

Migració de l'aplicació Processing a una **Progressive Web App (PWA)** que funcioni com a motor de so i gestor de configuració per al sistema MiniMIDI de 3 dispositius (Vermell, Blau, Verd).

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    NAVEGADOR WEB (PWA)                      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                     MiniMIDI PWA                       │ │
│  │  ┌──────────────┐  ┌──────────────┐                  │ │
│  │  │ Config Tab   │  │ Diagnostic   │                  │ │
│  │  │ - Assign     │  │ Tab          │                  │ │
│  │  │   notes      │  │ - Telemetry  │                  │ │
│  │  │ - 4 buttons  │  │ - Battery    │                  │ │
│  │  │   per set    │  │ - RSSI       │                  │ │
│  │  │              │  │ - Latency    │                  │ │
│  │  └──────────────┘  └──────────────┘                  │ │
│  │  ┌────────────────────────────────────────────────┐  │ │
│  │  │  Web Serial API → Serial Port Communication   │  │ │
│  │  │  Tone.js → MIDI Audio Synthesis              │  │ │
│  │  │  IndexedDB → Persistent Storage              │  │ │
│  │  └────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
            ↓↑ Serial USB (115200 baud)
┌─────────────────────────────────────────────────────────────┐
│          ESP32-S3 (Receptor MiniMIDI)                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  - Recep ESP-NOW dels 3 MiniMIDI (IDs 1, 2, 3)       │ │
│  │  - Envia telemetria i activitat per Serial          │ │
│  │  - Rebent comandes de configuració de la PWA        │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
            ↑↓ ESP-NOW (2.4 GHz)
┌───────────┬──────────────┬───────────────────────────────┐
│ MiniMIDI1 │ MiniMIDI2    │ MiniMIDI3                    │
│ (Vermell) │ (Blau)       │ (Verd)                       │
│           │              │                              │
│ 4 Botons  │ 4 Botons     │ 4 Botons                     │
│ 1 Pot     │ 1 Pot        │ 1 Pot                        │
│ Bateria   │ Bateria      │ Bateria                      │
└───────────┴──────────────┴───────────────────────────────┘
```

## 📡 Protocol Serial (Receptor ↔ PWA)

### Format de Missatges

**TELEMETRY** - Telemetria en temps real
```
TELEMETRY <id> <bat> <rssi_inst> <rssi_rec> <set>
Exemple: TELEMETRY 1 85 -42 -50 2
```
- `<id>`: ID del MiniMIDI (1-3)
- `<bat>`: Bateria (0-100%)
- `<rssi_inst>`: RSSI del MiniMIDI (dBm)
- `<rssi_rec>`: RSSI del Receptor (dBm)
- `<set>`: Set actual (1-4)

**ACTIVITY** - Activitat de botons
```
ACTIVITY <id> <element> <value>
Exemple: ACTIVITY 1 1 1
```
- `<element>`: 1-4 (botons), 10 (set), 11 (potenciòmetre)
- `<value>`: 0-1 (botons), 1-4 (set), 0-127 (pot)

**READY** - Receptor llest
```
READY
```

## 🛠️ Estructura del Projecte PWA

```
minimidi-pwa/
├── src/
│   ├── App.tsx                 # Component principal
│   ├── main.jsx               # Entrada React
│   ├── index.css              # Estilos globals
│   │
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   │
│   ├── services/
│   │   ├── serial.ts          # Comunicació Web Serial API
│   │   ├── database.ts        # IndexedDB per configuracions
│   │   └── midi.ts            # Síntesi MIDI amb Tone.js
│   │
│   ├── components/
│   │   ├── ConfigTab.tsx      # Pestanya de configuració
│   │   └── DiagnosticTab.tsx  # Pestanya de diagnòstic
│   │
│   ├── data/
│   │   └── defaults.ts        # Configuració per defecte (importada de stJordi.json)
│   │
│   └── styles/
│       ├── global.css         # Estilos globals
│       ├── ConfigTab.css      # Estilos configuració
│       └── DiagnosticTab.css  # Estilos diagnòstic
│
├── dist/                      # Build producció
├── package.json
└── vite.config.ts
```

## 🎨 Components

### ConfigTab.tsx
- Selector d'instrument (1, 2, 3)
- Selector de set (1-4)
- Configuració de notes (4 botons colorits)
- Lliscador MIDI (C3=48 a C6=84)
- Reproducció de nota en temps real
- Guardat automàtic a IndexedDB

### DiagnosticTab.tsx
- Estat de connexió (connectat/desconnectat)
- Targetes d'informació per a cada MiniMIDI:
  - Bateria (%)
  - RSSI Instrument (dBm)
  - RSSI Receptor (dBm)
  - Latència (ms)
  - Set actual
  - Darrera activitat
- Interpretació de dades (RSSI, latència, bateria)

## 📦 Dependències Principals

- **React 18**: UI Framework
- **TypeScript**: Type safety
- **Vite**: Build tool
- **Tone.js**: Web Audio API + síntesi MIDI
- **Dexie.js**: IndexedDB wrapper
- **Lucide React**: Icons

## 🚀 Desenvolupament

```bash
cd minimidi-pwa

# Instal·lar dependències
npm install

# Desenvolupament (dev server en localhost:5173)
npm run dev

# Build producció
npm run build

# Preview de producció
npm run preview
```

## 🔗 Web Serial API

La PWA utilitza la **Web Serial API** per comunicar-se amb el receptor:
- Baud rate: **115200**
- Data bits: 8
- Stop bits: 1
- Parity: None
- Flow control: None

**Requisits del navegador:**
- Chrome/Chromium 89+
- Edge 89+
- Altres navegadors Blink-based
- NO funciona en Firefox ni Safari (de moment)

## 💾 Emmagatzematge

**IndexedDB (MiniMIDIDB)**
- `instruments`: Configuracions guardades per ID
  - `id`: Number (1-3)
  - `sets`: number[][] (4 sets × 4 botons cada un)

## 🎵 Síntesi de So

La PWA utilitza **Tone.js** per sintetitzar so:
- Oscil·lador: Triangle wave
- Envelope: Attack=5ms, Decay=100ms, Sustain=30%, Release=500ms
- Volum: Ajustable per nota (0-30%)

## ✅ Funcionalitats Implementades

- [x] Setup estructurat del projecte PWA
- [x] Pestanya de configuració amb interfície gràfica
- [x] Pestanya de diagnòstic amb telemetria en temps real
- [x] Emmagatzematge persistent amb IndexedDB
- [x] Síntesi de so amb Tone.js
- [x] Interfície Web Serial API
- [x] CSS responsive (mobile + desktop)
- [x] Importació de configuració estàndard

## ⏳ Feina Pendent

- [ ] Testing amb els 3 dispositius reals
- [ ] Ajustos en el receptor si necessari
- [ ] Implementar comandos de configuració (C, M, F, Z, S)
- [ ] Afegir joc interactiu en el futur
- [ ] PWA offline support
- [ ] Dark mode complet

## 🐛 Debugging

La PWA envia logs a la consola del navegador (F12 → Console)
Receptors rep dades de debugging per Serial Monitor

## 📱 Responsive Design

La PWA és completament responsive:
- Desktop: Grid layout per als 3 instruments en paral·lel
- Tablet: 2 columnes
- Mobile: 1 columna

## 🔐 Seguretat

- No hi ha credencials emmagatzemades
- Comunicació local via Serial
- IndexedDB local al navegador
- Sense accés a dades de l'usuari

## 📝 Notes de Versió

**v1.0.0 (Actual)**
- Configuració i diagnòstic de MiniMIDI
- Motor de so amb Tone.js
- Interfície Web Serial

**v1.1.0 (Futur)**
- Joc interactiu
- Offline support
- Cloud sync (opcional)

---

**Data de creació**: 24/12/2026
**Última actualització**: 24/12/2026
**Estat**: 🟡 En desenvolupament (fase de testing)
