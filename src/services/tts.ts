export interface TTSOptions {
  text: string;
  voice_id?: string;
  model_id?: string;
  voice_settings?: {
    stability: number;
    similarity_boost: number;
    style?: number;
    use_speaker_boost?: boolean;
  };
  voice_speed?:number;
}

// Function to clean markdown text for TTS
export const cleanTextForTTS = (text: string): string => {
  return text
    // Remove markdown headers (# ## ###)
    .replace(/^#{1,6}\s+/gm, '')
    // Remove markdown bold/italic (**text** *text*)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    // Remove markdown links [text](url)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove markdown code blocks ```
    .replace(/```[\s\S]*?```/g, '[code block]')
    // Remove inline code `text`
    .replace(/`([^`]+)`/g, '$1')
    // Remove markdown lists (- * +)
    .replace(/^[\s]*[-*+]\s+/gm, '')
    // Remove numbered lists (1. 2. etc)
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Remove blockquotes (>)
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules (--- ***)
    .replace(/^[-*_]{3,}$/gm, '')
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Clean up emoji and special characters that don't read well
    .replace(/😊|😄|😃|😀|🙂|😊|😌|😍|🤔|😎|🤖|💻|⚡|🚀|✨|🔥|💡|📱|🌟|🎯|🔧|⚙️|🛠️|📊|📈|📉|💰|🏆|🎉|🎊|👍|👎|👌|✅|❌|⭐|🌈|🎨|🎭|🎪|🎬|🎵|🎶|🎸|🎹|🎤|🎧|📺|📻|📞|📱|💾|💿|📀|💽|🖥️|💻|⌨️|🖱️|🖨️|📷|📹|🔍|🔎|🔬|🔭|📡|🔋|🔌|💡|🔦|🕯️|🪔|🔥|💥|⚡|☄️|💫|⭐|🌟|✨|☀️|🌞|🌝|🌛|🌜|🌚|🌕|🌖|🌗|🌘|🌑|🌒|🌓|🌔|🌙|⭐|🌟|☁️|⛅|⛈️|🌤️|🌦️|🌧️|⛈️|🌩️|🌨️|❄️|☃️|⛄|🌬️|💨|💧|💦|☔|☂️|🌊|🌀/g, '')
    // Remove excessive punctuation
    .replace(/[!]{2,}/g, '!')
    .replace(/[?]{2,}/g, '?')
    .replace(/[.]{3,}/g, '...')
    // Clean up quotation marks and special quotes
    .replace(/[""]|['']/g, '"')
    // Remove extra asterisks and special characters
    .replace(/\*{2,}/g, '')
    .replace(/_{2,}/g, '')
    .replace(/~{2,}/g, '')
    // Clean up multiple spaces and newlines
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    // Remove leading/trailing punctuation on lines
    .replace(/^[^\w\u0900-\u097F]+|[^\w\u0900-\u097F]+$/gm, '')
    // Trim whitespace
    .trim();
};

// Function to format text for better readability in conversation history
export const formatTextForDisplay = (text: string): string => {
  return text
    // Add proper spacing around punctuation
    .replace(/([.!?])([A-Z])/g, '$1 $2')
    // Add spacing between different scripts (English/Hindi)
    .replace(/([a-zA-Z])([^\x00-\x7F])/g, '$1 $2')
    .replace(/([^\x00-\x7F])([a-zA-Z])/g, '$1 $2')
    // Clean up multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Ensure proper sentence spacing
    .replace(/([.!?])\s*([A-Z\u0900-\u097F])/g, '$1 $2')
    .trim();
};

export class ElevenLabsTTS {
  private apiKey: string;
  private baseUrl = 'https://api.elevenlabs.io/v1';
  private audioContext: AudioContext | null = null;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  // Initialize AudioContext on user gesture (call this on user interaction)
  async initializeAudioContext(): Promise<void> {
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
    } catch (error) {
      console.error('Failed to initialize AudioContext:', error);
      // Provide user-friendly error message
      if (error instanceof Error && error.message.includes('user gesture')) {
        console.warn('🎵 Audio playback requires user interaction. Please click anywhere on the page first.');
      }
      throw error;
    }
  }

  private async getAudioContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      // If AudioContext doesn't exist, it means initializeAudioContext wasn't called
      throw new Error('AudioContext not initialized. Call initializeAudioContext() after a user gesture.');
    }

    // Resume AudioContext if it's suspended (required by browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    return this.audioContext;
  }

  async synthesizeSpeech(options: TTSOptions): Promise<ArrayBuffer> {
    const {
      text,
      voice_id = 'amiAXapsDOAiHJqbsAZj', // Default voice (Adam)
      model_id = 'eleven_monolingual_v1',
      voice_settings = {
        stability: 0.5,
        similarity_boost: 0.8,
        style: 0.2,
        use_speaker_boost: true
      },
      voice_speed = 0.85
    } = options;

    const url = `${this.baseUrl}/text-to-speech/${voice_id}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': this.apiKey,
      },
      body: JSON.stringify({
        text,
        model_id,
        voice_settings
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ElevenLabs TTS error: ${response.status} - ${errorText}`);
    }

    return response.arrayBuffer();
  }

  async getVoices(): Promise<any[]> {
    const response = await fetch(`${this.baseUrl}/voices`, {
      headers: {
        'xi-api-key': this.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch voices: ${response.status}`);
    }

    const data = await response.json();
    return data.voices;
  }

  async playAudio(audioBuffer: ArrayBuffer): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const audioContext = await this.getAudioContext();

        audioContext.decodeAudioData(
          audioBuffer,
          (buffer) => {
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContext.destination);

            source.onended = () => resolve();
            source.start(0);
          },
          (error) => reject(error)
        );
      } catch (error) {
        reject(error);
      }
    });
  }
}

// Singleton instance
let ttsInstance: ElevenLabsTTS | null = null;

export const getTTSInstance = (): ElevenLabsTTS | null => {
  if (!ttsInstance) {
    const apiKey = process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY;
    if (apiKey) {
      ttsInstance = new ElevenLabsTTS(apiKey);
    }
  }
  return ttsInstance;
};

export const speakText = async (text: string, options?: Partial<TTSOptions>): Promise<void> => {
  const tts = getTTSInstance();
  if (!tts) {
    console.warn('ElevenLabs API key not found. Add NEXT_PUBLIC_ELEVENLABS_API_KEY to your .env file');
    return;
  }

  try {
    // Initialize AudioContext on first use (handles user gesture requirement)
    await tts.initializeAudioContext();

    // Clean markdown and formatting from text before TTS
    const cleanedText = cleanTextForTTS(text);

    // Limit text length for TTS (ElevenLabs has character limits)
    // Use shorter limit for mixed language content to ensure better quality
    const maxLength = cleanedText.match(/[\u0900-\u097F]/) ? 1500 : 2500;
    const finalText = cleanedText.length > maxLength
      ? cleanedText.substring(0, maxLength).replace(/\s+\S*$/, '') + '...'
      : cleanedText;

    const audioBuffer = await tts.synthesizeSpeech({
      text: finalText,
      ...options
    });
    await tts.playAudio(audioBuffer);
  } catch (error) {
    console.error('TTS Error:', error);
    throw error;
  }
};
