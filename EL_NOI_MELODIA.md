# El Noi de la Mare - Melodia del Joc

## Versió del Joc Syntesia

La melodia de "El noi de la mare" ha estat programada per als 3 MiniMIDI en Do major.

## Distribució de Notes

### Instrument 1 (Vermell - Red) - Botons 1-4
- **Botó 1 (Do C4)**: Nota MIDI 60
- **Botó 2 (Re D4)**: Nota MIDI 62
- **Botó 3 (Mi E4)**: Nota MIDI 64
- **Botó 4 (Fa F4)**: Nota MIDI 65

### Instrument 2 (Blau - Blue) - Botons 1-4
- **Botó 1 (Sol G4)**: Nota MIDI 67
- **Botó 2 (La A4)**: Nota MIDI 69
- **Botó 3 (Si B4)**: Nota MIDI 71
- **Botó 4 (Do C5)**: Nota MIDI 72

### Instrument 3 (Verd - Green) - Botons 1-4
- **Botó 1 (La A4)**: Nota MIDI 69
- **Botó 2 (Si B4)**: Nota MIDI 71
- **Botó 3 (Do C5)**: Nota MIDI 72
- **Botó 4 (Re D3)**: Nota MIDI 50 (special: nota baixa per final)

## Seqüència de la Melodia

La cançó té una durada aproximada de **15 segons** i es divideix en 4 frases:

### Primera Frase (0-4s): "El noi de la mare"
1. Do (1.0s) - Inst1 Botó 1
2. Re (1.6s) - Inst1 Botó 2
3. Mi (2.2s) - Inst1 Botó 3
4. Fa (2.8s) - Inst1 Botó 4
5. Sol (3.4s) - Inst2 Botó 1
6. La (4.0s) - Inst2 Botó 2
7. Si (4.6s) - Inst2 Botó 3
8. Do (5.2s) - Inst2 Botó 4

### Segona Frase (5-7s): "diu mare"
1. La (5.8s) - Inst3 Botó 1
2. Si (6.4s) - Inst3 Botó 2
3. Do (7.0s) - Inst3 Botó 3
4. Si (7.6s) - Inst3 Botó 4

### Tercera Frase (8-10s): "vol beure vi"
1. La (8.2s) - Inst1 Botó 1
2. Sol (8.8s) - Inst1 Botó 2
3. Fa (9.4s) - Inst1 Botó 3
4. Mi (10.0s) - Inst1 Botó 4

### Quarta Frase (10-15s): Descens final
1. Re (10.6s) - Inst2 Botó 1
2. Do (11.2s) - Inst2 Botó 2
3. Si (11.8s) - Inst2 Botó 3
4. La (12.4s) - Inst2 Botó 4
5. Sol (13.0s) - Inst3 Botó 1
6. Fa (13.6s) - Inst3 Botó 2
7. Mi (14.2s) - Inst3 Botó 3
8. Re (14.8s) - Inst3 Botó 4

## Paràmetres del Joc

- **Velocitat de boles**: 80 pixels/segon (ralentit per a més temps de reacció)
- **Finestra de timing**: ±150ms (permès encertar amb relativitat de temps)
- **Tempo de la cançó**: ~100 BPM (600ms per beat)
- **Durada total**: ~15 segons

## Com Funciona

1. Cada botó del MiniMIDI correspon a una nota de la melodia
2. Quan el joc es reinicia, les boles comencen a baixar en el mateix moment que la cançó comença
3. Els jugadors han d'apretar els botons correctes quan les boles arriben a la línia blanca (HIT LINE)
4. Cada encert suma 1 punt; cada error resta 1 punt
5. La puntuació es mostra per a cada MiniMIDI de forma independent

## Notes Importants

- Les notes s'han seleccionat per estar dins del rang C4-C5 (notes còmodes per a síntesis)
- La seqüència permet que els 3 MiniMIDI participin equitativament en la cançó
- Els temps entre notes (600ms) són suficients per a que el jugador reaccioni (~750ms per a boles a baixar)
