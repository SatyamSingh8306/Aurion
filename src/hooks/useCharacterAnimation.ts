"use client";
import { useState, useCallback, useRef, useEffect } from 'react';
import { speakText, cleanTextForTTS } from '@/services/tts';
import { useSettings, voiceProfiles } from '@/context/SettingsContext';

interface UseCharacterAnimationReturn {
  isSpeaking: boolean;
  currentText: string;
  startSpeaking: (text: string) => void;
  stopSpeaking: () => void;
}

export const useCharacterAnimation = (): UseCharacterAnimationReturn => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const { voice } = useSettings();
  const voiceProfile = voiceProfiles[voice];

  // Initialize voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setVoicesLoaded(true);
          console.log('🎤 Voices loaded:', voices.length);
        }
      };

      // Load voices immediately if available
      loadVoices();

      // Also listen for the voiceschanged event
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
  }, [voiceProfile]);

  const startSpeaking = useCallback(async (text: string) => {
    console.log('🎤 Starting ElevenLabs TTS:', text);
    
    // Set speaking state immediately for visual feedback
    setIsSpeaking(true);
    setCurrentText(text);
    
    try {
      // Try ElevenLabs TTS first
      await speakText(text, {
        voice_id: voiceProfile.elevenVoiceId,
        voice_settings: voiceProfile.elevenVoiceSettings
      });
      
      console.log('🎤 ElevenLabs TTS completed');
    } catch (error) {
      console.warn('🎤 ElevenLabs TTS failed, falling back to browser TTS:', error);
      
      // Fallback to browser TTS
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        // Clean text for browser TTS as well
        const cleanedText = cleanTextForTTS(text);
        const utterance = new SpeechSynthesisUtterance(cleanedText);
        
        // Configure voice settings
        const voices = window.speechSynthesis.getVoices();
        let selectedVoice = voices.find(voice => 
          voice.name.includes('Google UK English Male') ||
          voice.name.includes('Microsoft David') ||
          voice.name.includes('Alex') ||
          voice.lang.startsWith('en')
        );
        
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
        
        utterance.pitch = voiceProfile.fallback.pitch;
        utterance.rate = voiceProfile.fallback.rate;
        utterance.volume = voiceProfile.fallback.volume;
        
        utterance.onend = () => {
          setIsSpeaking(false);
          setCurrentText('');
        };
        
        utterance.onerror = () => {
          setIsSpeaking(false);
          setCurrentText('');
        };
        
        speechRef.current = utterance;
        window.speechSynthesis.speak(utterance);
        return;
      }
    }
    
    // Reset speaking state after completion
    setIsSpeaking(false);
    setCurrentText('');
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentText('');
    }
  }, []);

  return {
    isSpeaking,
    currentText,
    startSpeaking,
    stopSpeaking
  };
};
