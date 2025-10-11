"use client";
import { useEffect, useState } from 'react';

interface AICoreOrbProps {
  isSpeaking: boolean;
  isListening: boolean;
}

export const AICoreOrb = ({ isSpeaking, isListening }: AICoreOrbProps) => {
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulsePhase(prev => (prev + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex items-center justify-center max-w-sm max-h-sm">
      {/* Outer rotating rings */}
      <div className="absolute w-72 h-72 lg:w-96 lg:h-96">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-full border border-cyan-400/30"
            style={{
              animation: `pulse-ring ${3 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
              transform: `scale(${1 + i * 0.15})`,
            }}
          />
        ))}
      </div>

      {/* Voice wave ripples when speaking */}
      {isSpeaking && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={`wave-${i}`}
              className="absolute w-60 h-60 lg:w-80 lg:h-80 rounded-full border-2 border-cyan-400/40"
              style={{
                animation: `ripple 2s ease-out infinite`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </>
      )}

      {/* Main orb container */}
      <div className="relative w-48 h-48 lg:w-64 lg:h-64 flex items-center justify-center">
        {/* Glow effect */}
        <div 
          className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 blur-3xl opacity-60"
          style={{
            animation: 'breathe 3s ease-in-out infinite',
          }}
        />

        {/* Core orb */}
        <div 
          className={`relative w-36 h-36 lg:w-48 lg:h-48 rounded-full bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-600 flex items-center justify-center shadow-2xl transition-all duration-500 ${
            isSpeaking ? 'glow-cyan-strong scale-110' : 'glow-cyan'
          }`}
          style={{
            animation: 'breathe 4s ease-in-out infinite',
          }}
        >
          {/* Inner glow */}
          <div className="absolute inset-3 lg:inset-4 rounded-full bg-gradient-to-br from-cyan-300 to-blue-400 opacity-60 blur-xl" />
          
          {/* Center core */}
          <div className="relative w-24 h-24 lg:w-32 lg:h-32 rounded-full bg-gradient-to-br from-white to-cyan-200 flex items-center justify-center">
            <div className="w-18 h-18 lg:w-24 lg:h-24 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              {/* Animated center dot */}
              <div 
                className="w-8 h-8 lg:w-12 lg:h-12 rounded-full bg-white"
                style={{
                  opacity: 0.3 + Math.sin(pulsePhase * Math.PI / 180) * 0.3,
                  transform: `scale(${0.8 + Math.sin(pulsePhase * Math.PI / 180) * 0.2})`,
                }}
              />
            </div>
          </div>

          {/* Listening indicator */}
          {isListening && (
            <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-pulse" />
          )}
        </div>

        {/* Particle effects around orb */}
        {isSpeaking && (
          <div className="absolute inset-0">
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * 30) + pulsePhase;
              const radius = 120;
              const x = Math.cos(angle * Math.PI / 180) * radius;
              const y = Math.sin(angle * Math.PI / 180) * radius;
              
              return (
                <div
                  key={`particle-${i}`}
                  className="absolute w-2 h-2 rounded-full bg-cyan-400"
                  style={{
                    left: '50%',
                    top: '50%',
                    transform: `translate(${x}px, ${y}px)`,
                    opacity: 0.3 + Math.sin((pulsePhase + i * 30) * Math.PI / 180) * 0.3,
                    boxShadow: '0 0 10px rgba(0, 217, 255, 0.8)',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Status text below orb */}
      <div className="absolute -bottom-16 text-center">
        <p className="text-cyan-400 font-orbitron text-lg text-glow">
          {isSpeaking ? '⚡ TRANSMITTING' : isListening ? '🎤 LISTENING' : '◇ STANDBY'}
        </p>
      </div>
    </div>
  );
};
