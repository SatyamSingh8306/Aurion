export interface CharacterState {
  mood: 'neutral' | 'happy' | 'thinking' | 'alert' | 'processing' | 'error';
  activity: 'idle' | 'speaking' | 'listening' | 'processing' | 'sleeping';
  energy: number; // 0-100
  attention: { x: number; y: number }; // -1 to 1 for both axes
}

export interface CharacterAnimation {
  name: string;
  duration: number;
  loop: boolean;
  priority: number;
}

export interface CharacterExpression {
  eyeOpenness: number; // 0-1
  eyeDirection: { x: number; y: number };
  mouthShape: 'closed' | 'open' | 'smile' | 'speak_a' | 'speak_e' | 'speak_i' | 'speak_o' | 'speak_u';
  eyebrowPosition: number; // -1 to 1 (down to up)
}

export interface CharacterProps {
  isSpeaking: boolean;
  isListening: boolean;
  speakingText: string;
  modelPath: string;
  state?: Partial<CharacterState>;
  onInteraction?: (type: string, data?: any) => void;
}

export interface CharacterContext {
  state: CharacterState;
  expression: CharacterExpression;
  updateState: (newState: Partial<CharacterState>) => void;
  updateExpression: (newExpression: Partial<CharacterExpression>) => void;
  playAnimation: (animation: CharacterAnimation) => void;
  speak: (text: string) => void;
  listen: () => void;
  idle: () => void;
}
