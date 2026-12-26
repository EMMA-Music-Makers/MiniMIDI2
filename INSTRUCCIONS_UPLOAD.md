# 📱 UPLOAD MiniMIDI 1 - INSTRUCCIONS RÁPIDES

## Status Actual
✅ **MiniMIDI.ino actualizado**
- NODE_ID = 1 ✅
- MAC Receptor correcta ✅
- Ready para upload

---

## 🎯 Opció 1: Arduino IDE GUI (RECOMANAT - Sempre Funciona)

### 1️⃣ Obrir Arduino IDE
Busca **Arduino IDE** al menú Windows Start

### 2️⃣ Cargar l'arxiu
```
File → Open
D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino
```

### 3️⃣ Verificar NODE_ID (Línia 7)
```cpp
#define NODE_ID 1   ✅ Correcte!
```

### 4️⃣ Configurar Board
```
Tools → Board → "ESP32-S3 Dev Module"
```

### 5️⃣ Seleccionar Port
```
Tools → Port → COM3
(O el port on estigui el MiniMIDI)
```

### 6️⃣ Upload Speed
```
Tools → Upload Speed → 921600
```

### 7️⃣ Upload!
```
Sketch → Upload
(Espera 30-60 segons)
```

**Esperat:**
```
Compiling sketch...
Uploading sketch...
✅ Upload complete.
```

---

## 🖥️ Opció 2: Script PowerShell (Automatització)

### A) Executar script:
```powershell
cd D:\Personal\Arduino\MiniMIDI\minimidi-pwa
.\upload_minimimdi1.ps1
```

### B) Si falla, farà fallback a Arduino IDE manual

---

## ✅ VERIFICAR QUE FUNCIONA

### A) Serial Monitor (Arduino IDE)
```
Tools → Serial Monitor (115200)

Esperat (1-2 seg):
✅ ESP-NOW configurat i llest.
```

### B) PWA Console (Diagnostic)
```
http://localhost:5173/
F12 → Console

Esperat:
READY
TELEMETRY 1 85 -42 -50 1
```

### C) Diagnòstic Tab (PWA)
```
PWA → Diagnòstic Tab

Esperat:
📊 Instrument 1 (VERMELL)
   Bateria: XX%
   RSSI: -XX dBm
   Temps resposta: XXms
```

---

## 🆘 Si FALLA l'Upload

### "Port not found" ❌
```
✓ Verificar que MiniMIDI és connectat per USB
✓ Verificar port a Device Manager
✓ Canviar port a Arduino IDE (Tools → Port)
✓ Intentar de nou
```

### "Upload timeout" ❌
```
✓ Prémer botó BOOT al MiniMIDI
✓ Mantenir BOOT premut mentre comença upload
✓ Soltar quan vejas "Connecting..."
✓ Esperar upload complet
```

### "Invalid board selected" ❌
```
✓ Tools → Board → Buscar "ESP32-S3"
✓ Seleccionar "ESP32-S3 Dev Module"
✓ Intentar de nou
```

---

## 📋 Checklist Post-Upload

- [ ] Serial Monitor mostra: ✅ ESP-NOW configurat i llest.
- [ ] PWA Console mostra: READY
- [ ] PWA Console mostra: TELEMETRY 1 ...
- [ ] Diagnòstic Tab mostra: Instrument 1 (VERMELL)
- [ ] Prémer botons al MiniMIDI → PWA mostra ACTIVITY messages

---

## 🚀 Próxim Pas: MiniMIDI 2 i 3

Quan funcioni MiniMIDI 1:

```
1. Cambiar NODE_ID 1 → 2 a MiniMIDI.ino
2. Desconectar MiniMIDI 1
3. Conectar MiniMIDI 2 (BLAU)
4. Repetir upload
5. Verificar TELEMETRY 2 a PWA
6. Repetir per MiniMIDI 3 (VERD)
```

---

## 💡 Fitxers Creats

| Arxiu | Ubicació | Descripció |
|-------|----------|-----------|
| `upload_minimimdi1.ps1` | `minimidi-pwa/` | Script PowerShell automàtic |
| `upload_minimimdi1.bat` | `minimidi-pwa/` | Script Batch automàtic |
| `UPLOAD_INSTRUCTIONS.md` | `minimidi-pwa/` | Instruccions detallades (English) |
| `INSTRUCCIONS_UPLOAD.md` | `minimidi-pwa/` | Aquesta guia (Català) |

---

## 🎵 Status Final

```
MiniMIDI 1: 🟢 Ready for Upload
NODE_ID: 1 ✅
MAC Address: 0x3C:84:27:C8:61:54 ✅
Firmware: Actualizado ✅
```

**Vés a Arduino IDE i prem Sketch → Upload!** 🚀
