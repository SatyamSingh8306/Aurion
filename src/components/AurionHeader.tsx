"use client";
import { useState, useEffect, useMemo } from 'react';
import { FiSettings, FiUser } from 'react-icons/fi';
import { SettingsPanel } from './SettingsPanel';
import { useSettings } from '@/context/SettingsContext';

export const AurionHeader = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSettings, setShowSettings] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { mode, theme } = useSettings();

  useEffect(() => {
    setIsClient(true);
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const displayLabels = useMemo(() => {
    const modeMap: Record<typeof mode, string> = {
      developer: 'Developer',
      stealth: 'Stealth',
      companion: 'Companion'
    };
    const themeMap: Record<typeof theme, string> = {
      aurion: 'Aurion Core',
      stealth: 'Stealth Shadow',
      solar: 'Solar Flare'
    };
    return {
      mode: modeMap[mode] ?? 'Developer',
      theme: themeMap[theme] ?? 'Aurion Core'
    };
  }, [mode, theme]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-panel-strong border-b border-cyan-400/30">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Logo & Name */}
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center glow-cyan">
              <span className="text-xl font-bold text-white font-orbitron">🧠</span>
            </div>
            <div className="absolute inset-0 rounded-full bg-cyan-400/30 animate-ping" style={{ animationDuration: '2s' }}></div>
          </div>
          <div>
            <h1 className="text-2xl font-bold font-orbitron text-cyan-400 text-glow tracking-wider">
              AURION
            </h1>
            <p className="text-xs text-cyan-300/60 font-montserrat">Neural Interface v4.2.0</p>
          </div>
        </div>

        {/* Clock & Date */}
        <div className="flex flex-col items-center">
          <div className="text-3xl font-orbitron text-cyan-400 text-glow tabular-nums">
            {isClient ? formatTime(currentTime) : '00:00:00'}
          </div>
          <div className="text-sm text-cyan-300/70 font-montserrat">
            {isClient ? formatDate(currentTime) : 'Loading...'}
          </div>
        </div>

        {/* User Avatar & Settings */}
        <div className="flex items-center gap-4">
          {isClient && (
            <div className="hidden sm:flex items-center gap-2 glass-panel rounded-full border border-cyan-400/30 px-3 py-1">
              <span className="text-xs font-orbitron text-cyan-300 uppercase tracking-[0.3em]">{displayLabels.mode}</span>
              <span className="w-px h-4 bg-cyan-400/30" />
              <span className="text-xs font-orbitron text-purple-300 uppercase tracking-[0.3em]">{displayLabels.theme}</span>
            </div>
          )}
          {isClient && (
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-full glass-panel hover:glow-cyan transition-all duration-300"
              title="Settings"
            >
              <FiSettings className="w-5 h-5 text-cyan-400" />
            </button>
          )}
          
          <div className="relative group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center cursor-pointer hover:glow-cyan transition-all duration-300">
              <FiUser className="w-5 h-5 text-white" />
            </div>
            
            {/* Dropdown Menu */}
            <div className="absolute right-0 mt-2 w-48 glass-panel-strong rounded-lg overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
              <div className="p-3 border-b border-cyan-400/20">
                <p className="text-sm font-semibold text-cyan-400">User Profile</p>
                <p className="text-xs text-cyan-300/60">Administrator</p>
              </div>
              <div className="p-2">
                <button
                  onClick={() => setShowSettings(true)}
                  className="w-full text-left px-3 py-2 text-sm text-cyan-300 hover:bg-cyan-400/10 rounded transition-colors"
                >
                  Themes
                </button>
                <button
                  onClick={() => setShowSettings(true)}
                  className="w-full text-left px-3 py-2 text-sm text-cyan-300 hover:bg-cyan-400/10 rounded transition-colors"
                >
                  Modes
                </button>
                <button
                  onClick={() => setShowSettings(true)}
                  className="w-full text-left px-3 py-2 text-sm text-cyan-300 hover:bg-cyan-400/10 rounded transition-colors"
                >
                  Security
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </header>
  );
};
