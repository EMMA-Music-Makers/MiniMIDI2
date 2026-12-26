# 🔍 Diagnòstic: Per Què No Veus Telemetria?

## 📋 Resum Ràpid

La telemetria funciona en dos sentits:

```
MiniMIDI Device (ID 1,2,3)
  ↓ ESP-NOW ALIVE packet (cada ~1s)
Receptor ESP32-S3
  ↓ Parseja + envia per Serial
PWA (Diagnòstic Tab)
  ↓ Mostra telemetria
```

Si **no veus res** a la pestanya Diagnòstic, pot ser:
- ❌ MiniMIDI NO es connecta al Receptor
- ❌ MiniMIDI envia dades però amb MAC address incorrecta
- ❌ Receptor NO rep les dades
- ❌ Receptor NO envia per Serial

---

## 🔧 Que Envien els MiniMIDI?

### 1️⃣ **ALIVE Packet** (Telemetria - CADA 1 SEGON)

Estructura enviada pel MiniMIDI:
```c
struct pkt_alive {
    uint8_t type = ALIVE;        // 0
    uint8_t id;                  // 1-3 (ID del dispositiu)
    uint8_t bat;                 // 0-100 (Bateria %)
    int8_t rssi_instrument;      // RSSI del MiniMIDI vent el Receptor
    int8_t rssi_receptor;        // RSSI del Receptor vent el MiniMIDI  
    uint32_t t_echo;             // Timestamp per latència
    uint8_t setActual;           // 1-4 (Set actiu)
};
```

**On es envia en MiniMIDI.ino:**
- S'envia cada vegada que el receptor envia un paquet ALIVE
- El receptor el sol interrogar cada 500ms
- Mida: 9 bytes

### 2️⃣ **ACTION Packet** (Botons i Pots - ON DEMAND)

```c
struct pkt_accio {
    uint8_t type = ACCIO;        // 1
    uint8_t id;                  // 1-3
    uint8_t element;             // 1-4 (botons) o 11 (CC)
    uint8_t valor;               // 0/1 (botons) o 0-127 (pot)
};
```

**Elements:**
- 1-4: Els 4 botons (valor 0/1)
- 10: Canvi de set (valor 1-4)
- 11: Potenciòmetre / CC (valor 0-127)

---

## ⚠️ PROBLEMA PROBABLE: MAC Address

### El Problemà Clau

A `MiniMIDI.ino` línia ~105:

```c
// Receptor principal: L'adreça MAC del teu Receptor S3 DEV: 24:58:7C:CE:43:78
//uint8_t macReceptor[] = {0x24, 0x58, 0x7C, 0xCE, 0x43, 0x78};
// Receptor secundari (backup): L'adreça MAC del teu Receptor S3 DEV : 3C:84:27:C8:61:54
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};
```

**❓ Preguntes:**
1. ¿Qual és la MAC address real del teu Receptor actual?
2. ¿Coincideix amb `0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54`?

---

## ✅ Checklist de Verificació

### Pas 1: Verificar MAC Address del Receptor

```
MiniMIDIReceptor2.ino → setup() → S'imprimeix a Serial:
"📍 MAC Receptor: XX:XX:XX:XX:XX:XX"
```

**Que fer:**
1. Obrir Serial Monitor (115200 baud)
2. Veure la MAC address que surt
3. Comparar amb la línia de MiniMIDI.ino

**Si NO coincideixen:**
```
❌ ACCIÓ NECESSÀRIA:
   Obrir MiniMIDI.ino
   Cambiar la línia:
   uint8_t macReceptor[] = {0x.., 0x.., ...};
   per la MAC real del Receptor
```

### Pas 2: Verificar que el Receptor Envia READY

A la PWA, obrir DevTools (F12 → Console):

```
Expected output:
READY
```

**Si NO veus READY:**
- ❌ Receptor NO conectat
- ❌ Receptor NO té MiniMIDIReceptor2.ino
- ❌ Port serial incorrecte

**Si veus READY:**
✅ Receptor connectat correctament

### Pas 3: Verificar que MiniMIDI Envia Dades

Serial Monitor del MiniMIDI (115200 baud):

```
Expected después de setup():
✅ ESP-NOW configurat i llest.
(Cada vegada que actua: activitat)
```

**Si NO veus "ESP-NOW configurat":**
- ❌ MiniMIDI NO té ESP-NOW correctament configurat
- ❌ MAC address del Receptor és INCORRECTA (problema més probable!)

