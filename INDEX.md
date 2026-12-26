# 📚 MiniMIDI PWA - Índice de Documentació

## 🎯 Per on comenc?

Depenent del teu rol:

### 👤 **Si eres USUARI (vas a usar la PWA)**
1. Comença: **[QUICKSTART.md](./QUICKSTART.md)** (5 mins)
2. Llavors: **[REFERENCE.md](./REFERENCE.md)** per detalls
3. Troubleshoot: **[QUICKSTART.md](./QUICKSTART.md#troubleshooting)**

### 👨‍💻 **Si eres DEVELOPER (vas a modificar el codi)**
1. Comença: **[README.md](./README.md)** per context
2. Llavors: **[DEVELOPMENT.md](./DEVELOPMENT.md)** per arquitectura
3. Implementa: Obri els fitxers a `src/`
4. Test: **[TESTING.md](./TESTING.md)**

### 🔧 **Si eres ADMIN (manteniment i deployment)**
1. Comença: **[DEVELOPMENT.md](./DEVELOPMENT.md)** per arquitectura
2. Build: **[TESTING.md](./TESTING.md#build-producció)**
3. Deploy: Obri **[.github/workflows/build.yml](../.github/workflows/build.yml)**
4. Monitor: **[CHECKLIST.md](./CHECKLIST.md)**

---

## 📖 Mapa de Documentació

### **Nens de Projecte**

```
📄 README.md
   └─ Porta d'entrada general
      ├─ Característiques
      ├─ Setup ràpid
      └─ Stack tecnològic

📄 QUICKSTART.md         👈 PER USUARIS!
   └─ Guia d'ús ràpida
      ├─ Setup inicial
      ├─ Configurar instruments
      ├─ Monitoritzar dispositius
      ├─ Fluxes de treball
      └─ Troubleshooting

📄 REFERENCE.md          👈 PER TÈCNICS!
   └─ Referència completa
      ├─ Mapa de dispositius
      ├─ Protocol de comunicació
      ├─ Mapa de notes MIDI
      ├─ Configuració de storage
      ├─ Comandes de serial
      └─ Casos de prova

📄 DEVELOPMENT.md        👈 PER DEVELOPERS!
   └─ Arquitectura del projecte
      ├─ Estructura de carpetes
      ├─ Components React
      ├─ Serveis (Serial, DB, MIDI)
      ├─ Protocol de comunicació
      ├─ Build & Deployment
      └─ Decisions arquitectòniques

📄 TESTING.md            👈 PER QA/DEVOPS!
   └─ Protocol de testing
      ├─ Setup local testing
      ├─ Test cases
      ├─ Build producció
      ├─ Deployment
      └─ Troubleshooting avançat

📄 CHECKLIST.md          👈 PER PROJECT MANAGERS!
   └─ Seguiment del projecte
      ├─ Status actual (60% ✅)
      ├─ Tasks completades
      ├─ Tasks pending
      ├─ Blockers
      └─ Next steps prioritzats
```

---

## 🔗 Mapa Interactiu de Fitxers

### Núcleo de la PWA

```
📁 src/
 ├─ 📄 App.tsx                    Main component
 │   └─ Gestiona: state, serial subscriptions, MIDI playback
 │
 ├─ 📁 components/
 │  ├─ 📄 ConfigTab.tsx           Configuració de notes
 │  │   └─ Botons circulars, slider de notes, auto-save
 │  │
 │  └─ 📄 DiagnosticTab.tsx       Telemetria en viu
 │      └─ Cards de dispositius, signal quality, latency
 │
 ├─ 📁 services/
 │  ├─ 📄 serial.ts               Web Serial API
 │  │   └─ Parser de TELEMETRY/ACTIVITY, subscriptions
 │  │
 │  ├─ 📄 database.ts             IndexedDB wrapper
 │  │   └─ CRUD de configuracions
 │  │
 │  └─ 📄 midi.ts                 Tone.js synthesizer
 │      └─ Play notes, ADSR envelope
 │
 ├─ 📁 types/
 │  └─ 📄 index.ts                TypeScript interfaces
 │      └─ Instrument, SerialMessage, etc.
 │
 ├─ 📁 data/
 │  └─ 📄 defaults.ts             Default config
 │      └─ Importa stJordi.json per 3 devices
 │
 ├─ 📁 styles/
 │  ├─ 📄 global.css              Design system
 │  ├─ 📄 ConfigTab.css           Circular buttons
 │  └─ 📄 DiagnosticTab.css       Card layout
 │
 └─ 📄 main.tsx
 └─ 📄 index.css
```

### Configuració i Build

```
📁 Configuració
 ├─ 📄 package.json               Dependencies (Vite, React, Tone.js, etc.)
 ├─ 📄 vite.config.ts             Vite configuration
 ├─ 📄 tsconfig.json              TypeScript configuration
 └─ 📄 index.html                 Entry point HTML

📁 Automatització
 ├─ 📄 Makefile                   Comandes útils (make dev, make build, etc.)
 ├─ 📄 setup.ps1                  Setup automàtic (Windows)
 ├─ 📄 setup.sh                   Setup automàtic (Linux/Mac)
 └─ 📁 .github/workflows/
     └─ 📄 build.yml              CI/CD (GitHub Actions)
```

---

## ⏱️ Temps de Lectura Estimat

| Document | Lectura | Acció | Total |
|----------|---------|-------|-------|
| README.md | 5 min | - | 5 min |
| QUICKSTART.md | 10 min | 10 min | 20 min |
| REFERENCE.md | 15 min | - | 15 min |
| DEVELOPMENT.md | 20 min | 30 min | 50 min |
| TESTING.md | 10 min | 60 min | 70 min |
| CHECKLIST.md | 5 min | - | 5 min |

**Total:** ~160 mins per comprensió completa

---

## 🎯 Recorreguts Recomanats

### Recorregut 1: Usuari Ràpid (25 mins)
```
1. README.md              (5 min)  - Context general
2. QUICKSTART.md          (20 min) - Setup + primeres passes
   └─ npm run dev
   └─ Connectar receptor
   └─ Cambiar notes
   └─ Veure telemetria
```

### Recorregut 2: Developer (90 mins)
```
1. README.md              (5 min)  - Context
2. DEVELOPMENT.md         (40 min) - Arquitectura + components
3. TESTING.md             (20 min) - Setup + test protocol
4. Obrir VS Code          (20 min) - Explorar src/
   └─ Veure App.tsx
   └─ Veure components/
   └─ Veure services/
5. npm run dev            (5 min)  - Provar en viu
```

### Recorregut 3: Deployment (60 mins)
```
1. DEVELOPMENT.md         (20 min) - Arquitectura
2. TESTING.md             (20 min) - Build & Deploy section
3. .github/workflows/     (10 min) - CI/CD setup
4. npm run build          (5 min)  - Compile producció
5. Configurar Netlify     (5 min)  - Deploy
```

---

## 🔎 Búsqueda Ràpida per Tema

### Configuració de Notes
- **Usuari:** QUICKSTART.md → "Configurar Notes"
- **Developer:** DEVELOPMENT.md → "ConfigTab Component"
- **Reference:** REFERENCE.md → "MIDI Note Mapping"

### Comunicació Serial
- **Usuari:** QUICKSTART.md → "Connectar Receptor"
- **Developer:** DEVELOPMENT.md → "Serial Service"
- **Reference:** REFERENCE.md → "Protocol de Serial"

### Almacenage (IndexedDB)
- **Developer:** DEVELOPMENT.md → "Database Service"
- **Reference:** REFERENCE.md → "Almacenage de Configuració"

### Audio (Tone.js)
- **Developer:** DEVELOPMENT.md → "MIDI Service"
- **Code:** `src/services/midi.ts`

### Build i Deploy
- **QA:** TESTING.md → "Build Producció"
- **DevOps:** .github/workflows/build.yml

---

## 📝 Convencions de Documentació

### Símbol Significats
```
👈   Punt d'entrada recomanat
❌   Error comú
⚠️   Avís important
💡   Consell útil
✅   Completat
🔄   En curs
⏰   Futur
```

### Format de Codi
```markdown
Inline:  `code snippet`

Block:
\`\`\`typescript
function example() { }
\`\`\`

Command:
$ npm run dev
```

---

## 🆘 Troubleshooting Ràpid

### "No sé per on comenc"
→ Veure **QUICKSTART.md** (5 mins)

### "No funciona alguna cosa"
→ Veure **QUICKSTART.md → Troubleshooting**

### "Vull entendre l'arquitectura"
→ Veure **DEVELOPMENT.md** (40 mins)

### "Vull cambiar el codi"
→ Veure **DEVELOPMENT.md → Components** (developer guide)

### "Vull fer deployment"
→ Veure **TESTING.md → Build Producció**

---

## 🔄 Com Usar Aquesta Documentació

1. **Troba el teu rol** (usuari, developer, admin)
2. **Segueix el recorregut recomanat** per aquell rol
3. **Busca per tema** si necessites info específica
4. **Consulta REFERENCE.md** per detalls técnics
5. **Veure el codi directament** en `src/`

---

## 📊 Estadístiques de Documentació

| Tipus | Fitxers | Línies | Temps Lectura |
|-------|---------|--------|---|
| Guia d'Ús | QUICKSTART.md | 350+ | 10 min |
| Referència | REFERENCE.md | 500+ | 15 min |
| Developer | DEVELOPMENT.md | 400+ | 20 min |
| Testing | TESTING.md | 300+ | 10 min |
| Tracking | CHECKLIST.md | 200+ | 5 min |
| **TOTAL** | **5 docs** | **1,750+** | **60 min** |

---

## 🎓 Recursos Externs

### Web Platforms
- [MDN - Web Serial API](https://developer.mozilla.org/docs/Web/API/Web_Serial_API)
- [MDN - IndexedDB](https://developer.mozilla.org/docs/Web/API/IndexedDB_API)
- [MDN - Web Audio API](https://developer.mozilla.org/docs/Web/API/Web_Audio_API)

### Librerías
- [Tone.js Documentation](https://tonejs.org/)
- [Dexie.js Guide](https://dexie.org/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Tools
- [Vite Documentation](https://vitejs.dev/)
- [Chrome DevTools Serial](https://developer.chrome.com/docs/serial/)

---

## 📮 Feedback

Si tens suggeriments per millorar aquesta documentació:
1. Crear Issue al GitHub
2. Fer Pull Request amb les millores
3. Contactar al team

---

**Última Actualització:** 24/12/2026
**Status:** ✅ Documentació Completa
