# ✅ VERIFICAR QUE TOTS ELS COMPONENTS ESTAN CONFIGURATS

## 🔍 Checklist Pre-Upload

### 1. MiniMIDI.ino - NODE_ID
```
Fitxer: D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino
Línia 7:
#define NODE_ID 1  ✅ CORRECTE

Status: ✅ VERIFICAT
```

### 2. MiniMIDI.ino - MAC Receptor
```
Fitxer: D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino
Línia ~105:
uint8_t receptorMAC[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};

Status: ✅ CORRECTE (MAC del Receptor ESP32-S3)
```

### 3. MiniMIDIReceptor2.ino - Inicialització
```
Fitxer: D:\Personal\Arduino\MiniMIDI\MiniMIDIReceptor2\MiniMIDIReceptor2.ino

Expected:
- Suporta 3 devices (NODE_ID 1, 2, 3) ✅
- Output serial format: "TELEMETRY <id> <bat> <rssi_inst> <rssi_rec> <set>" ✅
- Polling interval: 500ms ✅

Status: ✅ JA INSTAL·LAT AL RECEPTOR
```

### 4. PWA - Serial Parser
```
Fitxer: minimidi-pwa/src/services/serial.ts

Expected:
- Parser detecta "TELEMETRY" messages ✅
- Parser detecta "ACTIVITY" messages ✅
- Actualiza IndexedDB ✅

Status: ✅ CORRECTE
```

### 5. PWA - Diagnostic Tab
```
Fitxer: minimidi-pwa/src/components/DiagnosticTab.tsx

Expected:
- Mostra 3 instrument cards (Instrument 1, 2, 3) ✅
- Mostra telemetria en temps real ✅
- Mostra colors (Vermell, Blau, Verd) ✅

Status: ✅ CORRECTE
```

---

## 🎯 Configuració per cada MiniMIDI

### MiniMIDI 1 (VERMELL)
```
NODE_ID: 1
PORT: COM3 (o el que estigui connectat)
BOARD: ESP32-S3 Dev Module
UPLOAD_SPEED: 921600

Status: ✅ LLEST PER UPLOAD
```

### MiniMIDI 2 (BLAU) - Próxim
```
NODE_ID: 2 (cambiar a MiniMIDI.ino)
PORT: COM? (quan està connectat)
BOARD: ESP32-S3 Dev Module
UPLOAD_SPEED: 921600

Status: 🔄 EN CUA
```

### MiniMIDI 3 (VERD) - Próxim
```
NODE_ID: 3 (cambiar a MiniMIDI.ino)
PORT: COM? (quan està connectat)
BOARD: ESP32-S3 Dev Module
UPLOAD_SPEED: 921600

Status: 🔄 EN CUA
```

---

## 📊 Telemetria Esperada

### Format TELEMETRY
```
TELEMETRY <id> <bat> <rssi_inst> <rssi_rec> <set>

Exemple:
TELEMETRY 1 85 -42 -50 1

Significat:
  id=1          → MiniMIDI 1
  bat=85        → Bateria al 85%
  rssi_inst=42  → Signal strength instrument
  rssi_rec=50   → Signal strength receptor
  set=1         → Instrument actual 1
```

### Format ACTIVITY
```
ACTIVITY <id> <element> <valor>

Exemple BOTÓ:
ACTIVITY 1 1 1   (Boton 1 premut)
ACTIVITY 1 1 0   (Boton 1 soltat)

Exemple POT:
ACTIVITY 1 11 64 (Potenciómetre 1, valor 64)
ACTIVITY 1 12 100 (Potenciómetre 2, valor 100)
```

---

## 🔧 Ports Esperats

| Dispositiu | Port Típic | Verificar |
|-----------|-----------|----------|
| Receptor ESP32 | COM3 | Device Manager |
| MiniMIDI 1 | COM? | Canvia quan connects |
| MiniMIDI 2 | COM? | Canvia quan connects |
| MiniMIDI 3 | COM? | Canvia quan connects |

**Com verificar:**
```
1. Obrir Device Manager (Windows)
2. Expandir "Ports (COM & LPT)"
3. Veure "USB Serial Device (COMx)"
4. Veure port del Receptor
```

---

## 🚀 Próximes Accions (Ordre)

### Fase 1: MiniMIDI 1
- [ ] 1. Obrir Arduino IDE
- [ ] 2. Obrir MiniMIDI.ino (NODE_ID=1)
- [ ] 3. Seleccionar Board: ESP32-S3 Dev Module
- [ ] 4. Seleccionar Port: COM3
- [ ] 5. Upload (Sketch → Upload)
- [ ] 6. Verificar Serial Monitor: ✅ ESP-NOW configurat i llest.
- [ ] 7. Verificar PWA Console: TELEMETRY 1 ...
- [ ] 8. Verificar Diagnostic Tab: Instrument 1 visible

### Fase 2: MiniMIDI 2
- [ ] 1. Cambiar NODE_ID 1 → 2 a MiniMIDI.ino
- [ ] 2. Desconectar MiniMIDI 1
- [ ] 3. Conectar MiniMIDI 2 (Blau)
- [ ] 4. Upload
- [ ] 5. Verificar TELEMETRY 2

### Fase 3: MiniMIDI 3
- [ ] 1. Cambiar NODE_ID 2 → 3 a MiniMIDI.ino
- [ ] 2. Desconectar MiniMIDI 2
- [ ] 3. Conectar MiniMIDI 3 (Verd)
- [ ] 4. Upload
- [ ] 5. Verificar TELEMETRY 3

### Fase 4: Teste Complet
- [ ] 1. Conectar tots 3 MiniMIDI al Receptor
- [ ] 2. Obrir PWA Diagnostic Tab
- [ ] 3. Veure 3 instruments amb telemetria
- [ ] 4. Prémer botons/pots en cada instrument
- [ ] 5. Veure ACTIVITY messages en PWA Console

---

## 📱 Hardware Esperado

```
┌─────────────────────────────────────────┐
│          SISTEMA MiniMIDI PWA            │
├─────────────────────────────────────────┤
│                                         │
│  🔴 MiniMIDI 1    ───────┐             │
│  (Vermell)              │ ESP-NOW    │
│                        │             │
│  🔵 MiniMIDI 2    ───────┼──→ 📡 Receptor ─→ 🖥️ PC
│  (Blau)                │  ESP32-S3    │   PWA
│                        │             │
│  🟢 MiniMIDI 3    ───────┘             │
│  (Verd)                              │
│                                      │
│  Polling: 500ms                      │
│  Serial Output: 115200 baud          │
└─────────────────────────────────────────┘
```

---

## ✨ Status Final Pre-Upload

```
✅ MiniMIDI.ino - NODE_ID correcte
✅ MAC Receptor - Correcta
✅ MiniMIDIReceptor2.ino - Instal·lat
✅ PWA - Configurada
✅ Hardware - Connectat
✅ Documentació - Completa

🚀 READY FOR UPLOAD!
```

---

## 💬 Suport

Si tens dubtes:
1. Veu TELEMETRY_DEBUG.md (troubleshooting complet)
2. Veu MAC_ADDRESS_GUIDE.md (si cal canviar MAC)
3. Obrir DevTools (F12) a PWA
4. Revisar Serial Monitor output

**Status**: ✅ Tot llest!
