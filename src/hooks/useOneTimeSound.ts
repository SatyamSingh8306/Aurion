"use client";
import { useCallback, useRef } from 'react';

export const useOneTimeSound = (soundPath: string, key: string) => {
    const hasPlayedRef = useRef(false);

    const playOnce = useCallback(() => {
        // Check if window is defined (runs only in browser)
        if (typeof window !== 'undefined') {
            // Check if this sound has already been played for this key
            const storageKey = `sound_played_${key}`;
            const hasBeenPlayed = localStorage.getItem(storageKey);
            
            if (!hasBeenPlayed && !hasPlayedRef.current) {
                // Play the sound
                new Audio(soundPath).play().catch(e => console.error("Sound play failed:", e));
                
                // Mark as played
                hasPlayedRef.current = true;
                localStorage.setItem(storageKey, 'true');
            }
        }
    }, [soundPath, key]);

    const reset = useCallback(() => {
        if (typeof window !== 'undefined') {
            const storageKey = `sound_played_${key}`;
            localStorage.removeItem(storageKey);
            hasPlayedRef.current = false;
        }
    }, [key]);

    return { playOnce, reset };
};
