"use client";
import { FiCode, FiHome, FiCalendar, FiSettings, FiCpu, FiCompass } from 'react-icons/fi';
import { useState } from 'react';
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

export const QuickActions = () => {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const router = useRouter();

  const handleDevMode = async () => {
    console.log('Dev Mode clicked');
    setIsLoading('dev-mode');
    router.push('/dev-tools');
    setIsLoading(null);
  };

  const handleSmartHome = async () => {
    setIsLoading('smart-home');
    router.push('/smart-home');
    setIsLoading(null);
  };

  const handleDailyBrief = async () => {
    setIsLoading('daily-brief');
    router.push('/daily-brief');
    setIsLoading(null);
  };

  const handleScheduler = async () => {
    setIsLoading('scheduler');
    router.push('/scheduler');
    setIsLoading(null);
  };

  const handleSystems = async () => {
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
      icon: <FiCode className="w-6 h-6" />,
      label: 'Dev Mode',
      description: 'Launch VS Code, Git, terminal tools',
      color: 'from-cyan-500 to-blue-600',
      handler: handleDevMode,
    },
    {
      id: 'smart-home',
      icon: <FiHome className="w-6 h-6" />,
      label: 'Smart Home',
      description: 'Control lights, AC, locks, cameras',
      color: 'from-blue-500 to-purple-600',
      handler: handleSmartHome,
    },
    {
      id: 'daily-brief',
      icon: <FiCompass className="w-6 h-6" />,
      label: 'Daily Brief',
      description: 'Weather, news, calendar summary',
      color: 'from-purple-500 to-pink-600',
      handler: handleDailyBrief,
    },
    {
      id: 'scheduler',
      icon: <FiCalendar className="w-6 h-6" />,
      label: 'Scheduler',
      description: 'View/edit meetings & tasks',
      color: 'from-pink-500 to-red-600',
      handler: handleScheduler,
    },
    {
      id: 'systems',
      icon: <FiCpu className="w-6 h-6" />,
      label: 'Systems',
      description: 'Access CPU usage, device monitoring',
      color: 'from-red-500 to-orange-600',
      handler: handleSystems,
    },
    {
      id: 'settings',
      icon: <FiSettings className="w-6 h-6" />,
      label: 'Settings',
      description: 'Full customization of Aurion',
      color: 'from-green-500 to-cyan-600',
      handler: handleSettings,
    },
  ];

  return (
    <div className="w-full">
      <h2 className="text-lg font-orbitron text-cyan-400 text-center mb-4 text-glow">
        Quick Actions
      </h2>
      
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action) => (
          <div
            key={action.id}
            onClick={action.handler}
            className={`glass-panel rounded-lg p-3 border border-cyan-400/30 hover:glow-cyan transition-all duration-300 cursor-pointer group transform hover:scale-100 ${
              isLoading === action.id ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            style={{
              animation: `fade-in 0.5s ease-out ${actions.indexOf(action) * 0.1}s both`,
            }}
          >
            <div className="flex flex-col items-center text-center space-y-2">
              <div className={`text-2xl group-hover:scale-110 transition-transform duration-300 ${
                isLoading === action.id ? 'animate-spin' : ''
              }`}>
                {action.icon}
              </div>
              <div>
                <h3 className="font-orbitron text-cyan-400 font-semibold text-xs">
                  {action.label}
                </h3>
                <p className="text-xs text-cyan-300/70 font-montserrat hidden lg:block">
                  {action.description.split(' ').slice(0, 2).join(' ')}...
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};

// Display components for different API responses
const SystemStatusDisplay = ({ data }: { data: any }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-4">
      <div className="glass-panel rounded p-3">
        <h4 className="text-sm font-orbitron text-cyan-400 mb-2">CPU</h4>
        <p className="text-2xl font-bold text-cyan-300">{data.system.cpu.usage}%</p>
        <p className="text-xs text-cyan-300/60">{data.system.cpu.cores} cores</p>
      </div>
      <div className="glass-panel rounded p-3">
        <h4 className="text-sm font-orbitron text-cyan-400 mb-2">Memory</h4>
        <p className="text-2xl font-bold text-cyan-300">{data.system.memory.usage}%</p>
        <p className="text-xs text-cyan-300/60">{data.system.memory.used}MB / {data.system.memory.total}MB</p>
      </div>
    </div>
    <div className="glass-panel rounded p-3">
      <h4 className="text-sm font-orbitron text-cyan-400 mb-2">System Health</h4>
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${data.health.overall === 'healthy' ? 'bg-green-400' : data.health.overall === 'warning' ? 'bg-yellow-400' : 'bg-red-400'}`} />
        <span className="text-cyan-300 capitalize">{data.health.overall}</span>
        <span className="text-cyan-300/60">Score: {data.health.score}</span>
      </div>
    </div>
  </div>
);

