# Fix: SoundFont Presets Display

## Problema
L'usuari cometava que al carregar un SF2, només veía 27 presets en lloc de 128.

## Causa
El codi anterior intentava omplir els presets que faltaven del SF2 amb presets genèrics GM, però el usuari volia veure **exactament els presets que conté el SF2**, ni més ni menys.

## Solució

### Comportament Nou
L'aplicació ara mostra:

1. **Si es carrega un SF2 amb 27 presets** → mostra 27 presets
2. **Si es carrega un SF2 amb 128 presets** → mostra 128 presets
3. **Si es carrega un SF2 sense presets** → mostra 128 presets GM per defecte
4. **Si NO es carrega cap SF2** → mostra 128 presets GM per defecte

### Canvi al Codi

Fitxer: `src/services/soundfont.ts`

**Mètode**: `extractPresetsFromSoundFont()`

**Anterior**:
```javascript
// Fillava els presets que faltaven amb presets GM
const allPresets = gmPresets.map(gm => {
  const key = `${gm.bank}:${gm.preset}`;
  return extractedMap.has(key) ? extractedMap.get(key)! : gm;
});
```

**Ara**:
```javascript
// Retorna NOMÉS els presets del SF2
if (extractedPresets.length > 0) {
  console.log(`✅ SF2 contains ${extractedPresets.length} presets`);
  return extractedPresets;  // ← NOMÉS els del SF2
}
```

### Logs de Consola

Quan carregueu un SF2, veureu al console (F12 → Console):

```
✅ SF2 contains 27 presets
```

O si té més:
```
✅ SF2 contains 128 presets
```

O si no té cap:
```
⚠️ No presets found in SF2 phdr chunk, using all GM presets
```

## Com Provar

1. **Carregue un SF2 amb 27 presets**:
   - Cliqueu "🎚️ SoundFont:" → "Upload SF2"
   - Seleccioneu el vostre SF2
   - Cliqueu el botó "🎹 Preset"
   - Veurà 27 presets exactes

2. **Vegi els logs**:
   - Premeu F12 per obrir DevTools
   - Aneu a "Console"
   - Carregue un SF2
   - Veurà "✅ SF2 contains X presets"

3. **Sense SF2 carregat**:
   - Si accediu a la web sense SF2
   - Veuran els 128 presets GM per defecte

## Fitxer Modificat

- `src/services/soundfont.ts` - Mètode `extractPresetsFromSoundFont()`

## Comportament Esperat

✅ Mostra EXACTAMENT els presets que conté el SF2  
✅ Si el SF2 té 27 → mostra 27  
✅ Si el SF2 té 128 → mostra 128  
✅ Si no té presets → mostra 128 GM per defecte  
✅ Els logs indiquen quants presets s'han carregat  

## Notes Tècniques

- El parser SF2 llegeix la secció "phdr" (preset headers)
- Cada preset ocupa 38 bytes en el fitxer
- El nombre exacte de presets depèn del fitxer SF2
- Això és correcte: alguns SF2 només tenen 20-30 presets, altres en tenen 128+

## Enllaços

- General MIDI Spec: https://www.midi.org/
- SoundFont2 Format: http://www.synthfont.com/sfformat.html
