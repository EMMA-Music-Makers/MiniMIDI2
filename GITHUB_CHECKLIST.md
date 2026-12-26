# ✅ Checklist GitHub Upload

## 📋 Fitxers a Pujar al Repositori

### ✅ OBLIGATORI - PUJAR SEMPRE

#### 📂 Carpetes Senceres
- [ ] `src/` - Tot el codi TypeScript/React
- [ ] `public/` - Assets (melodias, favicon, etc)

#### 📄 Fitxers de Configuració
- [ ] `package.json` - Dependencies i scripts
- [ ] `package-lock.json` - Versió exacta de dependencies
- [ ] `tsconfig.json` - Configuració TypeScript
- [ ] `vite.config.js` - Configuració Vite
- [ ] `index.html` - HTML principal
- [ ] `.gitignore` - Per excloure fitxers
- [ ] `.oxlintrc.json` - Lint configuration

#### 📚 Documentació Principal
- [ ] `README.md` - Presentació del projecte
- [ ] `QUICKSTART.md` - Guia d'inici ràpid
- [ ] `REFERENCE.md` - Referència tècnica
- [ ] `DEVELOPMENT.md` - Arquitectura interna
- [ ] `TESTING.md` - Com testejar
- [ ] `CHECKLIST.md` - Seguiment del projecte

---

## ❌ NO PUJAR - Ja en .gitignore

```
node_modules/      ← Se genera amb: npm install
dist/              ← Se genera amb: npm run build
*.log              ← Logs automàtics
.vscode/           ← Configuració local
.idea/             ← Configuració local
```

---

## ⚠️ OPCIONAL - Pots Pujar

```
setup.ps1          ← Facilita setup en Windows
setup.sh           ← Facilita setup en Linux/macOS
Makefile           ← Comandes útils
```

---

## 🚀 Comandes Pre-Upload

```bash
# 1. Compilar sense errors
npm run build

# 2. Lint
npm run lint

# 3. Verificar estado de git
git status

# 4. Fer commit
git add .
git commit -m "Initial: MiniMIDI PWA - Syntesia interactive music game"

# 5. Pujar a GitHub
git remote add origin https://github.com/YOUR_USERNAME/minimidi-pwa.git
git branch -M main
git push -u origin main
```

---

## 📊 Resum Final

| Categoria | Fitxers | Estat |
|-----------|---------|-------|
| **src/** | TypeScript/React | ✅ PUJAR |
| **public/** | Assets | ✅ PUJAR |
| **Config** | package.json, tsconfig, vite, etc | ✅ PUJAR |
| **Docs** | README, QUICKSTART, REFERENCE, etc | ✅ PUJAR |
| **node_modules/** | Dependencies | ❌ NO (auto) |
| **dist/** | Build output | ❌ NO (auto) |

---

## 🎯 URLs Útils

- **Crear repo:** https://github.com/new
- **Paràmetres recomendats:**
  - Nom: `minimidi-pwa`
  - Public ✓
  - NO inicialitzar amb README (já tenim)

---

## ✨ Llest?

Quan tots els items estiguin marcats ✅, puja a GitHub!

```bash
git push origin main
```

**🎉 GitHub estarà actualitzat! 🎉**
