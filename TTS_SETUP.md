# ElevenLabs TTS Setup Guide

## Overview
The application now uses ElevenLabs TTS API for high-quality text-to-speech functionality with automatic fallback to browser TTS.

## Setup Instructions

### 1. Get ElevenLabs API Key
1. Visit [ElevenLabs](https://elevenlabs.io)
2. Create an account or sign in
3. Go to [API Settings](https://elevenlabs.io/app/settings/api-keys)
4. Generate a new API key

### 2. Configure Environment Variables
1. Copy `env.example` to `.env.local`:
   ```bash
   cp env.example .env.local
   ```

2. Add your ElevenLabs API key:
   ```env
   NEXT_PUBLIC_ELEVENLABS_API_KEY=your_actual_api_key_here
   ```

### 3. Voice Configuration
The TTS service supports various voice options:

**Default Voice**: Adam (`pNInz6obpgDQGcFmaJgB`)

**Available Voices**:
- **Adam**: `pNInz6obpgDQGcFmaJgB` (Default - Professional male)
- **Rachel**: `21m00Tcm4TlvDq8ikWAM` (Calm female)
- **Domi**: `AZnzlk1XvdvUeBnXmlld` (Confident female)
- **Bella**: `EXAVITQu4vr4xnSDxMaL` (Soft female)
- **Antoni**: `ErXwobaYiN019PkySvjV` (Well-rounded male)
- **Elli**: `MF3mGyEYCl7XYWbV9V6O` (Emotional female)
- **Josh**: `TxGEqnHWrfWFTfGW9XjX` (Deep male)
- **Arnold**: `VR6AewLTigWG4xSOukaG` (Crisp male)
- **Sam**: `yoZ06aMxZJJ28mfd3POQ` (Raspy male)

## Features

### 🎯 Smart Fallback System
- **Primary**: ElevenLabs TTS (high quality)
- **Fallback**: Browser TTS (if API fails or key missing)
- **Graceful**: No errors if TTS unavailable

### 🎛️ Voice Settings
```typescript
{
  stability: 0.5,        // Voice consistency (0-1)
  similarity_boost: 0.75, // Voice similarity (0-1)
  style: 0.2,            // Speaking style (0-1)
  use_speaker_boost: true // Enhanced clarity
}
```

### 🔧 Customization
To change voice or settings, modify the `speakText` call in `useCharacterAnimation.ts`:

```typescript
await speakText(text, {
  voice_id: 'your_preferred_voice_id',
  voice_settings: {
    stability: 0.6,
    similarity_boost: 0.8,
    style: 0.1,
    use_speaker_boost: true
  }
});
```

## Usage

The TTS is automatically integrated into the character animation system. When AURION speaks:

1. **ElevenLabs TTS** attempts to synthesize speech
2. **Visual feedback** shows immediately (character animation)
3. **Audio playback** streams the generated speech
4. **Fallback** to browser TTS if needed

## Troubleshooting

### No Audio
- Check if API key is correctly set in `.env.local`
- Verify browser allows audio playback
- Check browser console for errors

### Poor Quality
- Try different voice IDs
- Adjust voice settings (stability, similarity_boost)
- Check internet connection

### API Errors
- Verify API key is valid
- Check ElevenLabs account credits
- Monitor rate limits

## Cost Optimization

ElevenLabs charges per character:
- **Free tier**: 10,000 characters/month
- **Starter**: $5/month for 30,000 characters
- **Creator**: $22/month for 100,000 characters

To optimize costs:
- Keep responses concise
- Use browser TTS for development
- Monitor usage in ElevenLabs dashboard
