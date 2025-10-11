"use client";
import { useState, useEffect, useRef, useCallback } from "react";

export const useSpeechRecognition = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    const stopListening = useCallback(() => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    }, [isListening]);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const SpeechRecognitionClass =
            (window as unknown as { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition || 
            (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition }).webkitSpeechRecognition;

        if (!SpeechRecognitionClass) return;

        const recognition = new SpeechRecognitionClass();
        recognition.continuous = false;
        recognition.lang = "en-US";
        recognition.interimResults = false;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            setTranscript(event.results[0][0].transcript);
            stopListening();
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error("Speech recognition error", event.error);
            stopListening();
        };

        recognitionRef.current = recognition;

        return () => {
            recognitionRef.current?.stop();
        };
    }, [stopListening]);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            setTranscript("");
            recognitionRef.current.start();
            setIsListening(true);
        }
    };


    return {
        isListening,
        transcript,
        startListening,
        stopListening,
        hasRecognitionSupport: recognitionRef.current !== null,
    };
};
