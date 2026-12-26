# 🚀 MiniMIDI PWA - GUIA RÀPIDA D'ÚS

## ¿Per on comenc?

### 1️⃣ Verificar que tot està preparat

```bash
# Verificar que Node.js està instal·lat
node --version
npm --version

# Ir a la carpeta del projecte
cd D:\Personal\Arduino\MiniMIDI\minimidi-pwa

# Verificar que les dependències estan instal·lades
npm list
```

### 2️⃣ Iniciar servidor de desenvolupament

```bash
npm run dev
```

Obrir a **Chrome, Edge, o Brave**: `http://localhost:5173/`

### 3️⃣ Connectar el Receptor

1. Endollar el Receptor ESP32-S3 per USB
2. Clicar a **"🔌 Connectar Receptor"** (boto inferior)
3. Seleccionar el puerto (normalment `/dev/ttyUSB0` o `COM3`)
4. Esperar a que salti `READY` a la consola (F12)

### 4️⃣ Configurar Notes

**Pestanya ⚙️ Configuració**

1. Seleccionar Instrument (1 Vermell, 2 Blau, 3 Verd)
2. Seleccionar Set (1-4)
3. Clicar en un botó colorit
4. Moure lliscador per cambiar la nota
5. Veure que la nota canvia en temps real
6. **Recarregar pàgina → la configuració es manté!** ✅

### 5️⃣ Veure Telemetria en Viu

**Pestanya 🔍 Diagnòstic**

- Veuràs 3 targetes (una per instrument)
- Bateria, RSSI, Latència s'actualitzen en temps real
- Connexió status (verd si connectat, roig si no)

### 6️⃣ Comprovar que el So Funciona

La PWA té sintetitzador de so built-in amb Tone.js.
**Nota:** No és MIDI real, és síntesi de we audio per demostrar.

---

## 📋 Fluxos de Treball

### Flux 1: Configurar un Instrument per a una classe

```
1. Obrir PWA
2. Connectar Receptor
3. Anar a ⚙️ Configuració
4. Seleccionar Instrument (p.ex. MiniMIDI 1 Vermell)
5. Seleccionar Set 1
6. Assignar notes a cada botó
7. Canviar a Set 2 → 4 i repetir
8. Tancar PWA (configuració es guarda automàticament)
9. Next day: Obrir PWA → configuració està allà! ✨
```

### Flux 2: Monitoritzar Dispositius

```
1. Obrir PWA
2. Connectar Receptor
3. Anar a 🔍 Diagnòstic
4. Veure bateria, senyal, latència
5. Recarregar pàgina → dades es mantenen
6. Perfect per a monitoritzar devices durant classe
```

### Flux 3: Troubleshoot de Conexió

```
1. Obrir DevTools (F12 → Console)
2. Veure:
   READY           → Receptor s'ha iniciat
   TELEMETRY 1 ... → Instrument 1 envia dades
   TELEMETRY 2 ... → Instrument 2 envia dades
   TELEMETRY 3 ... → Instrument 3 envia dades
3. Si no veus missatges:
   → Comprovar que el Receptor està endollat
   → Comprovar baud rate (115200)
   → Comprovar que `MiniMIDIReceptor2.ino` és la versió correcta
```

---

## 🎯 Funcionalitats Disponibles (v1.0)

### ✅ Implementades
- [x] Configuració de notes (C3-C6)
- [x] Guardada automàtica (IndexedDB)
- [x] Telemetria en temps real
- [x] Monitoritzar bateria
- [x] Monitoritzar senyal (RSSI)
- [x] Monitoritzar latència
- [x] Interface responsive
- [x] Síntesi de so (Tone.js)

### 🔄 Pròximes Versions
- [ ] Comandes de configuració bidireccional (PWA → Receptor)
- [ ] Joc interactiu
- [ ] Offline mode
- [ ] Dark mode
- [ ] Multi-language

---

## 🛠️ Build per Producció

```bash
npm run build
```

Genera carpeta `dist/` amb la versió optimitzada.

**Per servir en xarxa local:**

```bash
cd dist
python -m http.server 8000
# Accés: http://192.168.X.X:8000/
```

---

