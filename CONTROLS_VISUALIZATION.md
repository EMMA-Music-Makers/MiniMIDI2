# 🎮 Controls Visualization - Guia d'Us

## ¿Que és?

La nova visualització de **Botons i Potenciòmetres** mostra en temps real l'estat dels controls físics de cada MiniMIDI directament a la **PWA Diagnostic Tab**.

---

## 📍 On es veu?

```
PWA → Diagnostic Tab → Cada Instrument Card
        ↓
     [Telemetria clàssica: Bateria, RSSI, Latència]
        ↓
     [NEW] 🔘 BOTONS - 4 botons visuals
        ↓
     [NEW] 🎚️ POTENCIÒMETRES - 2 sliders + knobs
        ↓
     [NEW] 📊 ACTIVITY TIMELINE - Historial dels últims 20 events
```

---

## 🔘 Visualització de Botons

Cada boton es mostra com una caixa quadrada:

### Estados:
```
┌─────────────┐
│  Button 1   │  🔴 RELEASED (gris)
│ • Released  │  - Color gris neutre
└─────────────┘

┌─────────────┐
│  Button 1   │  🟢 PRESSED (color MiniMIDI)
│ ✓ PRESSED   │  - Color de l'instrument
│             │  - Text en BOLD
└─────────────┘
```

### Animacions:
- **Active Flash**: Animació instant de 200ms quan es prem el botó
- **Active Pulse**: Fade-in/out si l'activitat és més antiga de 200ms

---

## 🎚️ Visualització de Potenciòmetres

Cada potenciòmetre es mostra amb:

### 1. Fader Vertical (Altura)
```
┌─────────────┐
│   100% ▓▓▓▓ │  ← Valor 127 (màxim)
│       ▓▓▓▓  │
│       ▓▓▓▓  │  Altura representa el valor
│       ▓▓▓▓  │  Fill color = color MiniMIDI
│        0%  │  ← Valor 0 (mínim)
└─────────────┘

Valor central visible: 123 (97%)
```

### 2. Knob Circular
```
       ◉  ← Indicador (línia color)
      ◯◯  ← Cercle exterior
     ◉●◉  ← Centre (color MiniMIDI)

Rotació: 270 graus (0° = esquerra, 270° = dreta)
```

### 3. Valor Numèric
```
Número: 0-127 (valor brut MIDI)
Percentatge: 0-100% (visual)
```

---

## 📊 Activity Timeline

Historial en temps real dels últims 20 events (botons + pots):

```
🔴 Button 1              just now
🔴 Button 1              5s ago
🟢 Pot 1: 85             10s ago
🟢 Pot 2: 42             15s ago
🔴 Button 2              20s ago
...
```

### Format:
- **Color Dot**: Color de l'instrument
- **Label**: Element i valor
- **Time**: Temps transcorregut

---

## 🎯 Comportament en Temps Real

### Quan premeu un botó:
```
1. Button1 passa de "• Released" a "✓ PRESSED"
2. Animated flash (200ms)
3. Torna a "• Released" quan soltem
4. Event apareix al Timeline
```

### Quan moveu un pot:
```
1. Fader puja/baixa
2. Knob rota
3. Número canvia
4. Event apareix al Timeline (cada canvi)
5. Animation pulse si hi ha activitat recent
```

---

## 🎨 Colors

Els colors dels elements matching amb els MiniMIDI:

| MiniMIDI | Color | Hex |
|----------|-------|-----|
| MiniMIDI 1 (Vermell) | 🔴 Red | #FF5252 |
| MiniMIDI 2 (Blau) | 🔵 Blue | #2196F3 |
| MiniMIDI 3 (Verd) | 🟢 Green | #4CAF50 |

---

## 📱 Responsive Design

### Desktop (1200px+)
```
┌──────────────────────────┐
│ MiniMIDI 1               │
├──────────────────────────┤
│ 🔘 Botons: [1] [2]       │
│            [3] [4]       │
│ 🎚️ Pots: [Pot1] [Pot2]  │
│ 📊 Timeline: [events]    │
└──────────────────────────┘
```

### Tablet (768px - 1200px)
```
Botons: Grid 2x2
Pots: Stack 1 columna
Timeline: 200px altura
```

### Mobile (< 768px)
```
Botons: Grid 1 columna
Pots: Stack 1 columna
Timeline: 150px altura (scrollable)
```

---

## 🔧 Implementació Tècnica

### Fitxers Creats:
```
src/components/ControlsVisualization.tsx
  - Component React que mostra botons + pots + timeline
  - Props: instrumentId, instrumentName, color, recentActivity

src/styles/ControlsVisualization.css
  - Estils per botons, pots, knobs, timeline
  - Animacions (flash, pulse, timeline-pulse)
```

### Dades per Element:
```typescript
interface ActivityEvent {
  element: number;    // 1-4=buttons, 11-12=pots
  value: number;      // 0/1 for buttons, 0-127 for pots
  timestamp: number;  // Date.now()
}
```

### Flux de Dades:
```
Serial Message (ACTIVITY)
  ↓
App.tsx detecta i crea ActivityEvent
  ↓
Guarda a instruments[id].recentActivity[] (últims 20)
  ↓
ControlsVisualization re-renderitza amb nova data
```

---

## 🚀 Exemple de Telemetria Completa

```
Serial Input:
  ACTIVITY 1 1 1          → Button 1 premut
  ACTIVITY 1 1 0          → Button 1 soltat
  ACTIVITY 1 11 85        → Pot 1 a 85/127
  ACTIVITY 1 11 90        → Pot 1 a 90/127

PWA Console:
  ACTIVITY 1 1 1
  ACTIVITY 1 1 0
  ACTIVITY 1 11 85
  ACTIVITY 1 11 90

PWA Diagnostic Tab mostra:
  🔘 Botons: [Released] [Released] [Released] [Released]
  🎚️ Pots: 85 (67%) | 90 (71%)
  📊 Timeline:
     Pot 1: 90          just now
     Pot 1: 85          2s ago
     Button 1           5s ago
     Button 1           5s ago
```

---

## 📋 Checklist de Funcionalitat

Quan tingueu els 3 MiniMIDI connectats:

- [ ] PWA mostra Diagnostic Tab
- [ ] Veure 3 instrument cards (Vermell, Blau, Verd)
- [ ] Cada card mostra telemetria + controls
- [ ] Prémer Button 1 → veure canvi visual instant
- [ ] Soltar Button 1 → torna a Released
- [ ] Girar Pot 1 → veure fader puja/baixa
- [ ] Girar Pot 2 → veure knob rota
- [ ] Timeline mostra els últims events
- [ ] Timeline s'actualitza en temps real

---

## 🎓 Aprendre Més

```
Veure:
- src/components/ControlsVisualization.tsx
- src/styles/ControlsVisualization.css
- src/types/index.ts (ActivityEvent interface)
```

---

**Status**: ✅ Implementat i funcionant
**Versió**: 1.0.0
**Responsive**: Desktop, Tablet, Mobile
**Animacions**: Flash, Pulse, Rotate, Fill
