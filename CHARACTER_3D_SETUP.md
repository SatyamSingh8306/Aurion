# 3D Character Integration Setup

This document explains how to integrate a 3D character with mouth animation into the J.A.R.V.I.S. interface.

## Overview

The system uses Three.js with React Three Fiber to render a 3D character that animates its mouth in sync with text-to-speech output. The character appears behind the chat interface while maintaining text visibility.

## Required Dependencies

The following packages have been installed:
- `three` - Core Three.js library
- `@react-three/fiber` - React renderer for Three.js
- `@react-three/drei` - Useful helpers and components
- `@types/three` - TypeScript definitions

## Character Model Requirements

Your GLB character model should include:

1. **Morph Targets/Blend Shapes** for mouth animation:
   - `mouth_open` or similar for open mouth
   - `viseme_A`, `viseme_E`, `viseme_I`, `viseme_O`, `viseme_U` for vowel sounds
   - `viseme_B`, `viseme_F`, `viseme_T`, `viseme_K`, `viseme_S` for consonant sounds

2. **Proper naming convention** - The system looks for morph targets containing:
   - "mouth" in the name
   - "viseme" in the name  
   - "blend" in the name

## Setup Steps

1. **Replace the placeholder model**:
   - Place your GLB character model in `public/character.glb`
   - Ensure it has the required morph targets for mouth animation

2. **Test the integration**:
   - Start the development server: `npm run dev`
   - The character should appear behind the chat interface
   - When J.A.R.V.I.S. speaks, the character's mouth should animate

## File Structure

```
src/
├── components/
│   ├── Character3D.tsx          # 3D character component with mouth animation
│   └── ...
├── hooks/
│   ├── useCharacterAnimation.ts # Hook for managing speaking state
│   └── ...
└── app/
    ├── page.tsx                 # Main page with character integration
    └── ...
```

## Key Components

### Character3D.tsx
- Loads and renders the GLB model
- Implements phoneme-to-viseme mapping
- Animates mouth using morph targets
- Handles speaking state synchronization

### useCharacterAnimation.ts
- Manages speaking state
- Integrates with Web Speech API
- Provides callbacks for starting/stopping speech

## Customization

### Adjusting Mouth Animation
Edit the `PHONEME_TO_VISEME` and `VISEME_VALUES` objects in `Character3D.tsx` to match your character's morph targets.

### Changing Character Position
Modify the camera position and character placement in the `Canvas` component.

### Styling
Update the CSS classes and z-index values to adjust the character's appearance and layering.

## Troubleshooting

1. **Character not visible**: Check that the GLB file is in the correct location and has proper lighting
2. **Mouth not animating**: Verify that your GLB model has morph targets with the expected names
3. **Performance issues**: Consider reducing the model's polygon count or texture resolution

## Future Enhancements

- Add more sophisticated phoneme detection
- Implement facial expression changes
- Add gesture animations
- Support for multiple character models
