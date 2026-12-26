# 🚀 UPLOAD AUTOMÀTIC DE MiniMIDI 1

## ¿Que Pasa?

He creat dos scripts per facilitar l'upload:

### Script 1: **upload_minimimdi1.bat** (Windows Batch)
```
Ubicació: D:\Personal\Arduino\MiniMIDI\minimidi-pwa\upload_minimimdi1.bat

Que fa:
1. Busca Arduino CLI
2. Si trobo, fa l'upload automàticament
3. Si no trobo, mostra instruccions manuals
```

### Script 2: **upload_minimimdi1.ps1** (PowerShell)
```
Ubicació: D:\Personal\Arduino\MiniMIDI\minimidi-pwa\upload_minimimdi1.ps1

Que fa:
1. Same com Script 1 pero en PowerShell
```

---

## 🔧 Opció 1: Executar Script (si tens Arduino CLI)

### Windows CMD:
```bash
cd D:\Personal\Arduino\MiniMIDI\minimidi-pwa
upload_minimimdi1.bat
```

### Windows PowerShell:
```powershell
cd D:\Personal\Arduino\MiniMIDI\minimidi-pwa
.\upload_minimimdi1.ps1
```

---

## 🖱️ Opció 2: Arduino IDE Manual (Recomanat)

**Siempre funciona, sense dependències**

### Paso 1: Obrir Arduino IDE
```
Buscar "Arduino IDE" en Windows Start Menu
Clicar para abrir
```

### Paso 2: Obrir el archivo
```
Arduino IDE → File → Open
Navegar a: D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino
Clicar Open
```

**Verificar:**
```
Línia 7 debe mostrar:
#define NODE_ID 1  ✅ (ja cambiat)
```

### Paso 3: Configurar board
```
Arduino IDE → Tools → Board → "ESP32-S3 Dev Module"
```

### Paso 4: Seleccionar puerto
```
Arduino IDE → Tools → Port → COM3
(o el puerto donde esté conectado el MiniMIDI)
```

### Paso 5: Configurar velocidad
```
Arduino IDE → Tools → Upload Speed → 921600
```

### Paso 6: Upload
```
Arduino IDE → Sketch → Upload

Esperar ~30-60 segundos...

Expected:
✅ Compile OK
✅ Upload OK (100%)
✅ Done uploading.
```

---

## ✅ Verificar que Funciona

### Test 1: Serial Monitor
```
Arduino IDE → Tools → Serial Monitor (115200)

Expected (1-2 seg):
✅ ESP-NOW configurat i llest.
```

### Test 2: PWA Console
```
http://localhost:5173/
F12 → Console

Expected (después de 1-2 seg):
READY
TELEMETRY 1 85 -42 -50 1
```

### Test 3: Diagnòstic Tab
```
PWA → Diagnòstic Tab

Expected:
📊 Instrument 1 (VERMELL)
   Bateria: XX%
   RSSI: -XX dBm
   Latència: XXms
```

---

## 🆘 Si Falla l'Upload

### Error: "Port not found"
```
Sol: 
1. Verificar que el MiniMIDI és connectat per USB
2. Cambiar port a Arduino IDE (Tools → Port)
3. Intentar de nou
```

### Error: "Upload timeout"
```
Sol:
1. Prémer botó BOOT al MiniMIDI
2. Mantenir BOOT premut mentre es fa upload
3. Soltar después que vejas "Connecting..."
```

### Error: "Invalid board selected"
```
Sol:
1. Tools → Board → Buscar "ESP32-S3"
2. Seleccionar "ESP32-S3 Dev Module"
3. Intentar de nou
```

---

## 📋 Checklist

Después d'upload:

- [ ] Serial Monitor mostra "✅ ESP-NOW configurat"
- [ ] PWA Console mostra "READY"
- [ ] PWA Console mostra "TELEMETRY 1 ..."
- [ ] Diagnòstic Tab mostra Instrument 1 amb telemetria
- [ ] Botons del MiniMIDI envien "ACTIVITY 1 ..."

---

## 🎯 Próxim Pas

Después que vejas "✅ ESP-NOW configurat":

1. Obrir PWA a http://localhost:5173/
2. Connectar Receptor per USB
3. Obrir DevTools (F12)
4. Veure Console:
   ```
   READY
   TELEMETRY 1 ... 
   ```
5. Ir a Diagnòstic Tab
6. Veure Instrument 1 (VERMELL) amb telemetria

---

**Status**: 🚀 Ready for Upload!
**Archivo actualizado**: MiniMIDI.ino (NODE_ID = 1)
**MAC verificada**: 0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54 ✅

Vés al Arduino IDE i prem Sketch → Upload!
