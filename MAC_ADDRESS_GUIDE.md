# 🔧 MAC Address Configuration Guide

## ¿Qu'és una MAC Address?

Una MAC Address és l'adreça única de cada dispositiu ESP32.

Exemple: `3C:84:27:C8:61:54`

**Correspon a 6 bytes en hexadecimal:**
```
3C    84    27    C8    61    54
Byte1 Byte2 Byte3 Byte4 Byte5 Byte6
```

---

## 🎯 Per Que Necessitem la MAC del Receptor?

Els MiniMIDI necessiten saber A ON enviar les dades:

```
MiniMIDI Device
    ↓
    "On envío les dades?"
    ↓
"A la MAC del Receptor!"
    ↓
    esp_now_send(macReceptor, data, len);
```

**Si la MAC és incorrecta → Les dades van al buit ❌**

---

## 📋 Pas 1: Trobar la MAC del Receptor

### Metode 1: Serial Monitor (MILLOR)

```
1. Connectar Receptor per USB
2. Obrir Arduino IDE
3. Tools → Serial Monitor (115200 baud)
4. Buscar línea:
   📍 MAC Receptor: XX:XX:XX:XX:XX:XX
```

**Exemple:**
```
--- RECEPTOR MIDI PWA V2 INICIAT ---
📍 MAC Receptor: 3C:84:27:C8:61:54  ← COPIA AQUESTA!
```

### Metode 2: Espiar a MiniMIDI.ino

A la línia ~105:
```c
// Receptor principal: L'adreça MAC del teu Receptor S3 DEV: 24:58:7C:CE:43:78
// Receptor secundari (backup): L'adreça MAC del teu Receptor S3 DEV : 3C:84:27:C8:61:54
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};
```

---

## 📝 Pas 2: Convertir MAC a Format C

**Formula:**
```
MAC: AA:BB:CC:DD:EE:FF
  ↓
  {0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF}
```

**Exemples:**

| MAC | Hexadecimal |
|-----|------------|
| 3C:84:27:C8:61:54 | {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54} |
| 24:58:7C:CE:43:78 | {0x24, 0x58, 0x7C, 0xCE, 0x43, 0x78} |
| AA:BB:CC:DD:EE:FF | {0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF} |

---

## 🛠️ Pas 3: Actualitzar MiniMIDI.ino

### Ubicació exact (línea ~105)

```c
// --- LÍNEA ACTUAL ---
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};

// --- CAMBIAR A (exemple) ---
uint8_t macReceptor[] = {0x24, 0x58, 0x7C, 0xCE, 0x43, 0x78};
```

