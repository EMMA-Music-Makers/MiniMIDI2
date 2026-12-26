# 🎵 MiniMIDI PWA

**Una Progressive Web App moderna per configurar i controlar els dispositius MiniMIDI via Web Serial.**

```
MiniMIDI Devices (1,2,3)
        ↓ ESP-NOW
     Receptor (ESP32-S3)
        ↓ USB Serial
   MiniMIDI PWA (Chrome)
        ↓ Tone.js
   Web Audio Synthesis
```

---

## ✨ Característiques

| Funció | Estat | Descripció |
|--------|-------|-----------|
| 🔧 Configuració | ✅ | Assignar notes MIDI (C3-C6) a cada botó |
| 🔍 Diagnòstic | ✅ | Veure telemetria en temps real |
| 💾 Persistència | ✅ | Guardar configuracions amb IndexedDB |
| 🎵 Síntesi | ✅ | Tone.js Web Audio |
| 📡 Serial | ✅ | Web Serial API per USB |
| 🎮 Joc | 🔄 | Pròxim: Funcionalitats interactives |

---

## 🚀 Començar Ràpidament

### 1. Requisits
- **Node.js** 16+ ([descarrega](https://nodejs.org/))
- **Chrome/Edge/Brave** (Firefox i Safari no suportena Web Serial)
- **ESP32-S3 Receptor** amb `MiniMIDIReceptor2.ino` subida
- **3 MiniMIDI Devices** amb bateria

### 2. Setup

**Windows (PowerShell):**
```powershell
.\setup.ps1
```

**macOS/Linux (Bash):**
```bash
bash setup.sh
```

### 3. Iniciar Dev Server

```bash
npm run dev
```

Obrir: **http://localhost:5173/**

---

## 📚 Documentació

| Document | Descripció |
|----------|-----------|
| **[QUICKSTART.md](./QUICKSTART.md)** | Guia ràpida en Català (5 mins) |
| **[REFERENCE.md](./REFERENCE.md)** | Referència tècnica completa |
| **[DEVELOPMENT.md](./DEVELOPMENT.md)** | Arquitectura i estructura |
| **[TESTING.md](./TESTING.md)** | Protocol de testing |
| **[CHECKLIST.md](./CHECKLIST.md)** | Seguiment del projecte |

---

## 📂 Estructura del Projecte

```
minimidi-pwa/
├── src/
│   ├── App.tsx
│   ├── components/
│   │   ├── ConfigTab.tsx
│   │   └── DiagnosticTab.tsx
│   ├── services/
│   │   ├── serial.ts
│   │   ├── database.ts
│   │   └── midi.ts
│   ├── data/defaults.ts
│   └── styles/
├── dist/
├── package.json
├── QUICKSTART.md        👈 START HERE!
├── REFERENCE.md
└── README.md
```

---

## 🛠️ Stack Tecnològic

- **React 18** + **TypeScript**
- **Vite** (build tool)
- **Tone.js** (Web Audio)
- **Dexie** (IndexedDB)
- **Web Serial API**

---

## 🐛 Troubleshooting

### "Port not found"
Usar **Chrome/Edge/Brave** (Firefox i Safari no suportena Web Serial API)

### "No TELEMETRY messages"
1. Comprovar que Receptor està endollat
2. Verificar que `MiniMIDIReceptor2.ino` és subida
3. Comprovar baud rate és 115200

---

## 🎓 Primers Passos

1. Veure **[QUICKSTART.md](./QUICKSTART.md)** (guia visual)
2. Executar `npm run dev`
3. Connectar Receptor per USB
4. Cambiar notes i veure telemetria

---

## 📄 Llicència

EMMA Music Makers Initiative

---

**Happy Hacking! 🎵🚀**
