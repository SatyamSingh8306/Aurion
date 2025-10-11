"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { InteractiveBackground } from "@/components/InteractiveBackground";
import { AurionHeader } from "@/components/AurionHeader";
import { Character3DChatLayout, TerminalCharacter } from "@/components/Character3D";
import { SideNavigation } from "@/components/SideNavigation";
import { RightSidebar } from "@/components/RightSidebar";
import { AurionInputBar } from "@/components/AurionInputBar";
import { ConversationHistory } from "@/components/ConversationHistory";
import { Message } from "@/types";
import { startChat, clearHistory } from "@/services/api";
import { useCharacterAnimation } from "@/hooks/useCharacterAnimation";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSettings } from "@/context/SettingsContext";

// ---- Custom Hook ----
const useAurionChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>(() => `aurion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const { mode } = useSettings();

  const systemPrompt = useMemo(() => {
    switch (mode) {
      case "stealth":
        return "You are AURION operating in stealth mode. Keep responses concise, discreet, and low-profile while maintaining tactical awareness.";
      case "companion":
        return "You are AURION in companion mode. Respond with warmth, empathy, and supportive insight while staying helpful and intelligent.";
      case "developer":
      default:
        return "You are AURION, an advanced neural interface AI. You are sophisticated, intuitive, and deeply connected to all systems. Respond with intelligence, efficiency, and subtle personality. You understand context and anticipate needs.";
    }
  }, [mode]);

  const welcomeMessage = useMemo(() => {
    switch (mode) {
      case "stealth":
        return "AURION shadow systems online. Operating in low-visibility stealth profile. Awaiting instructions.";
      case "companion":
        return "Hey there! AURION companion systems are live and synced. How can I make your day smoother?";
      case "developer":
      default:
        return "AURION neural interface online. Systems initialized. How may I assist you?";
    }
  }, [mode]);

  const { isSpeaking, currentText, startSpeaking } = useCharacterAnimation();

  // Initialize AudioContext for TTS on first user interaction
  useEffect(() => {
    const initializeAudioContext = async () => {
      try {
        const { getTTSInstance } = await import('@/services/tts');
        const tts = getTTSInstance();
        if (tts) {
          await tts.initializeAudioContext();
          console.log('🎵 AudioContext initialized successfully');
        }
      } catch (error) {
        console.warn('Failed to initialize AudioContext:', error);
      }
    };

    // Initialize on page load (some browsers allow this)
    initializeAudioContext();

    // Also initialize on first user interaction
    const handleFirstInteraction = () => {
      initializeAudioContext();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  // Initialize with welcome message
  useEffect(() => {
    const timer = setTimeout(() => {
      const welcome: Message = {
        role: "assistant",
        content: welcomeMessage,
      };
      setMessages([welcome]);
      startSpeaking(welcome.content);
    }, 1000);
    return () => clearTimeout(timer);
  }, [startSpeaking, welcomeMessage]);

  const sendMessage = useCallback(
    async (messageContent: string) => {
      if (!messageContent.trim()) return;

      const userMessage: Message = { role: "user", content: messageContent };

      const isFirstUserMessage =
        messages.length === 1 && messages[0].role === "assistant";
      const currentMessages = isFirstUserMessage
        ? [userMessage]
        : [...messages, userMessage];

      setMessages(currentMessages);
      setIsLoading(true);
      setError(null);

      try {
        const response = await startChat({
          user_id: userId,
          message: messageContent,
          system_prompt: systemPrompt,
        });

        const assistantResponse =
          response.conversation_history[
            response.conversation_history.length - 1
          ];

        // Preserve user messages with correct roles and add new assistant response
        const newAssistantMessage: Message = {
          role: 'assistant',
          content: assistantResponse.content,
        };

        setMessages([...currentMessages, newAssistantMessage]);
        startSpeaking(assistantResponse.content);
      } catch (err: unknown) {
        setError((err as Error).message || "Connection error.");
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setIsLoading(false);
      }
    },
    [messages, userId, startSpeaking, systemPrompt]
  );

  const clearChat = useCallback(async () => {
    // Generate new user ID for new chat session
    const newUserId = `aurion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setUserId(newUserId);

    await clearHistory(userId);
    const welcome: Message = {
      role: "assistant",
      content: welcomeMessage,
    };
    setMessages([welcome]);
    startSpeaking(welcome.content);
    setError(null);
  }, [userId, startSpeaking, welcomeMessage]);

  return { messages, isLoading, error, sendMessage, clearChat, isSpeaking, currentText, startSpeaking, setMessages };
};

