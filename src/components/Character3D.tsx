"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';

// Emotion detection based on text content
function detectEmotion(text: string): EmotionState {
  const lowerText = text.toLowerCase();
  
  // Sad emotion keywords
  const sadKeywords = ['sad', 'sorry', 'disappointed', 'unfortunate', 'regret', 'apologize', 'failed', 'error', 'problem', 'issue', 'wrong', 'bad', 'terrible', 'awful', 'upset', 'down', 'depressed', 'unhappy'];
  
  // Happy emotion keywords
  const happyKeywords = ['happy', 'great', 'excellent', 'wonderful', 'amazing', 'fantastic', 'awesome', 'good', 'perfect', 'success', 'congratulations', 'celebrate', 'joy', 'pleased', 'delighted', 'cheerful'];
  
  // Excited emotion keywords
  const excitedKeywords = ['excited', 'wow', 'incredible', 'unbelievable', 'fantastic', 'amazing', 'awesome', 'brilliant', 'outstanding', 'spectacular', 'thrilled', 'energetic', 'enthusiastic'];
  
  // Angry emotion keywords
  const angryKeywords = ['angry', 'mad', 'furious', 'annoyed', 'frustrated', 'irritated', 'outraged', 'livid', 'enraged', 'hostile', 'aggressive'];
  
  // Calm emotion keywords
  const calmKeywords = ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'quiet', 'gentle', 'soothing', 'meditation', 'zen'];

  let emotionScores = {
    sad: 0,
    happy: 0,
    excited: 0,
    angry: 0,
    calm: 0
  };

  // Count keyword matches
  sadKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) emotionScores.sad++;
  });
  happyKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) emotionScores.happy++;
  });
  excitedKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) emotionScores.excited++;
  });
  angryKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) emotionScores.angry++;
  });
  calmKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) emotionScores.calm++;
  });

  // Find dominant emotion
  const maxScore = Math.max(...Object.values(emotionScores));
  if (maxScore === 0) {
    return { type: 'neutral', intensity: 0.5, duration: 3000 };
  }

  const dominantEmotion = Object.entries(emotionScores).find(([_, score]) => score === maxScore)?.[0] as EmotionType;
  const intensity = Math.min(1, maxScore * 0.3 + 0.4); // Scale intensity

  return {
    type: dominantEmotion || 'neutral',
    intensity,
    duration: 4000 + maxScore * 1000 // Longer duration for stronger emotions
  };
}

interface Character3DProps {
  isSpeaking: boolean;
  speakingText: string;
  modelPath?: string;
}

type EmotionType = 'neutral' | 'happy' | 'sad' | 'excited' | 'angry' | 'calm';

interface EmotionState {
  type: EmotionType;
  intensity: number;
  duration: number;
}

// Client-only particles component to avoid hydration mismatch
function ClientOnlyParticles() {
  const [isClient, setIsClient] = useState(false);
  const [particles, setParticles] = useState<Array<{
    id: number;
    size: number;
    left: number;
    top: number;
    opacity: number;
    duration: number;
    delay: number;
    color: string;
  }>>([]);

  useEffect(() => {
    setIsClient(true);
    // Generate particles only on client side
    const generatedParticles = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      left: Math.random() * 100,
      top: Math.random() * 100,
      opacity: Math.random() * 0.3 + 0.1,
      duration: 4 + Math.random() * 8,
      delay: Math.random() * 5,
      color: i % 3 === 0 ? 'bg-cyan-400' : i % 3 === 1 ? 'bg-purple-400' : 'bg-white'
    }));
    setParticles(generatedParticles);
  }, []);

  if (!isClient) {
    return null; // Don't render on server
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-5">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute rounded-full ${particle.color}`}
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            opacity: particle.opacity,
            animation: `float ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`
          }}
        />
      ))}
    </div>
  );
}

// Client-only terminal particles component
function ClientOnlyTerminalParticles() {
  const [isClient, setIsClient] = useState(false);
  const [particles, setParticles] = useState<Array<{
    id: number;
    left: number;
    top: number;
    duration: number;
    delay: number;
  }>>([]);

  useEffect(() => {
    setIsClient(true);
    // Generate particles only on client side
    const generatedParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: 3 + Math.random() * 4,
      delay: Math.random() * 2
    }));
    setParticles(generatedParticles);
  }, []);

  if (!isClient) {
    return null; // Don't render on server
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-30"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            animation: `float ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`
          }}
        />
      ))}
    </div>
  );
}

