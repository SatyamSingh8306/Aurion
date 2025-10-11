"use client";
import { FiCode, FiHome, FiCalendar, FiSettings, FiCpu, FiCompass } from 'react-icons/fi';

interface QuickAction {
  icon: React.ReactNode;
  label: string;
  description: string;
  color: string;
}

const actions: QuickAction[] = [
  {
    icon: <FiCode className="w-6 h-6" />,
    label: 'Dev Mode',
    description: 'Launch VS Code, Git, terminal tools',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    icon: <FiHome className="w-6 h-6" />,
    label: 'Smart Home',
    description: 'Control lights, AC, locks, cameras',
    color: 'from-blue-500 to-purple-600',
  },
  {
    icon: <FiCompass className="w-6 h-6" />,
    label: 'Daily Brief',
    description: 'Weather, news, calendar summary',
    color: 'from-purple-500 to-pink-600',
  },
  {
    icon: <FiCalendar className="w-6 h-6" />,
    label: 'Scheduler',
    description: 'View/edit meetings & tasks',
    color: 'from-pink-500 to-red-600',
  },
  {
    icon: <FiCpu className="w-6 h-6" />,
    label: 'Systems',
    description: 'Access CPU usage, device monitoring',
    color: 'from-red-500 to-orange-600',
  },
  {
    icon: <FiSettings className="w-6 h-6" />,
    label: 'Settings',
    description: 'Full customization of Aurion',
    color: 'from-green-500 to-cyan-600',
  },
];

export const QuickActions = () => {
  return (
    <div className="w-full">
      <h2 className="text-lg font-orbitron text-cyan-400 text-center mb-4 text-glow">
        Quick Actions
      </h2>
      
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action, index) => (
          <div
            key={index}
            className="glass-panel rounded-lg p-3 border border-cyan-400/30 hover:glow-cyan transition-all duration-300 cursor-pointer group transform hover:scale-105"
            style={{
              animation: `fade-in 0.5s ease-out ${index * 0.1}s both`,
            }}
          >
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="text-2xl group-hover:scale-110 transition-transform duration-300">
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
    </div>
  );
};
