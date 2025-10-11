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