export function TerminalCharacter({ isSpeaking, speakingText }: { isSpeaking: boolean; speakingText: string }) {
  const [time, setTime] = useState(0);
  const [eyeBlink, setEyeBlink] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [audioLevels, setAudioLevels] = useState<number[]>(Array(16).fill(0));
  const [pulseIntensity, setPulseIntensity] = useState(0);
  const [energyRings, setEnergyRings] = useState<Array<{ id: number; scale: number; opacity: number }>>([]);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; vx: number; vy: number; life: number }>>([]);
  const [glitchEffect, setGlitchEffect] = useState(false);
  const [networkActivity, setNetworkActivity] = useState<Array<{ id: number; progress: number; type: 'upload' | 'download' }>>([]);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionState>({ type: 'neutral', intensity: 0.5, duration: 3000 });
  const [emotionTransition, setEmotionTransition] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  const emotionTimeoutRef = useRef<NodeJS.Timeout>(null);

  // Optimized mouse tracking with throttling
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      setMousePos({
        x: Math.max(-1, Math.min(1, (e.clientX - centerX) / (rect.width / 2))),
        y: Math.max(-1, Math.min(1, (e.clientY - centerY) / (rect.height / 2)))
      });
    }
  }, []);

  useEffect(() => {
    let throttleTimeout: NodeJS.Timeout;
    const throttledMouseMove = (e: MouseEvent) => {
      if (!throttleTimeout) {
        throttleTimeout = setTimeout(() => {
          handleMouseMove(e);
          throttleTimeout = null as any;
        }, 16); // ~60fps
      }
    };
    
    window.addEventListener('mousemove', throttledMouseMove);
    return () => {
      window.removeEventListener('mousemove', throttledMouseMove);
      if (throttleTimeout) clearTimeout(throttleTimeout);
    };
  }, [handleMouseMove]);

  // Emotion detection when speakingText changes
  useEffect(() => {
    if (speakingText && speakingText.trim()) {
      const detectedEmotion = detectEmotion(speakingText);
      setCurrentEmotion(detectedEmotion);
      setEmotionTransition(0);
      
      // Animate emotion transition
      const transitionInterval = setInterval(() => {
        setEmotionTransition(prev => {
          if (prev >= 1) {
            clearInterval(transitionInterval);
            return 1;
          }
          return prev + 0.05;
        });
      }, 50);

      // Clear previous timeout
      if (emotionTimeoutRef.current) {
        clearTimeout(emotionTimeoutRef.current);
      }

      // Reset to neutral after emotion duration
      emotionTimeoutRef.current = setTimeout(() => {
        setCurrentEmotion({ type: 'neutral', intensity: 0.5, duration: 3000 });
        setEmotionTransition(0);
      }, detectedEmotion.duration);

      return () => {
        clearInterval(transitionInterval);
      };
    }
  }, [speakingText]);

  // Enhanced animation loop with RAF
  useEffect(() => {
    let lastTime = 0;
    
    const animate = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      
      setTime(t => t + deltaTime * 0.001);
      
      // Enhanced audio visualization
      if (isSpeaking) {
        setAudioLevels(prev => prev.map((_, i) => {
          const base = Math.sin(currentTime * 0.003 + i * 0.4) * 0.4 + 0.6;
          const variation = Math.sin(currentTime * 0.008 + i * 0.2) * 0.3;
          const noise = (Math.random() - 0.5) * 0.4;
          return Math.max(0, Math.min(1, base + variation + noise));
        }));
        setPulseIntensity(Math.sin(currentTime * 0.002) * 0.3 + 0.7);
        
        // Glitch effect occasionally
        if (Math.random() < 0.002) {
          setGlitchEffect(true);
          setTimeout(() => setGlitchEffect(false), 100);
        }
      } else {
        setAudioLevels(prev => prev.map(v => v * 0.92));
        setPulseIntensity(p => p * 0.96);
      }
      
      // Update particles
      setParticles(prev => prev
        .map(p => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          life: p.life - 0.02,
          vy: p.vy + 0.1 // gravity
        }))
        .filter(p => p.life > 0)
      );
      
      // Update network activity
      setNetworkActivity(prev => prev
        .map(n => ({ ...n, progress: n.progress + 0.02 }))
        .filter(n => n.progress < 1)
      );
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isSpeaking]);

  // Enhanced eye blink with more natural timing
  useEffect(() => {
    const scheduleNextBlink = () => {
      const delay = 2000 + Math.random() * 4000; // 2-6 seconds
      setTimeout(() => {
        setEyeBlink(true);
        setTimeout(() => {
          setEyeBlink(false);
          scheduleNextBlink();
        }, 120 + Math.random() * 80); // 120-200ms blink duration
      }, delay);
    };
    
    scheduleNextBlink();
  }, []);

  // Enhanced energy rings with opacity
  useEffect(() => {
    if (isSpeaking) {
      const interval = setInterval(() => {
        setEnergyRings(prev => [
          ...prev.filter(r => r.scale < 2.5),
          { id: Date.now(), scale: 0, opacity: 1 }
        ]);
      }, 600 + Math.random() * 400);
      return () => clearInterval(interval);
    }
  }, [isSpeaking]);

  useEffect(() => {
    const interval = setInterval(() => {
      setEnergyRings(prev =>
        prev.map(r => ({
          ...r,
          scale: r.scale + 0.03,
          opacity: Math.max(0, 1 - r.scale / 2.5)
        })).filter(r => r.scale < 2.5)
      );
    }, 32); // ~30fps for smooth animation
    return () => clearInterval(interval);
  }, []);

  // Particle generation during speech
  useEffect(() => {
    if (isSpeaking) {
      const interval = setInterval(() => {
        if (Math.random() < 0.3) {
          setParticles(prev => [
            ...prev.slice(-20), // Keep max 20 particles
            {
              id: Date.now() + Math.random(),
              x: 100 + (Math.random() - 0.5) * 30, // Adjusted for new mouth position
              y: 75, // Adjusted for new mouth position
              vx: (Math.random() - 0.5) * 2,
              vy: -Math.random() * 3 - 1,
              life: 1
            }
          ]);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isSpeaking]);

  // Network activity simulation
  useEffect(() => {
    if (isSpeaking) {
      const interval = setInterval(() => {
        if (Math.random() < 0.4) {
          setNetworkActivity(prev => [
            ...prev.slice(-3),
            {
              id: Date.now(),
              progress: 0,
              type: Math.random() > 0.5 ? 'upload' : 'download'
            }
          ]);
        }
      }, 800);
      return () => clearInterval(interval);
    }
  }, [isSpeaking]);

  // Memoized calculations for performance
  const eyeOffsetX = useMemo(() => Math.max(-4, Math.min(4, mousePos.x * 4)), [mousePos.x]);
  const eyeOffsetY = useMemo(() => Math.max(-3, Math.min(3, mousePos.y * 3)), [mousePos.y]);
  
  // Enhanced eye rendering with more detail
  const renderEye = useCallback((baseX: number, baseY: number) => {
    const x = baseX + eyeOffsetX;
    const y = baseY + eyeOffsetY;
    const pupilSize = eyeBlink ? 0.2 : 1;
    const glowIntensity = isSpeaking ? pulseIntensity : 0.3;

    return (
      <g>
        {/* Enhanced eye glow with dynamic intensity */}
        <circle 
          cx={baseX} 
          cy={baseY} 
          r="12" 
          fill={`rgba(0, 255, 255, ${glowIntensity * 0.1})`} 
          className={glitchEffect ? "animate-pulse" : ""}
        />
        <circle 
          cx={baseX} 
          cy={baseY} 
          r="8" 
          fill={`rgba(0, 255, 255, ${glowIntensity * 0.2})`} 
        />
        <circle 
          cx={baseX} 
          cy={baseY} 
          r="6" 
          fill={`rgba(0, 255, 255, ${glowIntensity * 0.3})`} 
        />

        {/* Eye outer ring with animation */}
        <circle
          cx={baseX}
          cy={baseY}
          r="5.5"
          fill="none"
          stroke="#00ffff"
          strokeWidth="0.8"
          opacity={glowIntensity}
          className="transition-all duration-300"
        />
        
        {/* Inner eye ring */}
        <circle
          cx={baseX}
          cy={baseY}
          r="4.5"
          fill="none"
          stroke="#00ffff"
          strokeWidth="0.3"
          opacity="0.6"
        />

        {/* Enhanced pupil with multiple layers */}
        <circle
          cx={x}
          cy={y}
          r={3 * pupilSize}
          fill="#00ffff"
          opacity={glowIntensity}
          style={{
            filter: `drop-shadow(0 0 ${4 * glowIntensity}px #00ffff)`,
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />
        
        {/* Pupil core */}
        <circle
          cx={x}
          cy={y}
          r={2 * pupilSize}
          fill="#ffffff"
          opacity={pupilSize}
        />
        
        {/* Pupil highlight */}
        <circle
          cx={x - 0.5}
          cy={y - 0.5}
          r={0.8 * pupilSize}
          fill="#ffffff"
          opacity={0.8 * pupilSize}
        />
      </g>
    );
  }, [eyeOffsetX, eyeOffsetY, eyeBlink, isSpeaking, pulseIntensity, glitchEffect]);

  // Enhanced mouth rendering with more dynamic animation - adjusted for new head position
  const renderMouth = useCallback(() => {
    const mouthY = 70; // Adjusted for new head position
    const baseAmplitude = isSpeaking ? Math.sin(time * 8) * 2 + 4 : 1;
    const secondaryAmplitude = isSpeaking ? Math.sin(time * 12) * 1 : 0;
    const amplitude = baseAmplitude + secondaryAmplitude;
    
    const path = `M 85 ${mouthY} Q 100 ${mouthY + amplitude} 115 ${mouthY}`; // Adjusted coordinates
    const glowIntensity = isSpeaking ? pulseIntensity : 0.3;

    return (
      <g>
        {/* Enhanced mouth glow with multiple layers */}
        {isSpeaking && (
          <>
            <path
              d={path}
              fill="none"
              stroke="rgba(138, 43, 226, 0.1)"
              strokeWidth="12"
              strokeLinecap="round"
              className="animate-pulse"
            />
            <path
              d={path}
              fill="none"
              stroke="rgba(138, 43, 226, 0.2)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d={path}
              fill="none"
              stroke="rgba(138, 43, 226, 0.4)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Main mouth with enhanced styling */}
        <path
          d={path}
          fill="none"
          stroke={isSpeaking ? "#8a2be2" : "#00ffff"}
          strokeWidth="2"
          strokeLinecap="round"
          style={{
            filter: isSpeaking ? 'drop-shadow(0 0 5px #8a2be2)' : 'none',
            transition: 'all 0.2s ease-out'
          }}
        />

        {/* Enhanced mouth particles with better animation - adjusted coordinates */}
        {isSpeaking && audioLevels.slice(0, 6).map((level: number, i: number) => (
          <circle
            key={i}
            cx={88 + i * 4} // Adjusted for new mouth position
            cy={mouthY + amplitude - 3 + Math.sin(time * 10 + i) * 2}
            r={level * 2}
            fill="#8a2be2"
            opacity={level * 0.8}
            style={{
              filter: `drop-shadow(0 0 ${level * 3}px #8a2be2)`
            }}
          />
        ))}
        
        {/* Speech wave particles */}
        {particles.map((particle) => (
          <circle
            key={particle.id}
            cx={particle.x}
            cy={particle.y}
            r={particle.life * 1.5}
            fill="#8a2be2"
            opacity={particle.life * 0.6}
          />
        ))}
      </g>
    );
  }, [isSpeaking, time, pulseIntensity, audioLevels, particles]);

  return (
    <div
      ref={containerRef}
      className="relative transition-all duration-500"
      style={{
        width: '600px',
        height: '700px',
        transform: isSpeaking ? 'scale(1.02)' : 'scale(1)',
      }}
    >
        {/* Enhanced energy rings with improved animation */}
        {energyRings.map(ring => (
          <div
            key={ring.id}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{
              width: `${200 + ring.scale * 300}px`,
              height: `${200 + ring.scale * 300}px`,
              opacity: ring.opacity,
              borderColor: `rgba(138, 43, 226, ${ring.opacity})`,
              boxShadow: `0 0 ${50 * ring.opacity}px rgba(138, 43, 226, ${ring.opacity * 0.8}), 
                         inset 0 0 ${30 * ring.opacity}px rgba(138, 43, 226, ${ring.opacity * 0.3})`,
              background: `radial-gradient(circle, rgba(138, 43, 226, ${ring.opacity * 0.1}) 0%, transparent 70%)`,
              animation: isSpeaking ? `pulse 2s ease-in-out infinite` : 'none'
            }}
          />
        ))}
      
      {/* Background particles - Client Side Only */}
      <ClientOnlyTerminalParticles />

      {/* Transparent main container - no background/border */}
      <div
        className={`absolute inset-0 overflow-hidden transition-all duration-300 ${
          glitchEffect ? 'animate-pulse' : ''
        }`}
        style={{
          background: 'transparent'
        }}
      >
        {/* Removed background grid for transparency */}

        {/* Enhanced scan line effect with multiple layers */}
        <div
          className="absolute w-full h-2 opacity-40"
          style={{
            top: `${(time * 30) % 700}px`,
            background: 'linear-gradient(to right, transparent 0%, rgba(0, 255, 255, 0.8) 50%, transparent 100%)',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.6)',
            filter: 'blur(0.5px)'
          }}
        />
        <div
          className="absolute w-full h-px opacity-60"
          style={{
            top: `${(time * 30) % 700}px`,
            background: 'linear-gradient(to right, transparent 0%, #00ffff 50%, transparent 100%)',
            boxShadow: '0 0 15px rgba(0, 255, 255, 0.8)'
          }}
        />

        {/* Enhanced full character body */}
        <div className="relative z-10 flex items-center justify-center pt-2">
          <svg
            width="400"
            height="560"
            viewBox="0 0 200 280"
            className="transition-all duration-300"
            style={{
              transform: (() => {
                const emotionIntensity = currentEmotion.intensity * emotionTransition;
                switch (currentEmotion.type) {
                  case 'sad':
                    return `translateY(${3 * emotionIntensity}px) rotate(${-1 * emotionIntensity}deg)`;
                  case 'happy':
                    return `translateY(${-2 * emotionIntensity}px) scale(${1 + 0.02 * emotionIntensity})`;
                  case 'excited':
                    return `translateY(${Math.sin(time * 4) * 2 * emotionIntensity}px) scale(${1 + 0.05 * emotionIntensity})`;
                  case 'angry':
                    return `translateX(${Math.sin(time * 8) * 1 * emotionIntensity}px) scale(${1 + 0.03 * emotionIntensity})`;
                  case 'calm':
                    return `translateY(${-1 * emotionIntensity}px)`;
                  default:
                    return 'none';
                }
              })()
            }}
          >
            {/* Enhanced head outline with multiple layers */}
            <circle
              cx="100"
              cy="60"
              r="35"
              fill="rgba(0, 0, 0, 0.3)"
              stroke={(() => {
                const emotionIntensity = currentEmotion.intensity * emotionTransition;
                const baseOpacity = 0.6 + pulseIntensity * 0.4;
                
                switch (currentEmotion.type) {
                  case 'sad':
                    return `rgba(100, 150, 255, ${baseOpacity * (1 - 0.3 * emotionIntensity)})`;
                  case 'happy':
                    return `rgba(255, 255, 100, ${baseOpacity * (1 + 0.2 * emotionIntensity)})`;
                  case 'excited':
                    return `rgba(255, 100, 255, ${baseOpacity * (1 + 0.4 * emotionIntensity)})`;
                  case 'angry':
                    return `rgba(255, 100, 100, ${baseOpacity * (1 + 0.3 * emotionIntensity)})`;
                  case 'calm':
                    return `rgba(100, 255, 200, ${baseOpacity * (1 + 0.1 * emotionIntensity)})`;
                  default:
                    return `rgba(0, 255, 255, ${baseOpacity})`;
                }
              })()}
              strokeWidth="2"
              style={{
                filter: (() => {
                  const emotionIntensity = currentEmotion.intensity * emotionTransition;
                  const baseGlow = 15 + pulseIntensity * 10;
                  
                  switch (currentEmotion.type) {
                    case 'sad':
                      return `drop-shadow(0 0 ${baseGlow}px rgba(100, 150, 255, ${0.5 * (1 - 0.2 * emotionIntensity)}))`;
                    case 'happy':
                      return `drop-shadow(0 0 ${baseGlow + 5 * emotionIntensity}px rgba(255, 255, 100, 0.6))`;
                    case 'excited':
                      return `drop-shadow(0 0 ${baseGlow + 10 * emotionIntensity}px rgba(255, 100, 255, 0.7))`;
                    case 'angry':
                      return `drop-shadow(0 0 ${baseGlow + 8 * emotionIntensity}px rgba(255, 100, 100, 0.6))`;
                    case 'calm':
                      return `drop-shadow(0 0 ${baseGlow}px rgba(100, 255, 200, 0.4))`;
                    default:
                      return `drop-shadow(0 0 ${baseGlow}px rgba(0, 255, 255, 0.5))`;
                  }
                })(),
                transform: glitchEffect ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.2s ease-out'
              }}
            />
            
            {/* Multiple inner circles for depth */}
            <circle
              cx="100"
              cy="60"
              r="32"
              fill="none"
              stroke="#00ffff"
              strokeWidth="0.8"
              opacity={0.4 + pulseIntensity * 0.3}
            />
            <circle
              cx="100"
              cy="60"
              r="29"
              fill="none"
              stroke="#00ffff"
              strokeWidth="0.4"
              opacity="0.2"
            />

            {/* Enhanced eyes - adjusted for new head position */}
            {renderEye(88, 55)}
            {renderEye(112, 55)}

            {/* Enhanced mouth - adjusted for new head position */}
            {renderMouth()}

            {/* Enhanced facial details - adjusted for new head position */}
            <path
              d="M 78 45 Q 85 38 92 45"
              fill="none"
              stroke={`rgba(0, 255, 255, ${0.6 + pulseIntensity * 0.2})`}
              strokeWidth="1.2"
              opacity="0.7"
              style={{
                filter: 'drop-shadow(0 0 3px rgba(0, 255, 255, 0.3))'
              }}
            />
            <path
              d="M 108 45 Q 115 38 122 45"
              fill="none"
              stroke={`rgba(0, 255, 255, ${0.6 + pulseIntensity * 0.2})`}
              strokeWidth="1.2"
              opacity="0.7"
              style={{
                filter: 'drop-shadow(0 0 3px rgba(0, 255, 255, 0.3))'
              }}
            />
            
            {/* Neural network pattern on head */}
            <g opacity={isSpeaking ? 0.4 : 0.1}>
              <line x1="80" y1="50" x2="88" y2="55" stroke="#00ffff" strokeWidth="0.5" />
              <line x1="112" y1="55" x2="120" y2="50" stroke="#00ffff" strokeWidth="0.5" />
              <line x1="95" y1="45" x2="105" y2="45" stroke="#00ffff" strokeWidth="0.5" />
              <circle cx="80" cy="50" r="1" fill="#00ffff" />
              <circle cx="120" cy="50" r="1" fill="#00ffff" />
              <circle cx="100" cy="45" r="1" fill="#00ffff" />
            </g>

            {/* NECK */}
            <rect
              x="95"
              y="95"
              width="10"
              height="15"
              fill="none"
              stroke={`rgba(0, 255, 255, ${0.5 + pulseIntensity * 0.3})`}
              strokeWidth="1.5"
              rx="2"
              style={{
                filter: 'drop-shadow(0 0 5px rgba(0, 255, 255, 0.3))'
              }}
            />

            {/* TORSO/CHEST */}
            <ellipse
              cx="100"
              cy="140"
              rx="30"
              ry="35"
              fill="rgba(0, 0, 0, 0.2)"
              stroke={`rgba(0, 255, 255, ${0.6 + pulseIntensity * 0.4})`}
              strokeWidth="2"
              style={{
                filter: `drop-shadow(0 0 ${10 + pulseIntensity * 8}px rgba(0, 255, 255, 0.4))`,
                transform: isSpeaking ? `scale(${1 + pulseIntensity * 0.05})` : 'scale(1)',
                transition: 'all 0.3s ease-out'
              }}
            />

            {/* Chest details - circuit pattern */}
            <g opacity={0.6}>
              <circle cx="100" cy="130" r="8" fill="none" stroke="#00ffff" strokeWidth="1" opacity="0.5" />
              <circle cx="100" cy="130" r="4" fill="#00ffff" opacity={isSpeaking ? pulseIntensity : 0.3} />
              <line x1="85" y1="140" x2="115" y2="140" stroke="#00ffff" strokeWidth="0.8" opacity="0.4" />
              <line x1="100" y1="125" x2="100" y2="155" stroke="#00ffff" strokeWidth="0.8" opacity="0.4" />
            </g>

            {/* LEFT ARM */}
            <g style={{
              transform: (() => {
                const baseRotation = Math.sin(time * 3) * 8; // Continuous animation
                const emotionIntensity = currentEmotion.intensity * emotionTransition;

                switch (currentEmotion.type) {
                  case 'sad':
                    return `rotate(${baseRotation - 20 * emotionIntensity}deg) translateY(${8 * emotionIntensity}px) scale(${1 - 0.05 * emotionIntensity})`;
                  case 'happy':
                    return `rotate(${baseRotation + Math.sin(time * 4) * 12 * emotionIntensity}deg) translateY(${-3 * emotionIntensity}px) translateX(${Math.sin(time * 6) * 2 * emotionIntensity}px)`;
                  case 'excited':
                    return `rotate(${baseRotation + Math.sin(time * 6) * 20 * emotionIntensity}deg) scale(${1 + 0.15 * emotionIntensity}) translateY(${Math.sin(time * 8) * 5 * emotionIntensity}px)`;
                  case 'angry':
                    return `rotate(${baseRotation + Math.sin(time * 8) * 5 * emotionIntensity}deg) translateX(${Math.sin(time * 10) * 3 * emotionIntensity}px) translateY(${Math.sin(time * 12) * 2 * emotionIntensity}px)`;
                  case 'calm':
                    return `rotate(${baseRotation * 0.3}deg) translateY(${-1 * emotionIntensity}px)`;
                  default:
                    return `rotate(${baseRotation}deg)`;
                }
              })(),
              transformOrigin: '75px 120px',
              transition: 'all 0.2s ease-out'
            }}>
              {/* Upper arm */}
              <line
                x1="75"
                y1="120"
                x2="50"
                y2="160"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Lower arm */}
              <line
                x1="50"
                y1="160"
                x2="35"
                y2="190"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="3"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Left hand */}
              <circle
                cx="35"
                cy="190"
                r="6"
                fill="rgba(0, 255, 255, 0.3)"
                stroke="#00ffff"
                strokeWidth="1.5"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(0, 255, 255, 0.5))'
                }}
              />
              {/* Fingers */}
              <g opacity="0.8">
                <line x1="32" y1="185" x2="28" y2="180" stroke="#00ffff" strokeWidth="1" strokeLinecap="round" />
                <line x1="35" y1="184" x2="35" y2="178" stroke="#00ffff" strokeWidth="1" strokeLinecap="round" />
                <line x1="38" y1="185" x2="42" y2="180" stroke="#00ffff" strokeWidth="1" strokeLinecap="round" />
              </g>
            </g>

            {/* RIGHT ARM */}
            <g style={{
              transform: (() => {
                const baseRotation = Math.sin(time * 3 + Math.PI) * 8; // Continuous animation
                const emotionIntensity = currentEmotion.intensity * emotionTransition;

                switch (currentEmotion.type) {
                  case 'sad':
                    return `rotate(${baseRotation + 20 * emotionIntensity}deg) translateY(${8 * emotionIntensity}px) scale(${1 - 0.05 * emotionIntensity})`;
                  case 'happy':
                    return `rotate(${baseRotation + Math.sin(time * 4 + Math.PI) * 12 * emotionIntensity}deg) translateY(${-3 * emotionIntensity}px) translateX(${Math.sin(time * 6 + Math.PI) * 2 * emotionIntensity}px)`;
                  case 'excited':
                    return `rotate(${baseRotation + Math.sin(time * 6 + Math.PI) * 20 * emotionIntensity}deg) scale(${1 + 0.15 * emotionIntensity}) translateY(${Math.sin(time * 8 + Math.PI) * 5 * emotionIntensity}px)`;
                  case 'angry':
                    return `rotate(${baseRotation + Math.sin(time * 8 + Math.PI) * 5 * emotionIntensity}deg) translateX(${Math.sin(time * 10 + Math.PI) * 3 * emotionIntensity}px) translateY(${Math.sin(time * 12 + Math.PI) * 2 * emotionIntensity}px)`;
                  case 'calm':
                    return `rotate(${baseRotation * 0.3}deg) translateY(${-1 * emotionIntensity}px)`;
                  default:
                    return `rotate(${baseRotation}deg)`;
                }
              })(),
              transformOrigin: '125px 120px',
              transition: 'all 0.2s ease-out'
            }}>
              {/* Upper arm */}
              <line
                x1="125"
                y1="120"
                x2="150"
                y2="160"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Lower arm */}
              <line
                x1="150"
                y1="160"
                x2="165"
                y2="190"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="3"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Right hand */}
              <circle
                cx="165"
                cy="190"
                r="6"
                fill="rgba(0, 255, 255, 0.3)"
                stroke="#00ffff"
                strokeWidth="1.5"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(0, 255, 255, 0.5))'
                }}
              />
              {/* Fingers */}
              <g opacity="0.8">
                <line x1="162" y1="185" x2="158" y2="180" stroke="#00ffff" strokeWidth="1" strokeLinecap="round" />
                <line x1="165" y1="184" x2="165" y2="178" stroke="#00ffff" strokeWidth="1" strokeLinecap="round" />
                <line x1="168" y1="185" x2="172" y2="180" stroke="#00ffff" strokeWidth="1" strokeLinecap="round" />
              </g>
            </g>

            {/* WAIST/PELVIS */}
            <ellipse
              cx="100"
              cy="185"
              rx="20"
              ry="12"
              fill="none"
              stroke={`rgba(0, 255, 255, ${0.5 + pulseIntensity * 0.3})`}
              strokeWidth="1.5"
              style={{
                filter: 'drop-shadow(0 0 5px rgba(0, 255, 255, 0.3))'
              }}
            />

            {/* LEFT LEG */}
            <g style={{
              transform: (() => {
                const walkCycle = Math.sin(time * 4) * 8; // Continuous walking cycle
                const emotionIntensity = currentEmotion.intensity * emotionTransition;

                switch (currentEmotion.type) {
                  case 'sad':
                    return `rotate(${walkCycle + 5 * emotionIntensity}deg) translateY(${3 * emotionIntensity}px) translateX(${Math.sin(time * 2) * 2 * emotionIntensity}px)`;
                  case 'happy':
                    return `rotate(${walkCycle + Math.sin(time * 3) * 6 * emotionIntensity}deg) translateY(${Math.sin(time * 5) * 4 * emotionIntensity}px) translateX(${Math.sin(time * 3) * 3 * emotionIntensity}px)`;
                  case 'excited':
                    return `rotate(${walkCycle + Math.sin(time * 4) * 10 * emotionIntensity}deg) translateY(${Math.sin(time * 6) * 6 * emotionIntensity}px) translateX(${Math.sin(time * 5) * 5 * emotionIntensity}px)`;
                  case 'angry':
                    return `rotate(${walkCycle + Math.sin(time * 7) * 4 * emotionIntensity}deg) translateX(${Math.sin(time * 9) * 2 * emotionIntensity}px) translateY(${Math.sin(time * 8) * 2 * emotionIntensity}px)`;
                  case 'calm':
                    return `rotate(${walkCycle * 0.5}deg) translateY(${Math.sin(time * 2) * 1 * emotionIntensity}px)`;
                  default:
                    return `rotate(${walkCycle}deg) translateX(${Math.sin(time * 3) * 2}px)`;
                }
              })(),
              transformOrigin: '85px 200px',
              transition: 'all 0.3s ease-out'
            }}>
              {/* Upper leg */}
              <line
                x1="85"
                y1="200"
                x2="80"
                y2="240"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="5"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Lower leg */}
              <line
                x1="80"
                y1="240"
                x2="75"
                y2="270"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Left foot */}
              <ellipse
                cx="75"
                cy="275"
                rx="12"
                ry="4"
                fill="rgba(0, 255, 255, 0.3)"
                stroke="#00ffff"
                strokeWidth="1.5"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(0, 255, 255, 0.5))'
                }}
              />
            </g>

            {/* RIGHT LEG */}
            <g style={{
              transform: (() => {
                const walkCycle = Math.sin(time * 4 + Math.PI) * 8; // Opposite walking cycle
                const emotionIntensity = currentEmotion.intensity * emotionTransition;

                switch (currentEmotion.type) {
                  case 'sad':
                    return `rotate(${walkCycle - 5 * emotionIntensity}deg) translateY(${3 * emotionIntensity}px) translateX(${Math.sin(time * 2 + Math.PI) * 2 * emotionIntensity}px)`;
                  case 'happy':
                    return `rotate(${walkCycle + Math.sin(time * 3 + Math.PI) * 6 * emotionIntensity}deg) translateY(${Math.sin(time * 5 + Math.PI) * 4 * emotionIntensity}px) translateX(${Math.sin(time * 3 + Math.PI) * 3 * emotionIntensity}px)`;
                  case 'excited':
                    return `rotate(${walkCycle + Math.sin(time * 4 + Math.PI) * 10 * emotionIntensity}deg) translateY(${Math.sin(time * 6 + Math.PI) * 6 * emotionIntensity}px) translateX(${Math.sin(time * 5 + Math.PI) * 5 * emotionIntensity}px)`;
                  case 'angry':
                    return `rotate(${walkCycle + Math.sin(time * 7 + Math.PI) * 4 * emotionIntensity}deg) translateX(${Math.sin(time * 9 + Math.PI) * 2 * emotionIntensity}px) translateY(${Math.sin(time * 8 + Math.PI) * 2 * emotionIntensity}px)`;
                  case 'calm':
                    return `rotate(${walkCycle * 0.5}deg) translateY(${Math.sin(time * 2 + Math.PI) * 1 * emotionIntensity}px)`;
                  default:
                    return `rotate(${walkCycle}deg) translateX(${Math.sin(time * 3 + Math.PI) * 2}px)`;
                }
              })(),
              transformOrigin: '115px 200px',
              transition: 'all 0.3s ease-out'
            }}>
              {/* Upper leg */}
              <line
                x1="115"
                y1="200"
                x2="120"
                y2="240"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="5"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Lower leg */}
              <line
                x1="120"
                y1="240"
                x2="125"
                y2="270"
                stroke={`rgba(0, 255, 255, ${0.7 + pulseIntensity * 0.3})`}
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.4))'
                }}
              />
              {/* Right foot */}
              <ellipse
                cx="125"
                cy="275"
                rx="12"
                ry="4"
                fill="rgba(0, 255, 255, 0.3)"
                stroke="#00ffff"
                strokeWidth="1.5"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(0, 255, 255, 0.5))'
                }}
              />
            </g>

            {/* ENERGY CORE - central power source */}
            <g opacity={isSpeaking ? 0.9 : 0.5}>
              <circle
                cx="100"
                cy="130"
                r="12"
                fill="none"
                stroke="#8a2be2"
                strokeWidth="2"
                opacity={0.6 + pulseIntensity * 0.4}
                style={{
                  filter: `drop-shadow(0 0 ${15 + pulseIntensity * 10}px rgba(138, 43, 226, 0.6))`,
                  transform: `scale(${1 + pulseIntensity * 0.2})`,
                  transition: 'all 0.2s ease-out'
                }}
              />
              <circle
                cx="100"
                cy="130"
                r="6"
                fill={`rgba(138, 43, 226, ${0.4 + pulseIntensity * 0.4})`}
                style={{
                  filter: 'drop-shadow(0 0 10px rgba(138, 43, 226, 0.8))'
                }}
              />
            </g>

            {/* JOINT INDICATORS */}
            <g opacity="0.7">
              {/* Shoulder joints */}
              <circle cx="75" cy="120" r="3" fill="none" stroke="#00ffff" strokeWidth="1" />
              <circle cx="125" cy="120" r="3" fill="none" stroke="#00ffff" strokeWidth="1" />
              {/* Elbow joints */}
              <circle cx="50" cy="160" r="2" fill="#00ffff" opacity="0.6" />
              <circle cx="150" cy="160" r="2" fill="#00ffff" opacity="0.6" />
              {/* Hip joints */}
              <circle cx="85" cy="200" r="3" fill="none" stroke="#00ffff" strokeWidth="1" />
              <circle cx="115" cy="200" r="3" fill="none" stroke="#00ffff" strokeWidth="1" />
              {/* Knee joints */}
              <circle cx="80" cy="240" r="2" fill="#00ffff" opacity="0.6" />
              <circle cx="120" cy="240" r="2" fill="#00ffff" opacity="0.6" />
            </g>
          </svg>
        </div>

        {/* Character focus - no UI elements */}
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-10px) rotate(120deg); }
          66% { transform: translateY(5px) rotate(240deg); }
        }
        
        @keyframes glitch {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-2px); }
          40% { transform: translateX(2px); }
          60% { transform: translateX(-1px); }
          80% { transform: translateX(1px); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        
        .animate-glitch {
          animation: glitch 0.3s ease-in-out;
        }
        
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.4), transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
        
        .animate-breathe {
          animation: breathe 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export function Character3D({ isSpeaking, speakingText, modelPath }: Character3DProps) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-950 to-black p-8">
      <TerminalCharacter
        isSpeaking={isSpeaking}
        speakingText={speakingText}
      />
    </div>
  );
}

