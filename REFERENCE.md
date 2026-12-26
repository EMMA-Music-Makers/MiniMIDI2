# 🎵 MiniMIDI PWA - Referència Ràpida de Colors i Configuració

## 🎨 Dispositius i Colors

```
╔═══════════════════════════════════════════════════════════════════╗
║                     MAPA DE DISPOSITIUS                           ║
├─────────────────────────────────────────────────────────────────┤
║                                                                   ║
║   🔴 INSTRUMENT 1 - VERMELL (ID: 1)                             ║
║      • MAC Address: Configurada a MiniMIDIReceptor2.ino          ║
║      • Canal MIDI: 1                                            ║
║      • Botons: 4 (disposats en cercle)                          ║
║      • Sets: 4 (programa amb butó 10)                           ║
║      • Potenciòmetre: Butó 11                                   ║
║                                                                   ║
║   🔵 INSTRUMENT 2 - BLAU (ID: 2)                                ║
║      • MAC Address: Configurada a MiniMIDIReceptor2.ino          ║
║      • Canal MIDI: 2                                            ║
║      • Botons: 4 (disposats en cercle)                          ║
║      • Sets: 4 (programa amb butó 10)                           ║
║      • Potenciòmetre: Butó 11                                   ║
║                                                                   ║
║   🟢 INSTRUMENT 3 - VERD (ID: 3)                                ║
║      • MAC Address: Configurada a MiniMIDIReceptor2.ino          ║
║      • Canal MIDI: 3                                            ║
║      • Botons: 4 (disposats en cercle)                          ║
║      • Sets: 4 (programa amb butó 10)                           ║
║      • Potenciòmetre: Butó 11                                   ║
║                                                                   ║
║   🟡 RECEPTOR ESP32-S3 (ID: 0)                                  ║
║      • Puerto: USB Serial (/dev/ttyUSB0 o COM3)                ║
║      • Baud Rate: 115200                                        ║
║      • Firmware: MiniMIDIReceptor2.ino (versió PWA V2)         ║
║      • Funcio: Rebre ESP-NOW → Passar per Serial                ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## 🎹 Layout dels Botons

Cada MiniMIDI té aquesta distribució de botons:

```
                    TOP
                    
              1  (Rellotge)
           4         2
              3
              
            BOTTOM
            
Botó 10: Canviar Set (1-4)
Botó 11: Potenciòmetre (0-127)
```

---

## 📊 Mapa de Notes MIDI (Configurables)

### Range: **C3 (48) a C6 (84)** 
(37 notes disponibles)

```
Octava 3:  C3 D3 E3 F3 G3 A3 B3
           48 50 52 53 55 57 59

Octava 4:  C4 D4 E4 F4 G4 A4 B4
           60 62 64 65 67 69 71

Octava 5:  C5 D5 E5 F5 G5 A5 B5
           72 74 76 77 79 81 83

Octava 6:  C6
           84
```

### Configuració per Defecte (stJordi.json)

```
Instrument 1 (Vermell) - Escala de Do (C)
  Set 1: [60, 62, 64, 65]  → C4, D4, E4, F4
  Set 2: [67, 69, 71, 72]  → G4, A4, B4, C5
  Set 3: [74, 76, 77, 79]  → D5, E5, F5, G5
  Set 4: [81, 83, 84, 60]  → A5, B5, C6, C4

Instrument 2 (Blau) - Escala de Do (C)
  Set 1: [60, 62, 64, 65]  → C4, D4, E4, F4
  Set 2: [67, 69, 71, 72]  → G4, A4, B4, C5
  Set 3: [74, 76, 77, 79]  → D5, E5, F5, G5
  Set 4: [81, 83, 84, 60]  → A5, B5, C6, C4

Instrument 3 (Verd) - Escala de Do (C)
  Set 1: [60, 62, 64, 65]  → C4, D4, E4, F4
  Set 2: [67, 69, 71, 72]  → G4, A4, B4, C5
  Set 3: [74, 76, 77, 79]  → D5, E5, F5, G5
  Set 4: [81, 83, 84, 60]  → A5, B5, C6, C4
