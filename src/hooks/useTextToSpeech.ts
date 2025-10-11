"use client";
import { useCallback } from 'react';

export const useTextToSpeech = () => {
    const speak = useCallback((text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            // Optional: find a more robotic voice if available
            const voices = window.speechSynthesis.getVoices();
            const ukMaleVoice = voices.find(voice => voice.name.includes('Google UK English Male'));
            if (ukMaleVoice) {
                utterance.voice = ukMaleVoice;
            }
            utterance.pitch = 0.9;
            utterance.rate = 1.1;
            window.speechSynthesis.cancel(); // Cancel any previous speech
            window.speechSynthesis.speak(utterance);
        }
    }, []);

    return { speak };
};