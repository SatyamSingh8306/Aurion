"use client";
import { useState, FormEvent, useEffect } from "react";
import { FiSend, FiSettings } from "react-icons/fi";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSound } from "@/hooks/useSound";

interface Props {
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    onTestSpeech?: (text: string) => void;
    onTestResponse?: (text: string) => void;
    isSpeaking?: boolean;
    currentText?: string;
}

export const AurionInputBar = ({ 
    onSendMessage, 
    isLoading, 
    onTestSpeech, 
    onTestResponse, 
    isSpeaking = false, 
    currentText = "" 
}: Props) => {
    const [input, setInput] = useState("");
    const [showTestMenu, setShowTestMenu] = useState(false);
    const { isListening, transcript, startListening, stopListening, hasRecognitionSupport } =
        useSpeechRecognition();

    const playMicOn = useSound("/sounds/mic-on.mp3");
    const playMicOff = useSound("/sounds/mic-off.mp3");

    // Hydration guard
    const [isClient, setIsClient] = useState(false);
    const [isFormReady, setIsFormReady] = useState(false);
    
    useEffect(() => {
        setIsClient(true);
        // Delay form rendering to avoid extension conflicts
        const timer = setTimeout(() => {
            setIsFormReady(true);
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (transcript) {
            setInput(transcript);
        }
    }, [transcript]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input);
            setInput("");
        }
    };

    const handleMicClick = () => {
        if (isListening) {
            stopListening();
            playMicOff();
        } else {
            playMicOn();
        }
    };

    const handleTestSpeech = () => {
        const testText = "Hello! I am AURION, your neural interface assistant. All systems are online and ready for your commands.";
        onTestSpeech?.(testText);
        setShowTestMenu(false);
    };

    const handleTestResponse = () => {
        const testText = "This is a test response from AURION. I am speaking and you should see this text displayed in the floating panel.";
        onTestResponse?.(testText);
        setShowTestMenu(false);
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setShowTestMenu(false);
        if (showTestMenu) {
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [showTestMenu]);

    // Show loading state while form is preparing
    if (!isClient || !isFormReady) {
        return (
            <div className="relative z-30">
                <div className="glass-panel-strong rounded-xl p-4 border border-cyan-400/30 glow-cyan">
                    <div className="flex items-center gap-3 h-12">
                        <div className="flex-1 px-4 py-3 border border-cyan-400/30 rounded-lg bg-transparent">
                            <div className="text-cyan-400/50 text-base font-montserrat">
                                Initializing interface...
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
    <div className="relative z-30">
      <div className="glass-panel-strong rounded-xl p-4 border border-cyan-400/30 glow-cyan">
                <div className="relative">
                <form onSubmit={handleSubmit} className="flex items-center gap-3" suppressHydrationWarning>
                    {/* Mic button */}
                    {hasRecognitionSupport && (
                        <button
                            type="button"
                            onClick={handleMicClick}
                            className={`p-3 rounded-full transition-all duration-300 ${
                                isListening
                                    ? "bg-red-500 text-white glow-cyan-strong animate-pulse"
                                    : "glass-panel text-cyan-400 hover:glow-cyan"
                            }`}
                            suppressHydrationWarning
                        >
                            {isListening ? <FaMicrophoneSlash className="w-5 h-5" /> : <FaMicrophone className="w-5 h-5" />}
                        </button>
                    )}

                    {/* Input field */}
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="How can I assist you today?"
                            className="w-full px-4 py-3 bg-transparent border border-cyan-400/30 rounded-lg focus:outline-none focus:border-cyan-400 focus:glow-cyan text-cyan-100 placeholder-cyan-400/50 font-montserrat text-base transition-all duration-300"
                            disabled={isLoading}
                            suppressHydrationWarning
                        />
                        {/* Blinking cursor effect */}
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                            <div className="w-0.5 h-6 bg-cyan-400 animate-pulse" />
                        </div>
                    </div>

                    {/* Test Menu Button - Only in development */}
                    {process.env.NODE_ENV === 'development' && onTestSpeech && onTestResponse && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowTestMenu(!showTestMenu);
                            }}
                            className="p-3 glass-panel text-purple-400 hover:glow-purple rounded-full transition-all duration-300"
                            suppressHydrationWarning
                            title="Voice Test Menu"
                        >
                            <FiSettings className="w-5 h-5" />
                        </button>
                    )}

                    {/* Send button */}
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:glow-cyan-strong transition-all duration-300 transform hover:scale-105"
                        suppressHydrationWarning
                    >
                        <FiSend className="w-5 h-5" />
                    </button>
                </form>

                {/* Test Menu Dropdown */}
                {process.env.NODE_ENV === 'development' && showTestMenu && (
                    <div className="absolute top-full right-0 mt-2 z-50 glass-panel-strong border border-cyan-400/30 rounded-lg p-2 min-w-48">
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={handleTestSpeech}
                                className="px-3 py-2 text-left text-cyan-400 hover:bg-cyan-400/10 rounded-lg transition-all duration-300 text-sm"
                            >
                                🎤 Test Speech Only
                            </button>
                            <button
                                onClick={handleTestResponse}
                                className="px-3 py-2 text-left text-purple-400 hover:bg-purple-400/10 rounded-lg transition-all duration-300 text-sm"
                            >
                                💬 Test Full Response
                            </button>
                            <div className="border-t border-cyan-400/20 mt-2 pt-2">
                                <div className="text-xs text-cyan-300/60 px-2">
                                    <div>Speaking: {isSpeaking ? 'YES' : 'NO'}</div>
                                    <div className="truncate">Text: "{currentText || 'None'}"</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Voice indicator */}
                {isListening && (
                    <div className="mt-4 flex items-center justify-center gap-2">
                        <div className="flex gap-1">
                            {Array.from({ length: 5 }, (_, i) => (
                                <div
                                    key={i}
                                    className="w-1 bg-red-400 rounded-full animate-pulse"
                                    style={{
                                        height: `${8 + Math.sin(Date.now() * 0.01 + i) * 4}px`,
                                        animationDelay: `${i * 0.1}s`,
                                    }}
                                />
                            ))}
                        </div>
                        <span className="text-red-400 text-sm font-montserrat animate-pulse">
                            Listening...
                        </span>
                    </div>
                )}
                </div>
            </div>
        </div>
    );
};