### Pas 4: Comprovar Que Receptor Rep Dades

A la PWA Console, después de 2-3 segundos:

```
Expected:
TELEMETRY 1 85 -42 -50 2
TELEMETRY 2 70 -55 -60 1
TELEMETRY 3 95 -48 -52 3
```

**Si NO veus TELEMETRY:**
1. Comprovar MAC address (Pas 1)
2. Comprovar que els MiniMIDI estan encesos
3. Comprovar que els MiniMIDI estan a prop del Receptor

---

## 🔧 Solució Paso a Paso

### OPCIÓ 1: MAC Incorrecta (90% dels casos)

**Paso 1:** Obrir Serial Monitor del Receptor (115200)

```
Veure la línia:
"📍 MAC Receptor: 3C:84:27:C8:61:54"  (o la teva MAC)
```

**Paso 2:** Ir a `MiniMIDI.ino` i cambiar:

```c
// ACTUAL (si és diferent):
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};

// CAMBIAR A (exemple amb altre MAC):
// Si la MAC del Receptor és: AA:BB:CC:DD:EE:FF
uint8_t macReceptor[] = {0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF};
```

**Paso 3:** Pujar el firmware als 3 MiniMIDI (ID 1, 2, 3)

```
MiniMIDI.ino línea 7:
#define NODE_ID 1   // Para el primer
#define NODE_ID 2   // Para el segundo
#define NODE_ID 3   // Para el tercero
```

**Paso 4:** Reiniciar tots els dispositius

---

### OPCIÓ 2: Verificar Hardware

**Checklist:**
- [ ] Receptor endollat per USB?
- [ ] Receptor LED encès?
- [ ] MiniMIDI 1 LED encès?
- [ ] MiniMIDI 2 LED encès?
- [ ] MiniMIDI 3 LED encès?
- [ ] MiniMIDI 1 bateria > 20%?
- [ ] MiniMIDI 2 bateria > 20%?
- [ ] MiniMIDI 3 bateria > 20%?

**Si algún LED NO és verda:**
❌ Dispositiu NO encès o firmware NO correctament carregat

---

## 📡 Com Funciona ESP-NOW

```
MiniMIDI            Receptor
(STA mode)          (STA mode)
   |
   ├─ Registra Receiver Callback
   ├─ Afegeix Receptor com a Peer
   │  (MAC de Receptor)
   │
   └─ Envia paquet ACCIO
       └─ esp_now_send(macReceptor, data, len)
           ↓
       Receptor rep onDataRecv()
           ↓
       Receptor envia Serial a PWA

```

**El problema més comú:** MAC Receptor incorrecta al MiniMIDI

---

## 🔍 Debugging Steps

### 1. Verificar que MiniMIDI envia

```cpp
// Afegir a MiniMIDI.ino dins enviarAccio():
Serial.printf("ENVIANT ACCIO: element=%d, valor=%d\n", element, valor);
```

### 2. Verificar que Receptor rep

```cpp
// A MiniMIDIReceptor2.ino dins onDataRecv():
Serial.printf("REBUT PAQUET: id=%d, type=%d\n", id, type);
```

### 3. Veure Serial Output

```
Terminal 1 (MiniMIDI):
$ screen /dev/ttyUSB0 115200

Terminal 2 (Receptor):
$ screen /dev/ttyUSB1 115200

Terminal 3 (PWA Console):
F12 → Console → Veure TELEMETRY messages
```

---

## 📊 Expected Serial Output Timeline

### MiniMIDI (115200 baud)

```
✅ ESP-NOW configurat i llest.
[Espera polling del Receptor]
[Cada vegada que prems botó o mous pot]
  ENVIANT ACCIO: element=1, valor=1
  ENVIANT ACCIO: element=1, valor=0
```

### Receptor (115200 baud)

```
--- RECEPTOR MIDI PWA V2 INICIAT ---
📍 MAC Receptor: 3C:84:27:C8:61:54
[Polling cada 500ms]
[Rebent ALIVE packets]
TELEMETRY 1 85 -42 -50 2
ACTIVITY 1 1 1
[Envia per Serial]
```

### PWA Console (F12)

```
READY
TELEMETRY 1 85 -42 -50 2
ACTIVITY 1 1 1
TELEMETRY 2 70 -55 -60 1
ACTIVITY 2 2 1
TELEMETRY 3 95 -48 -52 3
```

---

## ✅ Com Verificar Que Funciona

