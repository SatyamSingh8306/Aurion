"use client";
import { useState, useCallback, useEffect } from 'react';
import { CharacterState, CharacterExpression, CharacterAnimation } from '@/types/character';

const defaultState: CharacterState = {
  mood: 'neutral',
  activity: 'idle',
  energy: 80,
  attention: { x: 0, y: 0 }
};

const defaultExpression: CharacterExpression = {
  eyeOpenness: 1,
  eyeDirection: { x: 0, y: 0 },
  mouthShape: 'closed',
  eyebrowPosition: 0
};

export const useCharacterState = () => {
  const [state, setState] = useState<CharacterState>(defaultState);
  const [expression, setExpression] = useState<CharacterExpression>(defaultExpression);
  const [currentAnimation, setCurrentAnimation] = useState<CharacterAnimation | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);

  // Auto-blinking system
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      if (Math.random() > 0.7 && !isBlinking) {
        setIsBlinking(true);
        setExpression(prev => ({ ...prev, eyeOpenness: 0 }));
        
        setTimeout(() => {
          setExpression(prev => ({ ...prev, eyeOpenness: 1 }));
          setIsBlinking(false);
        }, 150);
      }
    }, 2000 + Math.random() * 3000);

    return () => clearInterval(blinkInterval);
  }, [isBlinking]);

  // Energy decay system
  useEffect(() => {
    const energyInterval = setInterval(() => {
      setState(prev => ({
        ...prev,
        energy: Math.max(0, prev.energy - (prev.activity === 'processing' ? 2 : 0.5))
      }));
    }, 5000);

    return () => clearInterval(energyInterval);
  }, []);

  // Mouse tracking for attention
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (state.activity === 'idle' || state.activity === 'listening') {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        
        setState(prev => ({
          ...prev,
          attention: { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) }
        }));
        
        setExpression(prev => ({
          ...prev,
          eyeDirection: { 
            x: Math.max(-1, Math.min(1, x * 0.3)), 
            y: Math.max(-1, Math.min(1, y * 0.3)) 
          }
        }));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [state.activity]);

  const updateState = useCallback((newState: Partial<CharacterState>) => {
    setState(prev => ({ ...prev, ...newState }));
  }, []);

  const updateExpression = useCallback((newExpression: Partial<CharacterExpression>) => {
    setExpression(prev => ({ ...prev, ...newExpression }));
  }, []);

  const playAnimation = useCallback((animation: CharacterAnimation) => {
    setCurrentAnimation(animation);
    
    if (!animation.loop) {
      setTimeout(() => {
        setCurrentAnimation(null);
      }, animation.duration);
    }
  }, []);

  const speak = useCallback((text: string) => {
    updateState({ activity: 'speaking', mood: 'alert' });
    
    // Simulate lip-sync with mouth shapes
    const words = text.split(' ');
    let wordIndex = 0;
    
    const speakInterval = setInterval(() => {
      if (wordIndex < words.length) {
        const word = words[wordIndex];
        const vowels = word.match(/[aeiou]/gi);
        
        if (vowels && vowels.length > 0) {
          const vowel = vowels[0].toLowerCase();
          const mouthShapes: { [key: string]: CharacterExpression['mouthShape'] } = {
            'a': 'speak_a',
            'e': 'speak_e',
            'i': 'speak_i',
            'o': 'speak_o',
            'u': 'speak_u'
          };
          
          updateExpression({ mouthShape: mouthShapes[vowel] || 'open' });
        }
        
        wordIndex++;
      } else {
        clearInterval(speakInterval);
        updateExpression({ mouthShape: 'closed' });
        updateState({ activity: 'idle', mood: 'neutral' });
      }
    }, 300);
  }, [updateState, updateExpression]);

  const listen = useCallback(() => {
    updateState({ activity: 'listening', mood: 'alert' });
    updateExpression({ eyebrowPosition: 0.3, mouthShape: 'closed' });
  }, [updateState, updateExpression]);

  const idle = useCallback(() => {
    updateState({ activity: 'idle', mood: 'neutral' });
    updateExpression({ eyebrowPosition: 0, mouthShape: 'closed' });
  }, [updateState, updateExpression]);

  const think = useCallback(() => {
    updateState({ activity: 'processing', mood: 'thinking' });
    updateExpression({ eyebrowPosition: -0.2, mouthShape: 'closed' });
  }, [updateState, updateExpression]);

  return {
    state,
    expression,
    currentAnimation,
    updateState,
    updateExpression,
    playAnimation,
    speak,
    listen,
    idle,
    think
  };
};
