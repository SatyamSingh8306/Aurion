"use client";
import { useState, useEffect } from 'react';
import { FiWifi, FiCpu, FiMic, FiMicOff, FiChevronUp, FiChevronDown } from 'react-icons/fi';

interface StatusBarProps {
  isListening: boolean;
  currentMode?: 'developer' | 'stealth' | 'companion';
}

export const StatusBar = ({ isListening, currentMode = 'developer' }: StatusBarProps) => {
  const [cpuUsage, setCpuUsage] = useState(0);
  const [memUsage, setMemUsage] = useState(0);
  const [networkStrength, setNetworkStrength] = useState(100);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Simulate system metrics
    const interval = setInterval(() => {
      setCpuUsage(Math.floor(Math.random() * 40 + 30));
      setMemUsage(Math.floor(Math.random() * 30 + 50));
      setNetworkStrength(Math.floor(Math.random() * 20 + 80));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const getModeIcon = () => {
    switch (currentMode) {
      case 'developer': return '👨‍💻';
      case 'stealth': return '🥷';
      case 'companion': return '🤖';
      default: return '👨‍💻';
    }
  };

  const getModeLabel = () => {
    switch (currentMode) {
      case 'developer': return 'Developer';
      case 'stealth': return 'Stealth';
      case 'companion': return 'Companion';
      default: return 'Developer';
    }
  };

  return (
    <div 
      className={`fixed bottom-4 right-80 z-20 glass-panel border border-cyan-400/30 rounded-lg transition-all duration-300 ${
        isExpanded ? 'w-80 h-auto' : 'w-12 h-12'
      }`}
      style={{
        animation: 'slide-in-right 0.5s ease-out',
      }}
    >
      {/* Collapsed view */}
      {!isExpanded && (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full h-full flex items-center justify-center hover:glow-cyan transition-all duration-300"
        >
          <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-400 animate-pulse' : 'bg-green-400'}`} />
        </button>
      )}

      {/* Expanded view */}
      {isExpanded && (
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-orbitron text-cyan-400">System Status</span>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 hover:bg-cyan-400/10 rounded transition-colors"
            >
              <FiChevronDown className="w-4 h-4 text-cyan-400" />
            </button>
          </div>

          {/* Metrics */}
          <div className="space-y-3">
            {/* CPU */}
            <div className="flex items-center gap-3">
              <FiCpu className="w-4 h-4 text-cyan-400" />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-cyan-400/60">CPU</span>
                  <span className="text-xs text-cyan-400">{cpuUsage}%</span>
                </div>
                <div className="w-full h-1 bg-cyan-400/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${cpuUsage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Memory */}
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 flex items-center justify-center">
                <div className="w-2 h-2 rounded bg-purple-400" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-cyan-400/60">Memory</span>
                  <span className="text-xs text-cyan-400">{memUsage}%</span>
                </div>
                <div className="w-full h-1 bg-cyan-400/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-400 to-pink-500 rounded-full transition-all duration-500"
                    style={{ width: `${memUsage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Network */}
            <div className="flex items-center gap-3">
              <FiWifi className={`w-4 h-4 ${networkStrength > 70 ? 'text-green-400' : 'text-yellow-400'}`} />
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-cyan-400/60">Network</span>
                  <span className="text-xs text-cyan-400">{networkStrength}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-cyan-400/20 my-3" />

          {/* Mode & Mic Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm">{getModeIcon()}</span>
              <span className="text-xs text-cyan-400">{getModeLabel()}</span>
            </div>
            
            <div className="flex items-center gap-2">
              {isListening ? (
                <FiMic className="w-4 h-4 text-red-400 animate-pulse" />
              ) : (
                <FiMicOff className="w-4 h-4 text-cyan-400/60" />
              )}
              <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-400 animate-pulse' : 'bg-green-400'}`} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
