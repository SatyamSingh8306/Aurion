"use client";
import { useCallback } from 'react';

export const useSound = (soundPath: string) => {
    const play = useCallback(() => {
        // Check if window is defined (runs only in browser)
        if (typeof window !== 'undefined') {
            new Audio(soundPath).play().catch(e => console.error("Sound play failed:", e));
        }
    }, [soundPath]);
    return play;
};

export const useOneTimeSound = (soundPath: string, key: string) => {
    const playOnce = useCallback(() => {
        // Check if window is defined (runs only in browser)
        if (typeof window !== 'undefined') {
            // Check if this sound has already been played for this key
            const storageKey = `sound_played_${key}`;
            const hasBeenPlayed = localStorage.getItem(storageKey);
            
            if (!hasBeenPlayed) {
                // Play the sound
                new Audio(soundPath).play().catch(e => console.error("Sound play failed:", e));
                
                // Mark as played
                localStorage.setItem(storageKey, 'true');
            }
        }
    }, [soundPath, key]);

    const reset = useCallback(() => {
        if (typeof window !== 'undefined') {
            const storageKey = `sound_played_${key}`;
            localStorage.removeItem(storageKey);
        }
    }, [key]);

    return { playOnce, reset };
};