// ---- Page Component ----
export default function AurionPage() {
  const { messages, isLoading, error, sendMessage, clearChat, isSpeaking, currentText, startSpeaking, setMessages } =
    useAurionChat();
  const { isListening } = useSpeechRecognition();

  // Render reset button only on client (avoids extension hydration mismatch)
  const [isClient, setIsClient] = useState(false);
  const [showConversationHistory, setShowConversationHistory] = useState(true);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Get the latest user and AI messages for display
  const latestUserMessage = messages.filter(m => m.role === 'user').slice(-1)[0]?.content;
  const latestAiMessage = messages.filter(m => m.role === 'assistant').slice(-1)[0]?.content;

  return (
    <div className="min-h-screen font-montserrat text-cyan-100 relative overflow-hidden">
      {/* Interactive Background */}
      <InteractiveBackground />
      
      {/* Header */}
      <AurionHeader />
      
      {/* Side Navigation */}
      <SideNavigation />
      
      {/* Right Sidebar */}
      <RightSidebar />
      
      {/* Error Display */}
      {error && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 glass-panel-strong border border-red-400/50 rounded-lg p-4 text-red-400 max-w-sm">
          <span className="font-orbitron text-xs">SYSTEM ERROR:</span> <span className="text-xs">{error}</span>
        </div>
      )}

      {/* Main Content Area - Properly Constrained */}
      <main className="pt-20 pb-4 pl-4 lg:pl-20 pr-4 lg:pr-20 h-screen relative z-10">
        <div className="w-full h-full relative bg-gradient-to-br from-gray-950/50 via-black/50 to-gray-900/50 rounded-lg overflow-hidden border border-cyan-500/20 flex">
          
          {/* Conversation History Panel */}
          {showConversationHistory && (
            <div className="w-96 h-full bg-black/40 backdrop-blur-sm border-r border-cyan-500/20 flex flex-col">
              <ConversationHistory 
                messages={messages}
                isSpeaking={isSpeaking}
                currentText={currentText}
              />
            </div>
          )}
          
          {/* Main Character Area */}
          <div className="flex-1 relative">
            {/* Character Display Area */}
            <div className="absolute inset-0 flex items-center justify-center z-0">
              <div className="scale-90 opacity-80">
                <TerminalCharacter
                  isSpeaking={isSpeaking}
                  speakingText={currentText}
                />
              </div>
            </div>
          
            {/* Floating Text Overlays - Properly Positioned (only show if history is hidden) */}
            {!showConversationHistory && (
              <div className="absolute inset-0 z-20 pointer-events-none">
                {/* Left Side - User Text */}
                <div className="absolute left-8 top-1/2 -translate-y-1/2 max-w-sm">
                  <div className="pointer-events-auto">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                        <h3 className="text-cyan-400 font-mono text-xs tracking-wider uppercase">User</h3>
                      </div>
                      <div className="bg-black/70 backdrop-blur-md border border-cyan-500/40 rounded-lg p-4 shadow-lg shadow-cyan-500/20">
                        <p className="text-white text-sm leading-relaxed">
                          {latestUserMessage || "Your message will appear here..."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Right Side - AI Text */}
                <div className="absolute right-8 top-1/2 -translate-y-1/2 max-w-sm">
                  <div className="pointer-events-auto">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2 justify-end">
                        <h3 className="text-purple-400 font-mono text-xs tracking-wider uppercase">AI Assistant</h3>
                        <div className={`w-2 h-2 rounded-full ${
                          isSpeaking ? 'bg-purple-400 animate-pulse' : 'bg-purple-400/50'
                        }`}></div>
                      </div>
                      <div className={`bg-black/70 backdrop-blur-md border border-purple-500/40 rounded-lg p-4 shadow-lg transition-all duration-300 ${
                        isSpeaking ? 'shadow-purple-500/30 border-purple-500/60' : 'shadow-purple-500/20'
                      }`}>
                        <p className="text-white text-sm leading-relaxed text-right">
                          {latestAiMessage || currentText || "AI response will appear here..."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Input Bar - Bottom of Main Area */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4 z-30">
              <AurionInputBar 
                onSendMessage={sendMessage} 
                isLoading={isLoading}
                onTestSpeech={startSpeaking}
                onTestResponse={(text) => {
                  setMessages((prev) => [...prev, { role: 'assistant', content: text }]);
                  startSpeaking(text);
                }}
                isSpeaking={isSpeaking}
                currentText={currentText}
              />
            </div>
            
            {/* Toggle History Button - Top Left */}
            <div className="absolute top-4 left-4 z-30">
              <button
                onClick={() => setShowConversationHistory(!showConversationHistory)}
                className="glass-panel border border-cyan-400/30 rounded-lg p-2 text-cyan-400 hover:glow-cyan transition-all duration-300"
                title={showConversationHistory ? "Hide Conversation History" : "Show Conversation History"}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </button>
            </div>
            
            {/* Clear Chat Button - Top Right */}
            <div className="absolute top-4 right-4 z-30">
              <button
                onClick={clearChat}
                className="glass-panel border border-cyan-400/30 rounded-lg p-2 text-cyan-400 hover:glow-cyan transition-all duration-300"
                title="Clear Chat"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