```

---

## 🔄 Fluxe de Comunicació

### Flux 1: Telemetria (Receptor → PWA) - Cada 1 segon

```
MiniMIDI 1  ──ESP-NOW──→  Receptor  ──Serial──→  PWA
MiniMIDI 2  ─┘             │          Telemetria:
MiniMIDI 3  ─┘             │          ID, Bateria, RSSI_inst, 
                           │          RSSI_rec, Set_actiu
                           │
                           └─→ Format: TELEMETRY 1 85 -42 -50 2
```

### Flux 2: Activitat (Receptor → PWA) - En temps real

```
MiniMIDI 1  ──ESP-NOW──→  Receptor  ──Serial──→  PWA
 Botó 1 Premut             │          Activitat:
                           │          ID, Element (1-4), Valor
                           │
                           └─→ Format: ACTIVITY 1 1 1
```

### Flux 3: Configuració (PWA → Receptor) - On demand

```
PWA  ──Serial──→  Receptor  ──?──→  MiniMIDI
Comanda C/M/F/Z/S   │
                    └─→ Guardada a RAM/FLASH
                       Pròxim restart: MiniMIDI rep config
```

---

## 🔌 Ports i Velocitats

| Dispositiu | Port | Baud Rate | Protocol |
|-----------|------|-----------|----------|
| MiniMIDI 1,2,3 | Wireless (2.4 GHz) | N/A | ESP-NOW |
| Receptor | USB Serial | 115200 | UART |
| PWA | Web Socket (Simulat) | N/A | Web Serial API |

---

## 🎯 Checklist de Verificació

### Abans de Usar

- [ ] Node.js instal·lat (`node --version`)
- [ ] PWA projecte clonat/descarregat
- [ ] Dependències instal·lades (`npm install`)
- [ ] MiniMIDIReceptor2.ino subida al ESP32-S3
- [ ] Receptor endollat per USB
- [ ] 3 MiniMIDI amb bateries

### Primer Arrencada

- [ ] `npm run dev` funciona
- [ ] Browser s'obrir a localhost:5173
- [ ] Connexió serial detectada
- [ ] `READY` apareix a la consola
- [ ] `TELEMETRY` messages apareixen
- [ ] 3 instruments mostrats a Diagnòstic
- [ ] Configuració es guarda (reload→dades estan)

### Testing Complet

- [ ] Canviar notes en Config Tab
- [ ] Veure que s'actualitzen a Diagnòstic
- [ ] Veure bateria en temps real
- [ ] Veure RSSI en temps real
- [ ] Veure latència actualitzant
- [ ] Baixar bateria < 20% (alerta roja?)
- [ ] Tancar i reobrir PWA (config persistent)

---

## 💾 Almacenage de Configuració

### IndexedDB Structure

```
Database: "MiniMIDI-PWA"
Store: "instruments"

Key: "instrument_1" (o 2, 3)
Value: {
  id: 1,
  notes: [
    [0, 60, 62, 64, 65],     // Set 1 (índex 0 no es fa servir)
    [0, 67, 69, 71, 72],     // Set 2
    [0, 74, 76, 77, 79],     // Set 3
    [0, 81, 83, 84, 60]      // Set 4
  ],
  lastModified: 1234567890
}
```

### Firmware Structure (SPIFFS/EEPROM)

```
Clau: i{id}s{set}b{btn}
Valor: MIDI note (48-84)

Exemple:
  i1s1b1 → 60 (Instrument 1, Set 1, Botó 1 = C4)
  i1s1b2 → 62 (Instrument 1, Set 1, Botó 2 = D4)
  ...
  i3s4b4 → 60 (Instrument 3, Set 4, Botó 4 = C4)
```

---

## 🎨 Esquema de Colors UI

```
Botó 1: 🔴 Roig     (RGB: 255, 50, 50)     #FF3232
Botó 2: 🔵 Blau     (RGB: 50, 150, 255)    #3296FF
Botó 3: 🟢 Verd     (RGB: 50, 200, 50)     #32C832
Botó 4: 🟡 Groc     (RGB: 255, 200, 50)    #FFC832