### Checklist:
- [ ] Trobo la línea `uint8_t macReceptor[]`
- [ ] Cambio els 6 valors hexadecimal {0x..}
- [ ] Verifico que hi ha coma después de cada `0xXX` (menys l'últim)
- [ ] Provo que el codi compila sense errors

---

## 📤 Pas 4: Reflashejar Tots els MiniMIDI

### Preparar Arduino IDE

```
1. Obrir Arduino IDE
2. File → Open → MiniMIDI.ino
3. Tools → Board → "ESP32-S3 Dev Module"
4. Tools → Port → COM3 (o el teu port)
5. Tools → Upload Speed → 921600
```

### Per al MiniMIDI 1 (Vermell)

```c
// Línia 7:
#define NODE_ID 1  ← Assegurar que és 1

// Verificar MAC a línia ~105:
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};
```

**Upload:**
```
Sketch → Upload
Esperar: "Done uploading"
```

### Per al MiniMIDI 2 (Blau)

```c
// Línia 7:
#define NODE_ID 2  ← Cambiar a 2

// MAC igual als 3
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};
```

**Upload:** (Cambiar port si necessari)

### Per al MiniMIDI 3 (Verd)

```c
// Línia 7:
#define NODE_ID 3  ← Cambiar a 3

// MAC igual als 3
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};
```

**Upload:** (Cambiar port si necessari)

---

## ✅ Verificar que Funciona

### Test 1: Obrir Serial Monitor MiniMIDI

```
Port: COM3 (o on estigui)
Speed: 115200

Expected output (1-2 seg):
✅ ESP-NOW configurat i llest.
```

**Si veus:**
```
❌ ESP-NOW init failed
```

→ MAC incorrecta o MiniMIDI no es pot conectar

### Test 2: Obrir PWA Console

```
1. npm run dev
2. Obrir http://localhost:5173/
3. F12 → Console
4. Connectar Receptor
```

**Expected (1-2 seg):**
```
READY
TELEMETRY 1 85 -42 -50 2
```

**Si NO veus TELEMETRY después de 5 seg:**
→ MAC incorrecta!

### Test 3: Prémer Botons

```
1. Prémer botó del MiniMIDI
2. Veure a Console:
   ACTIVITY 1 1 1
```

---

## 🔄 Verificació Ràpida de MAC

### Comprovar la MAC Actual

**A MiniMIDI.ino:**
```c
// Línia ~105 (buscar per "macReceptor"):
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};
                        └─────────────────────────────────┘
                        MAC actual en format hexadecimal
```

**Convertir a format legible:**
```
{0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54}
   ↓    ↓    ↓    ↓    ↓    ↓
  3C:84:27:C8:61:54  ← Aquesta és la MAC!
```

### Comparar amb la MAC Real

**A Serial Monitor del Receptor:**
```
📍 MAC Receptor: 3C:84:27:C8:61:54
```

**Preguntes:**
- ¿Coincideixen?
  - ✅ SÍ → Tot bé!
  - ❌ NO → Cambiar a MiniMIDI.ino i reflashejar

---

## 🚨 Problemes Comuns

### "Cambio la MAC pero no funciona"

```
Checklist:
1. ¿He guardat el fitxer? (Ctrl+S)
2. ¿Ha compilat sense errors? (Sketch → Compile)
3. ¿Ha fet upload sense errors? (Sketch → Upload)
4. ¿He esperat 2-3 segons después del upload?
5. ¿He recarregat la PWA? (F5)
6. ¿He connectat el Receptor per USB?
```

### "MAC és correcta pero encara no funciona"

```
1. Obrir Serial Monitor del MiniMIDI
   → Veure "✅ ESP-NOW configurat"?
   
2. Obrir Serial Monitor del Receptor
   → Veure "TELEMETRY 1 ..." messages?
   
3. Si MiniMIDI veu ESP-NOW ✅ pero Receptor no rep:
   → MiniMIDI pot estar enviant a MAC equivocada
   → Comprovar que NODE_ID és 1, 2 o 3
```

### "He reflashejar els 3 pero només 1 funciona"

```
Problema probable: NODE_ID incorrecte

Comprovar:
MiniMIDI 1: #define NODE_ID 1
MiniMIDI 2: #define NODE_ID 2
MiniMIDI 3: #define NODE_ID 3

Cambiar la línea correspondiente + Upload
```

---

## 📊 Checklist Final

### Abans de Reflashejar

- [ ] He tret la MAC del Receptor (Serial Monitor)
- [ ] He convertit la MAC a format {0x.., ..}
- [ ] He cambiat la línia `uint8_t macReceptor[]`
- [ ] He verificat que NODE_ID és 1, 2 o 3
- [ ] He guardat el fitxer (Ctrl+S)
- [ ] He seleccionat el board ESP32-S3
- [ ] He seleccionat el port correcte

### Después del Upload

- [ ] MiniMIDI mostra "✅ ESP-NOW configurat"
- [ ] PWA mostra "READY" a Console
- [ ] PWA mostra "TELEMETRY 1 ..." a Console
- [ ] Diagnòstic Tab mostra 3 targetes de dispositius
- [ ] Botons envien "ACTIVITY" messages

---

## 💡 Tips

1. **Sempre verificar MAC** antes de desperdiciar temps
   → Serial Monitor → Copiar MAC → Cambiar a MiniMIDI.ino

2. **Una MAC per als 3 MiniMIDI**
   → Tots 3 envien A la mateixa MAC del Receptor
   → Es diferencien per NODE_ID (1, 2, 3)

3. **Si veus errors a Arduino IDE**
   → Buscar `macReceptor` a la línea mencionada
   → Comprovar que has cambiat TOTS els 6 bytes

4. **Si es queda "penjat" al upload**
   → Prémer botó BOOT del ESP32 mentre fa upload
   → O cambiar Upload Speed a 460800

---

## 📞 Ajuda Ràpida

| Problema | Solució |
|----------|---------|
| "No veuig READY" | Comprovar que Receptor está endollat |
| "READY pero no TELEMETRY" | MAC incorrecta! |
| "TELEMETRY pero no ACTIVITY" | Botons MiniMIDI no funcionen |
| "Arduino IDE error" | Comprovar {} i comas a la MAC |
| "Upload failed" | Prémer BOOT + intentar de nou |

---

**Versió**: 1.0.0
**Status**: 🔧 Configuration Guide
**Última actualització**: 24/12/2026