### Test 1: Conexió Serial

```
1. Obrir PWA
2. F12 → Console
3. Veure "READY" après 1-2 segundos
   ✅ Significa Receptor connectat
```

### Test 2: Telemetria

```
1. Obrir PWA → Diagnòstic Tab
2. Veure 3 targetes (una per instrument)
3. Veure bateria, RSSI, latència actualitzant
   ✅ Significa telemetria funcionant
```

### Test 3: Activitat

```
1. Telemetria funciona
2. Prémer botó del MiniMIDI 1
3. Veure a Console: "ACTIVITY 1 ..."
   ✅ Significa botons funcionant
```

### Test 4: Configuració

```
1. Ir a Config Tab
2. Cambiar nota del Botó 1 a C5
3. Recarregar pàgina (F5)
4. Nota és C5 (no ha canviat a default)
   ✅ Significa IndexedDB funcionant
```

---

## 🚨 Troubleshooting: "HELP! No funciona res!"

### Scenario 1: "No veuig READY"

```
❌ Problema: Receptor no conectat
   
Solucions:
1. ¿Receptor endollat per USB?
   → Comprovar cable
2. ¿Puerto correcte seleccionat?
   → Recarregar (F5)
   → Obrir Serial Monitor del OS per veure ports
3. ¿Firmware és MiniMIDIReceptor2.ino?
   → Verificar Serial Monitor del Receptor
```

### Scenario 2: "Veuig READY pero no TELEMETRY"

```
❌ Problema: MiniMIDI no envia a Receptor

Solucions:
1. MAC address incorrecta (90% casos!)
   → Comprovar MAC del Receptor
   → Cambiar a MiniMIDI.ino
   → Reflashejar tots els MiniMIDI
2. MiniMIDI apagat?
   → Comprovar LED
   → Comprovar bateria
3. MiniMIDI massa lluny del Receptor?
   → Apropar el dispositiu
```

### Scenario 3: "Veuig TELEMETRY pero no ACTIVITY"

```
✅ Bona noticia: Telemetria funciona!
   
❌ Problema: Botons no s'envien

Solucions:
1. Botons de MiniMIDI no funcionen?
   → Prémer botó del MiniMIDI
   → Veure a Serial Monitor del MiniMIDI
2. Potenciòmetres no funcionen?
   → Girar potenciòmetre
   → Veure a Serial Monitor del MiniMIDI
```

---

## 📝 Cambiar MAC Address: GUIA COMPLETA

### Paso 1: Trobar MAC del Receptor

```
Serial Monitor Receptor (115200):
Buscar línea: "📍 MAC Receptor: XX:XX:XX:XX:XX:XX"
Copiar: 3C:84:27:C8:61:54 (exemple)
```

### Paso 2: Convertir a Format Hexadecimal

```
MAC: 3C:84:27:C8:61:54
     ↓
     {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54}
```

### Paso 3: Cambiar a MiniMIDI.ino

```c
// ANTES:
uint8_t macReceptor[] = {0x3C, 0x84, 0x27, 0xC8, 0x61, 0x54};

// DESPUES (si la MAC nova és AA:BB:CC:DD:EE:FF):
uint8_t macReceptor[] = {0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF};
```

### Paso 4: Reflashejar MiniMIDI

```
Arduino IDE:
1. Obrir MiniMIDI.ino
2. Tools → Board → ESP32-S3
3. Tools → Port → (Seleccionar port)
4. Sketch → Upload
5. Esperar a "Done uploading"
```

### Paso 5: Repetir per als 3 MiniMIDI

```
MiniMIDI 1:
  #define NODE_ID 1
  → Upload
  
MiniMIDI 2:
  #define NODE_ID 2
  → Upload
  
MiniMIDI 3:
  #define NODE_ID 3
  → Upload
```

---

## 📞 Resumen Ràpid

| Problema | Causa | Solució |
|----------|-------|---------|
| No READY | Receptor no conectat | Comprovar USB + Serial Monitor |
| No TELEMETRY | MAC incorrecta | Cambiar a MiniMIDI.ino + reflashejar |
| No ACTIVITY | Botons no funcionen | Comprovar botons del MiniMIDI |
| Latència alta | ESP-NOW congestionat | Aproximar dispositius |
| Bateria baixa | MiniMIDI almost discharged | Recarregar bateria |

---

**Versió**: 1.0.0
**Status**: 🔧 Troubleshooting Guide
**Última actualització**: 24/12/2026