Fons Oscur:          (RGB: 20, 20, 30)     #141E1E
Text Principal:      (RGB: 255, 255, 255) #FFFFFF
Text Secundari:      (RGB: 150, 150, 150) #969696

Senyal Bona (> -70):  🟢 Verd
Senyal Mig (-70 a -85): 🟡 Groc
Senyal Dolenta (< -85): 🔴 Roig
```

---

## 📡 Protocol de Serial

### Missatges que Envia Receptor → PWA

```
READY
├─ Enviado una vegada al startup
└─ Indica que el receptor està llest

TELEMETRY <id> <bat> <rssi_inst> <rssi_rec> <set>
├─ Freqüència: Cada 1 segon
├─ Paràmetres:
│  ├─ id:         1-3 (instrumento)
│  ├─ bat:        0-100 (percentatge)
│  ├─ rssi_inst:  -100 a 0 (senyal MiniMIDI→Receptor)
│  ├─ rssi_rec:   -100 a 0 (senyal Receptor→ESP32)
│  └─ set:        1-4 (set actiu)
└─ Exemple: TELEMETRY 1 85 -42 -50 2

ACTIVITY <id> <element> <valor>
├─ Freqüència: Al prémer botó o mou potenciòmetre
├─ Paràmetres:
│  ├─ id:      1-3
│  ├─ element: 1-4 (botons) o 11 (potenciòmetre)
│  └─ valor:   0 o 1 (botons) o 0-127 (pot)
└─ Exemple: ACTIVITY 1 1 1 (Instrument 1, Botó 1, Premut)
```

### Comandos que PWA Envia → Receptor

```
C <id> <set> <n1> <n2> <n3> <n4>
├─ Configurar notes d'un set
├─ Guardada a FLASH
└─ Exemple: C 1 1 60 62 64 65

M <id> <estat>
├─ Mute/Unmute instrument
└─ Exemple: M 1 1 (mute) o M 1 0 (unmute)

F <id>
├─ Find: Flash LED del MiniMIDI
└─ Exemple: F 1 (flash MiniMIDI 1)

Z
├─ Sleep global (tots els dispositius)
└─ Sense paràmetres

S <id>
├─ Saludar/Echo (test de comunicació)
└─ Exemple: S 1
```

---

## 🚨 Accions de Error

| Error | Causa | Solució |
|-------|-------|---------|
| `navigator.serial is undefined` | Navegador no suporta Web Serial | Usar Chrome/Edge/Brave |
| `No port selected` | Receptor no detectat | Comprovar USB, recarregar pàgina |
| `No TELEMETRY messages` | Receptor no envia | Comprovar baud rate, firmware |
| `IndexedDB quota exceeded` | Massa dades guardades | Netejar IndexedDB (Dev Tools) |
| `Audio context not initialized` | PWA necessita interacció | Clicar en algun lloc de la PWA |

---

## 📱 URLs Útils

- **Dev Server**: `http://localhost:5173/`
- **Production**: `http://localhost:8000/` (si servir amb Python)
- **DevTools Serial**: `chrome://device-log/`
- **Chrome Flags**: `chrome://flags/#enable-experimental-web-platform-features`

---

## 🎓 Casos de Prova

### Test 1: Connexió Bàsica
```
1. Obrir PWA
2. Connectar Receptor
3. Veure "READY" a consola
4. Expected: ✅ 
```

### Test 2: Telemetria
```
1. Connexió établerta
2. Esperar 2-3 segons
3. Veure TELEMETRY 1, 2, 3 a consola
4. Expected: ✅ Tres línies de telemetria
```

### Test 3: Activitat
```
1. Telemetria rebent-se
2. Prémer botó del MiniMIDI
3. Veure ACTIVITY <id> <btn> <val> a consola
4. Expected: ✅ Un missatge per cada préssió
```

### Test 4: Persistència
```
1. Configurar nota del Botó 1 → 72 (C5)
2. Recarregar pàgina (F5)
3. Veure que la nota és 72
4. Expected: ✅ Configuració es manté
```

---

**Versió**: 1.0.0
**Última Actualització**: 24/12/2026
**Status**: 🟢 Reference Complete
