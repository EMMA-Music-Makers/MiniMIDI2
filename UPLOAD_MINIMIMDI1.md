# 🚀 UPLOAD MiniMIDI 1 - Guia Passo a Passo

## ✅ Que s'Ha Cambiat?

```
MiniMIDI.ino - Línia 7:

ANTES:  #define NODE_ID 6
AHORA:  #define NODE_ID 1  ✅

MAC Receptor: Ja és correcta
{0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54}  ✅
```

---

## 🔧 Paso 1: Preparar Arduino IDE

```
1. Obrir Arduino IDE
2. File → Open → D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino
3. Verificar que NODE_ID = 1 (línia 7)
4. Verificar MAC = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54}
```

---

## 🔌 Paso 2: Connectar el Dispositiu

```
MiniMIDI 1 (Vermell)
   ↓
   USB Cable
   ↓
Ordinador

Esperar que Arduino IDE detecti el port
```

---

## ⚙️ Paso 3: Configurar Arduino IDE

```
Tools → Board → "ESP32-S3 Dev Module"
Tools → Port → COM3 (o el teu port)
Tools → Upload Speed → 921600
Tools → Partition Scheme → "Huge APP (3MB No OTA)"
```

---

## 📤 Paso 4: Compilar i Upload

```
Sketch → Upload
```

**Que veuràs:**
```
Connecting........____
Erasing flash (this may take a while)...
Writing at 0x00000000... (10%)
Writing at 0x00010000... (20%)
...
Leaving...
Hard resetting via RTS pin...

Done uploading.  ✅
```

**Temps:** ~30-60 segundos

---

## ✅ Paso 5: Verificar que Funciona

### Obrir Serial Monitor

```
Arduino IDE → Tools → Serial Monitor
Speed: 115200 baud
```

**Expected output (1-2 seg):**
```
✅ ESP-NOW configurat i llest.
```

**Si veus:**
```
❌ ESP-NOW init failed
```
→ Intentar de nou (premeu BOOT + Upload)

---

## 📋 Checklist

- [ ] NODE_ID = 1 (línia 7)
- [ ] MAC = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54} (línia ~105)
- [ ] MiniMIDI conectat per USB
- [ ] Port detectat a Arduino IDE
- [ ] Board = ESP32-S3 Dev Module
- [ ] Upload Speed = 921600
- [ ] Upload completat sense errors
- [ ] Serial Monitor mostra "✅ ESP-NOW configurat"

---

## 🎯 Próxim Pas

Después que vejas "✅ ESP-NOW configurat":

1. Obrir PWA Console (F12)
2. Connectar Receptor per USB
3. Veure "READY"
4. Esperar 1-2 seg
5. Veure "TELEMETRY 1 ... " a Console
6. Ir a Diagnòstic Tab
7. Veure Instrument 1 (Vermell) amb telemetria! ✅

---

## 🆘 Si Té Problemes

### Upload Fails

```
Sol: Prémer BOOT al MiniMIDI mentre es fa upload
     (Manteniu BOOT premut fins que vegueu "Connecting...")
```

### "ESP-NOW init failed"

```
Sol: MAC Address incorrecta o node_id problemàtic
     • Verificar MAC a MiniMIDI.ino línia ~105
     • Verificar NODE_ID = 1
     • Reintentar Upload
```

### No veuig "✅ ESP-NOW configurat"

```
Sol: Serial Monitor no conectat correctament
     1. Tools → Port → Triar el port del MiniMIDI
     2. Recarregar Serial Monitor
```

---

**Status**: 🚀 Ready to Upload!
**MiniMIDI**: 1 (Vermell - Instrument 1)
**NODE_ID**: 1 ✅
**MAC**: 0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54 ✅

Vés al Arduino IDE i prem Upload!
