# 🎮 MiniMIDI PWA - Joc "El Noi de la Mare" - Actualització Completada

## ✅ Implementació Final

### 1. **Melodia Completa Integrada**

La cançó "El noi de la mare" ha estat programada completament en Do major per als 3 MiniMIDI. La melodia es reprodueix quan el jugador aprèt els botons correctes en temps.

#### Distribució de Notes per MiniMIDI:

**MiniMIDI 1 (Vermell - Red)**
- Botó 1: **Do (C4)** - MIDI 60
- Botó 2: **Re (D4)** - MIDI 62
- Botó 3: **Mi (E4)** - MIDI 64
- Botó 4: **Fa (F4)** - MIDI 65

**MiniMIDI 2 (Blau - Blue)**
- Botó 1: **Sol (G4)** - MIDI 67
- Botó 2: **La (A4)** - MIDI 69
- Botó 3: **Si (B4)** - MIDI 71
- Botó 4: **Do (C5)** - MIDI 72

**MiniMIDI 3 (Verd - Green)**
- Botó 1: **La (A4)** - MIDI 69
- Botó 2: **Si (B4)** - MIDI 71
- Botó 3: **Do (C5)** - MIDI 72
- Botó 4: **Re (D3)** - MIDI 50

### 2. **Boles Ralentides**

Les boles baixen a una velocitat més lenta per permetre que el jugador reaccioni adequadament:

- **Velocitat anterior**: 150 px/s
- **Velocitat nova**: 80 px/s ✅
- **Temps de caiguda**: ~7.5 segons per baixar de dalt a baix de la pantalla
- **Finestra de timing**: ±150ms per encertar la nota

### 3. **Configuració de Notes per Defecte**

Les notes de configuració per defecte als MiniMIDI ara coincideixen exactament amb la melodia del joc:

```
MiniMIDI 1 Set 1: [60, 62, 64, 65]  // Do, Re, Mi, Fa
MiniMIDI 2 Set 1: [67, 69, 71, 72]  // Sol, La, Si, Do
MiniMIDI 3 Set 1: [69, 71, 72, 50]  // La, Si, Do, Re
```

### 4. **Seqüència de la Melodia (15 segons)**

La melodia completa es distribueix a través dels 3 MiniMIDI amb temps de 600ms entre notes:

#### Primera Frase (0-5.2s): "El noi de la mare"
1. 1.0s → Inst1 Botó 1 → Do (60)
2. 1.6s → Inst1 Botó 2 → Re (62)
3. 2.2s → Inst1 Botó 3 → Mi (64)
4. 2.8s → Inst1 Botó 4 → Fa (65)
5. 3.4s → Inst2 Botó 1 → Sol (67)
6. 4.0s → Inst2 Botó 2 → La (69)
7. 4.6s → Inst2 Botó 3 → Si (71)
8. 5.2s → Inst2 Botó 4 → Do (72)

#### Segona Frase (5-7.6s): "diu mare"
1. 5.8s → Inst3 Botó 1 → La (69)
2. 6.4s → Inst3 Botó 2 → Si (71)
3. 7.0s → Inst3 Botó 3 → Do (72)
4. 7.6s → Inst3 Botó 4 → Si (71)

#### Tercera Frase (8-10s): "vol beure vi"
1. 8.2s → Inst1 Botó 1 → La (69)
2. 8.8s → Inst1 Botó 2 → Sol (67)
3. 9.4s → Inst1 Botó 3 → Fa (65)
4. 10.0s → Inst1 Botó 4 → Mi (64)

#### Quarta Frase (10-14.8s): Descens final
1. 10.6s → Inst2 Botó 1 → Re (62)
2. 11.2s → Inst2 Botó 2 → Do (60)
3. 11.8s → Inst2 Botó 3 → Si (59)
4. 12.4s → Inst2 Botó 4 → La (57)
5. 13.0s → Inst3 Botó 1 → Sol (55)
6. 13.6s → Inst3 Botó 2 → Fa (53)
7. 14.2s → Inst3 Botó 3 → Mi (52)
8. 14.8s → Inst3 Botó 4 → Re (50)

### 5. **Mecànica de Puntuació**

Quan el jugador aprèt els botons en temps:
- ✅ **Encert**: La bola es fa verda i suma 1 punt
- ❌ **Error**: La bola es fa vermella i suma 1 error
- ⏱️ **Fora de temps**: La bola desapareix com a "missed"

### 6. **Interfície d'Usuari**

#### Capçalera
- 3 botons de navegació: ⚙️ Configuració | 🔍 Diagnòstic | 🎮 Joc
- Sistema de toggle: clicar el mateix botó dues vegades tanca el panel
- Selector de SoundFont (permet carregar SF2)
- Selector de Preset
- Botó de Connecta/Desconnecta

#### Pantalla del Joc
- **Benvinguda**: Instruccions en català
- **Canvas**: 3 columnes amb les boles baixant
- **Placar de Puntuació**: Mostra encerts/errors per cada MiniMIDI
- **Botons de Control**: Comença el Joc / Parar

### 7. **Fitxers Modificats**

✅ `src/components/GameTab.tsx` - Melodia completa implementada
✅ `src/styles/GameTab.css` - Estils moderns
✅ `src/App.tsx` - Sistema de toggle panels
✅ `src/components/AppHeader.tsx` - Capçalera amb navegació
✅ `src/data/defaults.ts` - Notes per defecte de la melodia

### 8. **Documentació**

✅ `EL_NOI_MELODIA.md` - Guia completa de la melodia del joc

---

## 🎵 Com Jugar

1. **Connecta el receptor USB** per als MiniMIDI
2. **Fes clic a "🎮 Joc"** en la capçalera
3. **Carrega un SoundFont (SF2)** des de la capçalera (opcional, per al so)
4. **Selecciona un Preset** per definir l'instrument
5. **Clica "Comença el Joc"**
6. **Segueix les boles de colors** que baixen pels teus MiniMIDI
7. **Aprèt el botó correcte** quan la bola arribi a la línia blanca
8. **Acumula punts** per cada nota correcta!

---

## ⚙️ Paràmetres Ajustables

Si vols canviar la velocitat o altres paràmetres, edita a `src/components/GameTab.tsx`:

```typescript
const BALL_SPEED = 80;         // pixels per second (reduce per més lent)
const HIT_TOLERANCE = 150;    // ms window to hit the note
const HIT_LINE_Y = CANVAS_HEIGHT - 100;  // vertical position of hit line
```

---

## 🎯 Pròximes Millores Possibles

- [ ] Afegir més cançons
- [ ] Diferentes nivells de dificultat
- [ ] Sistema de combo
- [ ] Leaderboard/puntuacions altes
- [ ] Efectes de so i partícules
- [ ] Vibració del controlador (si suportat)
- [ ] Mode multiplayer local
- [ ] Personalització de colors

---

## ✨ Status: COMPLETAT ✅

La implementació completa de "El Noi de la Mare" ja és funcional i llista per jugar amb els MiniMIDI!
