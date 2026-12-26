# 📦 Preparació per a GitHub

## ✅ Llista de Fitxers a Pujar

### 📁 Estructura Base (OBLIGATORI)

```
minimidi-pwa/
├── src/                              ✅ Tot el codi font
│   ├── App.tsx
│   ├── components/
│   │   ├── AppHeader.tsx
│   │   ├── ConfigTab.tsx
│   │   ├── DiagnosticTab.tsx
│   │   ├── GameTab.tsx
│   │   ├── NotesConfig.tsx
│   │   └── SerialHandler.tsx
│   ├── services/
│   │   ├── database.ts
│   │   ├── midi.ts
│   │   ├── serial.ts
│   │   └── soundfont.ts
│   ├── data/
│   │   └── defaults.ts
│   ├── types/
│   │   └── index.ts
│   ├── styles/
│   │   ├── global.css
│   │   ├── AppHeader.css
│   │   ├── ConfigTab.css
│   │   ├── GameTab.css
│   │   └── NotesConfig.css
│   ├── main.tsx
│   └── index.css
│
├── public/                           ✅ Assets públics
│   ├── assets/
│   │   └── scores/
│   │       ├── el-noi-de-la-mare.txt
│   │       └── tamborilero.txt
│   ├── favicon.ico
│   └── manifest.json (si existeix)
│
├── package.json                      ✅ OBLIGATORI
├── package-lock.json                 ✅ OBLIGATORI
├── tsconfig.json                     ✅ OBLIGATORI
├── vite.config.js                    ✅ OBLIGATORI
├── index.html                        ✅ OBLIGATORI
├── .gitignore                        ✅ OBLIGATORI
│
├── README.md                         ✅ Documentació principal
├── QUICKSTART.md                     ✅ Guia ràpida
├── REFERENCE.md                      ✅ Referència tècnica
├── DEVELOPMENT.md                    ✅ Desenvolupament
├── TESTING.md                        ✅ Testing
├── CHECKLIST.md                      ✅ Seguiment
│
├── Makefile                          ⚠️ Opcional
├── vite.config.js                    ✅ Config
└── .oxlintrc.json                    ⚠️ Opcional (lint config)
```

---

## ❌ Fitxers/Carpetes a NO Pujar

```
minimidi-pwa/
├── node_modules/                     ❌ Se genera amb npm install
├── dist/                             ❌ Se genera amb npm run build
├── .vscode/                          ❌ Configuració local (ja està en .gitignore)
├── .idea/                            ❌ Configuració local
├── *.log                             ❌ Logs (ja està en .gitignore)
│
├── upload_minimimdi1.bat             ❌ Scripts locals de uploading
├── upload_minimimdi1.ps1             ❌ Scripts locals de uploading
├── setup.ps1                         ⚠️ Opcional (facilita setup)
├── setup.sh                          ⚠️ Opcional (facilita setup)
├── quick-links.mjs                   ❌ Utilitat local
├── update-gamestab.js                ❌ Script de desarrollo
├── TEST_PRESETS.js                   ❌ Script de testing
│
└── docs/                             ⚠️ Opcional (mover a docs si és gran)
    ├── CHANGELOG_SOUNDFONT.md        ⚠️ Histórico
    ├── SOUNDFONT_INTEGRATION.md      ⚠️ Histórico
    ├── MAC_ADDRESS_GUIDE.md          ⚠️ Histórico
    ├── UPLOAD_INSTRUCTIONS.md        ⚠️ Histórico
    └── ...
```

---

## 🎯 Passar per Git

### 1. Inicialitzar Repository (si no existeix)

```bash
cd minimidi-pwa
git init
git add .
git commit -m "Initial commit: MiniMIDI PWA with Game, Config, and Diagnostic tabs"
```

### 2. Verificar que .gitignore és correcte

```bash
# Verificar que dist/, node_modules/ estan ignorats
git status
```

**Output esperat:** No han de sortir `dist/`, `node_modules/`, `*.log`

### 3. Preparar per pujar a GitHub

```bash
# Afegir remot
git remote add origin https://github.com/YOUR_USERNAME/minimidi-pwa.git

# Pujar (crear repository a GitHub primer!)
git branch -M main
git push -u origin main
```

---

## 📋 Checklist Pre-Upload

- [ ] Compilació sense errors: `npm run build` ✅
- [ ] No hi ha console.log de debug (opcional)
- [ ] `.gitignore` conté: `node_modules/`, `dist/`, `*.log`
- [ ] `package.json` és correcte (versió, scripts)
- [ ] `README.md` és actualitzat
- [ ] `QUICKSTART.md` existeix i és clar
- [ ] Cap secret/contrasenya al codi
- [ ] `src/` conté tot el codi font
- [ ] `public/assets/` conté els arxius de melodia

---

## 🚀 Comandes per Preparar

```bash
# 1. Netejar i compilar
npm run build
npm run lint

# 2. Verificar que no hi ha errors
git status

# 3. Fer commit inicial
git add .
git commit -m "Initial: MiniMIDI PWA - React + Vite + Tone.js + Web Serial"

# 4. Verificar remote (optattional, si ja teniu un remot)
git remote -v

# 5. Pujar (si ja teniu origin configurat)
git push origin main
```

---

## 📂 Resum Final

**Fitxers a Pujar al GitHub:**

✅ **SEMPRE:**
- `src/` - Tot el codi TypeScript/React
- `public/` - Assets (melodias, fonts, etc)
- `package.json` i `package-lock.json` - Dependencies
- `tsconfig.json`, `vite.config.js`, `index.html` - Config
- `README.md`, `QUICKSTART.md`, `REFERENCE.md` - Docs principals
- `.gitignore` - Per excloure fitxers

❌ **MAI:**
- `node_modules/` - Se genera automàticament
- `dist/` - Se genera automàticament
- Scripts locals de uploading (`upload_*.bat`, `upload_*.ps1`)
- Logs i fitxers temporals

⚠️ **OPCIONAL:**
- Documentació histórica (CHANGELOG_SOUNDFONT.md, etc) - Es pot crear carpeta `docs/`
- `setup.ps1`, `setup.sh` - Si vols facilitar setup per a altres
- `Makefile` - Si vols facilitar comandes

---

## 💡 Tips

1. **Primer commit:** Inclou tot el projecte funcional
2. **.gitignore:** Ja existeix, revisar que és correcte
3. **README.md:** Ja existeix i és bo (conté estructura, stack, troubleshooting)
4. **QUICKSTART.md:** Ja existeix - és la guia d'inici ràpid
5. **Versió:** Actualitzar `package.json` si vols versionat semantic (1.0.0)

---

**🎉 Llest per GitHub!**

Puja estos fitxers i el teu projecte estarà al cloud.
