# MiniMIDI PWA - Guia de Desplegament i Testing

## 🚀 Desplegament Local

### Servidor de Desenvolupament

```bash
cd D:\Personal\Arduino\MiniMIDI\minimidi-pwa
npm run dev
```

Accés: http://localhost:5173/

### Build per Producció

```bash
npm run build
```

Genera carpeta `dist/` amb la versió optimitzada.

## 🧪 Testing amb Receptor i MiniMIDI

### Requeriments

1. **Receptor ESP32-S3** amb `MiniMIDIReceptor2.ino` (actualitzat)
2. **3 MiniMIDI** (IDs 1, 2, 3) funcionant i registrats
3. **Navegador Chromium-based** (Chrome, Edge, Brave, etc.)
4. **Cable USB** del Receptor al PC

### Procediment de Testing

#### Fase 1: Connexió Serial

1. Obrir DevTools (F12 → Console)
2. Buscar el botó "🔌 Connectar Receptor" (footer)
3. Seleccionar el puerto USB del receptor
4. Esperar a que salti "READY" a la consola

#### Fase 2: Telemetria

1. Anar a pestanya "🔍 Diagnòstic"
2. Verificar que apareixen dades:
   - Bateria (%), RSSI, Latència
   - Canvien en temps real
   - Última activitat s'actualitza

#### Fase 3: Configuració

1. Anar a pestanya "⚙️ Configuració"
2. Seleccionar instrument (1, 2 o 3)
3. Seleccionar set (1-4)
4. Clicar en un botó colorit
5. Moure lliscador per cambiar nota
6. Recarregar pàgina → la configuració es manté (IndexedDB)

#### Fase 4: Reproducció de So

1. Seguir fase 3
2. Sense pitjar les notes (a la PWA només hi ha síntesi, no MIDI real)
3. Veure si es reprodueix so (Tone.js)

## 📋 Checklist de Verificació

- [ ] Receptor envia `READY` per Serial
- [ ] Telemetria actualitza en temps real (`TELEMETRY`)
- [ ] Botons dels MiniMIDI generen `ACTIVITY`
- [ ] PWA guarda configuració (IndexedDB)
- [ ] PWA rep MIDI i el reprodueix (Tone.js)
- [ ] Interface web és responsive
- [ ] Tots 3 instruments apareixen al diagnòstic

## 🔧 Troubleshooting

### "No hi ha porto disponible"

```
❌ Error: navigator.serial is undefined
```

**Solució:**
- Usar navegador Chromium-based (Chrome, Edge)
- Permitir accés a dispositius USB a través de permisos del navegador

### "TELEMETRY no arriba"

**Revisió:**
1. Verificar que `MiniMIDIReceptor2.ino` està actualitzat
2. Comprovar baud rate: 115200
3. Verificar MACs dels 3 MiniMIDI
4. Buscar errors a Serial Monitor del ESP32

### "Sense so a la PWA"

**Revisió:**
1. Comprovar que Tone.js s'ha inicialitzat (play button a primer clic)
2. Comprovar volum del navegador
3. Comprovar permisos d'accés a audio

### "Configuració no es guarda"

**Revisió:**
1. Comprovar que IndexedDB funciona (DevTools → Storage)
2. Comprovar que no hi ha errors a la consola

## 📡 Proves de Comunicació Serial

### Verificar TELEMETRY

A la consola del navegador (F12):
```javascript
// Buscar aquests missatges cada ~1 segon
console.log("TELEMETRY 1 85 -42 -50 2");
console.log("TELEMETRY 2 72 -45 -52 1");
console.log("TELEMETRY 3 68 -40 -48 3");
```

### Verificar ACTIVITY

Quan prems botó al MiniMIDI:
```javascript
console.log("ACTIVITY 1 1 1");  // Botó 1 premut
console.log("ACTIVITY 1 1 0");  // Botó 1 soltat
```

## 🎯 Siguiente Paso: Implementar Comandes PWA→Receptor

Afegir bottons a la PWA per enviar comandes:

```
C <id> <set> <n1> <n2> <n3> <n4>  # Configurar notes
M <id> <0|1>                        # Mute/Unmute
F <id>                              # Find (flash LED)
Z                                   # Sleep global
S <id> <0|1>                        # Saludar
```

## 📱 Deployment a Servidor Web

Per usar la PWA en xarxa local:

```bash
# Build
npm run build

# Servir amb servidor local (Python)
cd dist
python -m http.server 8000
```

Accés: http://192.168.X.X:8000/

## 🔗 Recursos Útils

- [Web Serial API Docs](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API)
- [Tone.js Documentation](https://tonejs.org/)
- [Dexie.js Guide](https://dexie.org/)
- [Chrome DevTools Serial Console](https://developer.chrome.com/articles/serial/)

---

**Versió**: 1.0.0
**Data**: 24/12/2026
