# 3D Character Setup

## Required GLB Model

Place your 3D character GLB file in this directory as `character.glb`.

### Model Requirements

Your GLB character model should include:

1. **Morph Targets/Blend Shapes** for mouth animation:
   - `mouth_open` or similar for open mouth
   - `viseme_A`, `viseme_E`, `viseme_I`, `viseme_O`, `viseme_U` for vowel sounds
   - `viseme_B`, `viseme_F`, `viseme_T`, `viseme_K`, `viseme_S` for consonant sounds

2. **Proper naming convention** - The system looks for morph targets containing:
   - "mouth" in the name
   - "viseme" in the name  
   - "blend" in the name

### Example Model Sources

- **Ready Player Me**: https://readyplayer.me/ (has built-in viseme support)
- **Mixamo**: https://www.mixamo.com/ (free character models)
- **Sketchfab**: https://sketchfab.com/ (various 3D models)

### Testing Without a Model

If you don't have a GLB model yet, the system will show a simple wireframe cube as a fallback. The mouth animation system will still work once you add a proper model.

## File Structure

```
public/
├── character.glb          # Your 3D character model (add this)
├── README_CHARACTER.md    # This file
└── sounds/               # Audio files for the interface
```

## Next Steps

1. Add your `character.glb` file to this directory
2. Start the development server: `npm run dev`
3. Test the character animation by chatting with J.A.R.V.I.S.
4. Adjust the character position and animation in `src/components/Character3D.tsx` if needed