## 🐛 Problemes Comuns

### "Port not found" ❌

```
⚠️ Error: navigator.serial is undefined
```

**Solució:**
- Usar **Chrome/Edge/Brave** (Firefox i Safari no suportena Web Serial)
- Comprovar que el puerto USB funciona
- Recarregar pàgina

### "No vull "TELEMETRY" ❌

**Comprovar:**
1. Receptor endollat per USB
2. Receptor executant `MiniMIDIReceptor2.ino` (versió PWA V2)
3. Baud rate és 115200
4. Comprovar Serial Monitor del ESP32

### "Configuració no es guarda" ❌

**Solució:**
1. Comprovar DevTools → Application → Storage → IndexedDB
2. Comprovar que no hi ha errors a la consola (F12)
3. Provar amb "New Incognito Window" per descartar cache

---

## 📱 Suport de Navegadors

| Navegador | Web Serial | Support |
|-----------|-----------|---------|
| Chrome 89+ | ✅ | ✅ Complet |
| Edge 89+ | ✅ | ✅ Complet |
| Brave | ✅ | ✅ Complet |
| Chromium | ✅ | ✅ Complet |
| Firefox | ❌ | ❌ No suporta |
| Safari | ❌ | ❌ No suporta |

---

## 🎓 Casos d'Ús

### Cas 1: Preparar classe amb 3 MiniMIDI

**Temps: ~10 minuts**

```
1. Encendre 3 MiniMIDI amb bateria
2. Obrir PWA a localhost
3. Connectar Receptor per USB
4. Ir a Diagnòstic → Verificar que els 3 devices apareixen
5. Comprovar que bateria està a >50%
6. Comprovar que RSSI és >-70 dBm (senyal bona)
7. ✅ Tot llest per a la classe!
```

### Cas 2: Canviar configuració entre classes

**Temps: ~2 minuts**

```
1. Obrir PWA
2. Connectar Receptor
3. Ir a Configuració
4. Canviar notes dels botons
5. IndexedDB guardarà tot automàticament
6. Next class: Notes estan allà!
```

### Cas 3: Monitoritzar dispositius durant classe

**Temps: Real-time**

```
1. Mantenir PWA oberta a Diagnòstic
2. Veure telemetria en temps real
3. Si bateria baixa → avisar alumne per recarregar
4. Si RSSI baix → ajustar posició del Receptor
```

---

## 📚 Documentació Completa

- **DEVELOPMENT.md**: Arquitectura i estructura
- **TESTING.md**: Protocol de testing
- **CHECKLIST.md**: Seguiment del projecte

---

## ⚡ Dades Tècniques

| Paràmetre | Valor |
|-----------|-------|
| Baud Rate | 115200 |
| Data Bits | 8 |
| Stop Bits | 1 |
| Parity | None |
| Nota Range | C3 (48) - C6 (84) |
| Sets per Instrument | 4 |
| Dispositius | 3 (1, 2, 3) |
| Browser Support | Chromium-based |
| Storage | IndexedDB |
| Audio Engine | Tone.js |

---

## 🎓 Recursos Útils

- [Web Serial API Docs](https://developer.mozilla.org/docs/Web/API/Web_Serial_API)
- [Tone.js Guide](https://tonejs.org/)
- [Chrome DevTools Serial](https://developer.chrome.com/docs/serial/)

---

## 💡 Tips & Tricks

1. **Guardar múltiples configuracions**: Fer screenshots de cada configuració!
2. **Testing offline**: IndexedDB funciona sense conexió
3. **Dark mode**: Vindrà en v1.1 🌙
4. **Mobile**: PWA és fully responsive, funciona en tablets
5. **Debug**: Obrir DevTools (F12) per veure tots els missatges

---

## 🆘 Support

Si tenim problemes:

1. Comprovar la **consola** (F12 → Console)
2. Comprovar **Serial Monitor** del ESP32
3. Comprovar **IndexedDB** (F12 → Application)
4. Intentar **recarregar** la pàgina
5. Intentar en **incognito mode**

---

**Versió**: 1.0.0
**Última Actualització**: 24/12/2026
**Status**: 🟢 Ready for Local Testing