// New component for the aesthetic chat layout with full-screen character
export function Character3DChatLayout({ isSpeaking, speakingText, userText, aiText }: {
  isSpeaking: boolean;
  speakingText: string;
  userText?: string;
  aiText?: string;
}) {
  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 overflow-hidden">
      {/* Full-Screen Character as Main Element */}
      <div className="absolute inset-0 flex items-center justify-center z-0">
        <div className="scale-110 opacity-90">
          <TerminalCharacter
            isSpeaking={isSpeaking}
            speakingText={speakingText}
          />
        </div>
      </div>
      
      {/* Floating Text Overlays */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {/* Left Side - User Text (Character's Left) */}
        <div className="absolute left-8 top-1/2 -translate-y-1/2 max-w-sm">
          <div className="pointer-events-auto">
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                <h3 className="text-cyan-400 font-mono text-xs tracking-wider uppercase">User</h3>
              </div>
              <div className="bg-black/60 backdrop-blur-md border border-cyan-500/30 rounded-lg p-4 shadow-lg shadow-cyan-500/20">
                <p className="text-white text-base leading-relaxed">
                  {userText || "Your message will appear here..."}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Side - AI Text (Character's Right) */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 max-w-sm">
          <div className="pointer-events-auto">
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2 justify-end">
                <h3 className="text-purple-400 font-mono text-xs tracking-wider uppercase">AI Assistant</h3>
                <div className={`w-2 h-2 rounded-full ${
                  isSpeaking ? 'bg-purple-400 animate-pulse' : 'bg-purple-400/50'
                }`}></div>
              </div>
              <div className={`bg-black/60 backdrop-blur-md border border-purple-500/30 rounded-lg p-4 shadow-lg transition-all duration-300 ${
                isSpeaking ? 'shadow-purple-500/30 border-purple-500/50' : 'shadow-purple-500/20'
              }`}>
                <p className="text-white text-base leading-relaxed text-right">
                  {aiText || speakingText || "AI response will appear here..."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Enhanced Ambient Effects */}
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-cyan-500/20 blur-sm"></div>
      <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500/20 via-cyan-500/20 to-purple-500/20 blur-sm"></div>
      
      {/* Enhanced Floating Particles - Client Side Only */}
      <ClientOnlyParticles />
      
      {/* Character Glow Effect */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-1">
        <div className={`w-96 h-96 rounded-full transition-all duration-1000 ${
          isSpeaking 
            ? 'bg-gradient-radial from-purple-500/10 via-cyan-500/5 to-transparent' 
            : 'bg-gradient-radial from-cyan-500/5 via-purple-500/3 to-transparent'
        }`} style={{
          filter: 'blur(40px)',
          transform: `scale(${isSpeaking ? 1.2 : 1})`
        }}></div>
      </div>
    </div>
  );
}

export function Character3DCanvas({ isSpeaking, speakingText, modelPath }: Character3DProps) {
  return (
    <div className="fixed top-4 right-4 pointer-events-none z-50">
      <TerminalCharacter
        isSpeaking={isSpeaking}
        speakingText={speakingText}
      />
    </div>
  );
}