const DailyBriefDisplay = ({ data }: { data: any }) => (
  <div className="space-y-4">
    <div className="glass-panel rounded p-3">
      <h4 className="text-sm font-orbitron text-cyan-400 mb-2">Weather</h4>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xl font-bold text-cyan-300">{data.brief.weather.current.temperature}°C</p>
          <p className="text-sm text-cyan-300/60">{data.brief.weather.current.condition}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-cyan-300/60">Humidity: {data.brief.weather.current.humidity}%</p>
          <p className="text-xs text-cyan-300/60">Wind: {data.brief.weather.current.windSpeed} km/h</p>
        </div>
      </div>
    </div>
    
    <div className="glass-panel rounded p-3">
      <h4 className="text-sm font-orbitron text-cyan-400 mb-2">Top News</h4>
      {data.brief.news.slice(0, 3).map((article: any, index: number) => (
        <div key={index} className="mb-2">
          <p className="text-sm text-cyan-300">{article.title}</p>
          <p className="text-xs text-cyan-300/60">{article.source} • {article.time}</p>
        </div>
      ))}
    </div>
  </div>
);

const DevToolsDisplay = ({ data }: { data: any }) => (
  <div className="space-y-4">
    <div className="glass-panel rounded p-3">
      <h4 className="text-sm font-orbitron text-cyan-400 mb-2">Launched Tools</h4>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(data.tools).map(([tool, status]: [string, any]) => (
          <div key={tool} className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${status === 'launched' || status === 'opened' || status === 'ready' ? 'bg-green-400' : 'bg-red-400'}`} />
            <span className="text-sm text-cyan-300 capitalize">{tool}: {status}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SmartHomeDisplay = ({ data }: { data: any }) => (
  <div className="space-y-4">
    <div className="glass-panel rounded p-3">
      <h4 className="text-sm font-orbitron text-cyan-400 mb-2">Devices</h4>
      <div className="space-y-2">
        {Object.entries(data.devices).map(([category, devices]: [string, any]) => (
          <div key={category}>
            <p className="text-sm font-semibold text-cyan-400 capitalize">{category}</p>
            {Object.entries(devices).map(([device, state]: [string, any]) => (
              <div key={device} className="flex items-center justify-between ml-4">
                <span className="text-sm text-cyan-300 capitalize">{device.replace('_', ' ')}</span>
                <span className="text-xs text-cyan-300/60">
                  {typeof state === 'object' && 'on' in state ? (state as any).on ? 'ON' : 'OFF' : JSON.stringify(state)}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SchedulerDisplay = ({ data }: { data: any }) => (
  <div className="space-y-4">
    <div className="glass-panel rounded p-3">
      <h4 className="text-sm font-orbitron text-cyan-400 mb-2">Today's Events</h4>
      <div className="space-y-2">
        {data.events.map((event: any, index: number) => (
          <div key={index} className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cyan-300">{event.title}</p>
              <p className="text-xs text-cyan-300/60">{event.type}</p>
            </div>
            <span className="text-xs text-cyan-300/60">{event.time}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);
