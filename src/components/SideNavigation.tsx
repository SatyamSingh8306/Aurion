"use client";
import { useState, useEffect } from 'react';
import { FiHome, FiMessageSquare, FiFolder, FiZap, FiBook, FiShield, FiSettings, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

const navItems: NavItem[] = [
  { icon: <FiHome className="w-5 h-5" />, label: 'Home', active: true },
  { icon: <FiMessageSquare className="w-5 h-5" />, label: 'Chat / Command Log' },
  { icon: <FiFolder className="w-5 h-5" />, label: 'Projects' },
  { icon: <FiZap className="w-5 h-5" />, label: 'Routines / Automations' },
  { icon: <FiBook className="w-5 h-5" />, label: 'Knowledge Base' },
  { icon: <FiShield className="w-5 h-5" />, label: 'Security & Access' },
  { icon: <FiSettings className="w-5 h-5" />, label: 'Settings' },
];

export const SideNavigation = () => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div 
      className={`fixed left-0 top-20 bottom-0 z-40 glass-panel-strong border-r border-cyan-400/30 transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
      style={{
        animation: 'slide-in-left 0.5s ease-out',
      }}
    >
      {/* Toggle button */}
      {isClient && (
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-4 w-6 h-6 rounded-full glass-panel border border-cyan-400/50 flex items-center justify-center hover:glow-cyan transition-all duration-300"
        >
          {isCollapsed ? (
            <FiChevronRight className="w-3 h-3 text-cyan-400" />
          ) : (
            <FiChevronLeft className="w-3 h-3 text-cyan-400" />
          )}
        </button>
      )}

      {/* Navigation items */}
      <nav className="p-4 space-y-2 mt-8">
        {isClient && navItems.map((item, index) => (
          <button
            key={index}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300 group ${
              item.active 
                ? 'bg-cyan-400/20 text-cyan-400 glow-cyan' 
                : 'text-cyan-300/70 hover:bg-cyan-400/10 hover:text-cyan-400'
            } ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? item.label : ''}
          >
            <div className={`${item.active ? 'text-cyan-400' : 'text-cyan-300/70 group-hover:text-cyan-400'} transition-colors`}>
              {item.icon}
            </div>
            {!isCollapsed && (
              <span className="font-montserrat text-sm whitespace-nowrap">
                {item.label}
              </span>
            )}
            {item.active && !isCollapsed && (
              <div className="absolute right-2 w-1 h-6 bg-cyan-400 rounded-full" />
            )}
          </button>
        ))}
      </nav>

        {/* System Info & User Profile */}
        {!isCollapsed && (
          <div className="absolute bottom-4 left-4 right-4 space-y-3">
            {/* User Profile */}
            <div className="glass-panel rounded-lg p-3 border border-cyan-400/30">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">U</span>
                </div>
                <div>
                  <div className="text-sm text-cyan-400 font-orbitron">User</div>
                  <div className="text-xs text-cyan-300/60">Developer Mode</div>
                </div>
              </div>
            </div>

            {/* System Status */}
            <div className="glass-panel rounded-lg p-3 border border-cyan-400/30">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-cyan-400 font-montserrat">System Online</span>
              </div>
              <div className="text-xs text-cyan-300/60 font-montserrat">
                All neural pathways operational
              </div>
            </div>
          </div>
        )}

        {/* Collapsed view indicator */}
        {isCollapsed && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="w-8 h-8 rounded-full glass-panel border border-cyan-400/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            </div>
          </div>
        )}
      </div>
  );
};
