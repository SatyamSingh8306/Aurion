"use client";
import { useState, useEffect } from 'react';
import { FiCode, FiHome, FiCalendar, FiSettings, FiCpu, FiCompass, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { SettingsPanel } from './SettingsPanel';

interface QuickAction {
  id: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  color: string;
  handler: () => void | Promise<void>;
}

export const RightSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleDevMode = async () => {
    console.log('RightSidebar Dev Mode clicked');
    setIsLoading('dev-mode');
    router.push('/dev-tools');
    setIsLoading(null);
  };

  const handleSmartHome = async () => {
    console.log('RightSidebar Smart Home clicked');
    setIsLoading('smart-home');
    router.push('/smart-home');
    setIsLoading(null);
  };

  const handleDailyBrief = async () => {
    console.log('RightSidebar Daily Brief clicked');
    setIsLoading('daily-brief');
    router.push('/daily-brief');
    setIsLoading(null);
  };

  const handleScheduler = async () => {
    console.log('RightSidebar Scheduler clicked');
    setIsLoading('scheduler');
    router.push('/scheduler');
    setIsLoading(null);
  };

  const handleSystems = async () => {
    console.log('RightSidebar Systems clicked');
    setIsLoading('systems');
    router.push('/system-status');
    setIsLoading(null);
  };

  const handleSettings = () => {
    setShowSettings(true);
  };

  const actions: QuickAction[] = [
    {
      id: 'dev-mode',
      icon: <FiCode className="w-5 h-5" />,
      label: 'Dev Mode',
      description: 'Launch VS Code, Git, terminal tools',
      color: 'from-cyan-500 to-blue-600',
      handler: handleDevMode,
    },
    {
      id: 'smart-home',
      icon: <FiHome className="w-5 h-5" />,
      label: 'Smart Home',
      description: 'Control lights, AC, locks, cameras',
      color: 'from-blue-500 to-purple-600',
      handler: handleSmartHome,
    },
    {
      id: 'daily-brief',
      icon: <FiCompass className="w-5 h-5" />,
      label: 'Daily Brief',
      description: 'Weather, news, calendar summary',
      color: 'from-purple-500 to-pink-600',
      handler: handleDailyBrief,
    },
    {
      id: 'scheduler',
      icon: <FiCalendar className="w-5 h-5" />,
      label: 'Scheduler',
      description: 'View/edit meetings & tasks',
      color: 'from-pink-500 to-red-600',
      handler: handleScheduler,
    },
    {
      id: 'systems',
      icon: <FiCpu className="w-5 h-5" />,
      label: 'Systems',
      description: 'Access CPU usage, device monitoring',
      color: 'from-red-500 to-orange-600',
      handler: handleSystems,
    },
    {
      id: 'settings',
      icon: <FiSettings className="w-5 h-5" />,
      label: 'Settings',
      description: 'Full customization of Aurion',
      color: 'from-green-500 to-cyan-600',
      handler: handleSettings,
    },
  ];

  return (
    <div 
      className={`fixed right-0 top-20 bottom-0 z-30 glass-panel-strong border-l border-cyan-400/30 transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-72'
      }`}
      style={{
        animation: 'slide-in-right 0.5s ease-out',
      }}
    >
      {/* Toggle button */}
      {isClient && (
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -left-3 top-4 w-6 h-6 rounded-full glass-panel border border-cyan-400/50 flex items-center justify-center hover:glow-cyan transition-all duration-300"
        >
          {isCollapsed ? (
            <FiChevronLeft className="w-3 h-3 text-cyan-400" />
          ) : (
            <FiChevronRight className="w-3 h-3 text-cyan-400" />
          )}
        </button>
      )}

      {/* Content */}
      <div className="p-4 h-full overflow-y-auto pt-8">
        {/* Header */}
        {!isCollapsed && (
          <div className="mb-6 pb-4 border-b border-cyan-400/20">
            <h3 className="text-lg font-orbitron text-cyan-400 text-glow mb-2">
              Quick Actions
            </h3>
            <p className="text-xs text-cyan-300/60 font-montserrat">
              Launch tools and manage systems
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          {isClient && actions.map((action) => (
            <div
              key={action.id}
              onClick={action.handler}
              className={`glass-panel rounded-lg border border-cyan-400/30 hover:glow-cyan hover:scale-105 transition-all duration-300 cursor-pointer group ${
                isCollapsed ? 'p-3' : 'p-3'
              } ${isLoading === action.id ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={{
                animation: `fade-in 0.5s ease-out ${actions.indexOf(action) * 0.1}s both`,
              }}
            >
              {isCollapsed ? (
                // Collapsed view - icon only
                <div className="flex items-center justify-center">
                  <div className="text-cyan-400 group-hover:scale-110 transition-transform duration-300">
                    {action.icon}
                  </div>
                </div>
              ) : (
                // Expanded view
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${action.color} text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300 ${
                    isLoading === action.id ? 'animate-spin' : ''
                  }`}>
                    {action.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-orbitron text-cyan-400 font-semibold text-sm mb-1">
                      {action.label}
                    </h4>
                    <p className="text-xs text-cyan-300/70 font-montserrat leading-tight">
                      {action.description}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Integrated Notifications & Status */}
        {!isCollapsed && (
          <div className="mt-8 pt-4 border-t border-cyan-400/20 space-y-3">
            {/* Notifications Section */}
            <div className="glass-panel rounded-lg p-3 border border-cyan-400/30">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-orbitron text-cyan-400">Notifications</h4>
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-bold">3</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-cyan-300/70">System update available</div>
                <div className="text-xs text-cyan-300/70">New message received</div>
              </div>
            </div>

            {/* System Status Section */}
            <div className="glass-panel rounded-lg p-3 border border-cyan-400/30">
              <h4 className="text-sm font-orbitron text-cyan-400 mb-2">System Status</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-cyan-300/70">CPU</span>
                  <span className="text-xs text-cyan-400">45%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-cyan-300/70">Memory</span>
                  <span className="text-xs text-cyan-400">62%</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-cyan-300/70">All systems operational</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center pt-2">
              <div className="text-xs text-cyan-300/60 font-montserrat">AURION v4.2.0</div>
            </div>
          </div>
        )}

        {/* Collapsed view icons */}
        {isCollapsed && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 space-y-3">
            <div className="w-8 h-8 rounded-full glass-panel border border-cyan-400/50 flex items-center justify-center relative">
              <div className="w-4 h-4 text-cyan-400">🔔</div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-xs text-white font-bold">3</span>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full glass-panel border border-cyan-400/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            </div>
          </div>
        )}
      </div>
      
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};
