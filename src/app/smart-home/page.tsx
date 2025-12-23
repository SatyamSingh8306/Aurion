"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiHome, FiPower, FiThermometer, FiDroplet, FiWifi, FiLock, FiUnlock, FiCamera, FiSun, FiMoon, FiWind, FiArrowLeft, FiToggleLeft, FiToggleRight, FiLoader, FiZap, FiEye, FiShield, FiBell, FiSettings, FiActivity, FiBattery, FiWifiOff } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface SmartHomeData {
  success: boolean;
  status: string;
  devices: {
    lights: {
      [room: string]: {
        on: boolean;
        brightness: number;
        color: string;
      };
    };
    climate: {
      [device: string]: {
        on: boolean;
        temperature: number;
        mode: string;
      };
    };
    security: {
      [device: string]: {
        locked: boolean;
        last_activity: string;
        recording?: boolean;
        motion_detected?: boolean;
      };
    };
  };
  timestamp: string;
}

interface EnergyData {
  hour: string;
  consumption: number;
  cost: number;
}

export default function SmartHomePage() {
  const [smartHomeData, setSmartHomeData] = useState<SmartHomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'home' | 'away' | 'sleep'>('home');
  const router = useRouter();

  // Mock energy data
  const energyData: EnergyData[] = [
    { hour: '12AM', consumption: 0.8, cost: 0.12 },
    { hour: '2AM', consumption: 0.5, cost: 0.08 },
    { hour: '4AM', consumption: 0.6, cost: 0.09 },
    { hour: '6AM', consumption: 1.2, cost: 0.18 },
    { hour: '8AM', consumption: 2.5, cost: 0.38 },
    { hour: '10AM', consumption: 3.2, cost: 0.48 },
    { hour: '12PM', consumption: 2.8, cost: 0.42 },
    { hour: '2PM', consumption: 2.3, cost: 0.35 },
    { hour: '4PM', consumption: 3.5, cost: 0.53 },
    { hour: '6PM', consumption: 4.2, cost: 0.63 },
    { hour: '8PM', consumption: 3.8, cost: 0.57 },
    { hour: '10PM', consumption: 2.1, cost: 0.32 },
  ];

  const deviceStats = [
    { name: 'Online', value: 8, color: '#22d3ee' },
    { name: 'Active', value: 6, color: '#a855f7' },
    { name: 'Offline', value: 1, color: '#ef4444' },
  ];

  useEffect(() => {
    fetchSmartHomeData();
    const interval = setInterval(fetchSmartHomeData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchSmartHomeData = async () => {
    try {
      const response = await fetch('/api/smart-home');
      const data = await response.json();
      if (data.success) {
        setSmartHomeData(data);
        setError(null);
      } else {
        setError('Failed to fetch smart home data');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const toggleDevice = async (category: string, device: string) => {
    setUpdating(`${category}-${device}`);
    try {
      const response = await fetch(`/api/smart-home?action=toggle&device=${category}&location=${device}`);
      const data = await response.json();
      if (data.success) {
        setSmartHomeData(data);
      }
    } catch (err) {
      setError('Failed to toggle device');
    } finally {
      setUpdating(null);
    }
  };

  const applyMode = (mode: 'home' | 'away' | 'sleep') => {
    setActiveMode(mode);
    // Add API call here to apply mode
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-cyan-400 text-xl font-semibold">Initializing Smart Home</div>
          <p className="text-cyan-400/60 mt-2">Connecting to your devices...</p>
        </div>
      </div>
    );
  }

  if (error || !smartHomeData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiWifiOff className="w-10 h-10 text-red-400" />
          </div>
          <div className="text-red-400 text-xl font-semibold mb-2">Connection Error</div>
          <p className="text-red-400/60 mb-4">{error}</p>
          <button
            onClick={fetchSmartHomeData}
            className="px-6 py-2 bg-cyan-400/20 text-cyan-400 rounded-lg hover:bg-cyan-400/30 transition-colors"
          >
            Reconnect
          </button>
        </div>
      </div>
    );
  }

  const getDeviceIcon = (category: string, device: string) => {
    switch (category) {
      case 'lights':
        return <FiSun className="w-6 h-6" />;
      case 'climate':
        return <FiThermometer className="w-6 h-6" />;
      case 'security':
        if (device.includes('door')) return <FiLock className="w-6 h-6" />;
        if (device.includes('camera')) return <FiCamera className="w-6 h-6" />;
        return <FiShield className="w-6 h-6" />;
      default:
        return <FiHome className="w-6 h-6" />;
    }
  };

  const getStatusColor = (on: boolean) => {
    return on ? 'text-green-400' : 'text-gray-400';
  };

  const getBackgroundColor = (on: boolean) => {
    return on ? 'bg-green-400/20' : 'bg-gray-400/20';
  };

  const totalLights = Object.keys(smartHomeData.devices.lights).length;
  const activeLights = Object.values(smartHomeData.devices.lights).filter(l => l.on).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 p-4 md:p-6 overflow-scroll-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <button
          onClick={() => router.back()}
          className="group mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-all duration-300"
        >
          <div className="p-2 bg-cyan-400/10 rounded-lg group-hover:bg-cyan-400/20 transition-colors">
            <FiArrowLeft className="w-5 h-5" />
          </div>
          <span className="font-medium">Back to Dashboard</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Smart Home Hub
            </h1>
            <p className="text-cyan-300/70 mt-2">Control and monitor your connected devices</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl">
              <div className={`w-2 h-2 rounded-full ${smartHomeData.status === 'online' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-sm text-cyan-300">{smartHomeData.status.toUpperCase()}</span>
            </div>
            <button className="p-2 bg-cyan-400/10 text-cyan-400 rounded-lg hover:bg-cyan-400/20 transition-colors">
              <FiSettings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Overview Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8"
      >
        <div className="glass-panel-strong p-4 rounded-xl border border-cyan-400/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Devices</p>
              <p className="text-2xl font-bold text-white">{Object.keys(smartHomeData.devices).reduce((acc, category) => acc + Object.values(smartHomeData.devices[category as keyof typeof smartHomeData.devices]).filter((d: any) => d.on || d.locked || d.recording).length, 0)}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-lg">
              <FiZap className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel-strong p-4 rounded-xl border border-cyan-400/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Lights On</p>
              <p className="text-2xl font-bold text-white">{activeLights}/{totalLights}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-lg">
              <FiSun className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel-strong p-4 rounded-xl border border-cyan-400/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Security Status</p>
              <p className="text-2xl font-bold text-white">
                {Object.values(smartHomeData.devices.security).filter(s => s.locked).length}/{Object.keys(smartHomeData.devices.security).length}
              </p>
            </div>
            <div className="p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-lg">
              <FiShield className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel-strong p-4 rounded-xl border border-cyan-400/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Energy Usage</p>
              <p className="text-2xl font-bold text-white">3.2 kW</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-lg">
              <FiActivity className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column - Device Control */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mode Selection */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel-strong rounded-xl p-6 border border-cyan-400/20"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FiHome className="w-5 h-5 text-cyan-400" />
              Home Mode
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { mode: 'home' as const, label: 'Home', icon: <FiHome />, active: activeMode === 'home', description: 'All devices active' },
                { mode: 'away' as const, label: 'Away', icon: <FiSun />, active: activeMode === 'away', description: 'Security enabled' },
                { mode: 'sleep' as const, label: 'Sleep', icon: <FiMoon />, active: activeMode === 'sleep', description: 'Lights off' },
              ].map((item) => (
                <button
                  key={item.mode}
                  onClick={() => applyMode(item.mode)}
                  className={`p-4 rounded-xl border transition-all duration-300 ${item.active
                      ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20'
                      : 'border-gray-700/50 hover:border-cyan-400/30'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${item.active ? 'bg-cyan-400/20 text-cyan-400' : 'bg-gray-700/30 text-gray-400'
                      }`}>
                      {item.icon}
                    </div>
                    <div className="text-left">
                      <div className={`font-semibold ${item.active ? 'text-white' : 'text-gray-300'}`}>
                        {item.label}
                      </div>
                      <div className="text-xs text-gray-400">{item.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Device Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Lights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel-strong rounded-xl p-6 border border-cyan-400/20"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <FiSun className="w-5 h-5 text-yellow-400" />
                  Lighting
                </h3>
                <div className="text-xs text-gray-400">{activeLights} active</div>
              </div>

              <div className="space-y-3">
                {Object.entries(smartHomeData.devices.lights).map(([room, light]) => (
                  <div key={room} className="group relative overflow-hidden bg-gradient-to-r from-gray-800/30 to-gray-900/30 backdrop-blur-sm rounded-lg p-4 border border-gray-700/50 hover:border-cyan-400/30 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${light.on ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20' : 'bg-gray-700/30'}`}>
                          <FiSun className={`w-5 h-5 ${light.on ? 'text-yellow-400' : 'text-gray-400'}`} />
                        </div>
                        <div>
                          <h4 className="text-white font-medium capitalize">{room.replace('_', ' ')}</h4>
                          <p className="text-gray-400 text-sm">{light.on ? 'On' : 'Off'}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleDevice('lights', room)}
                        disabled={updating === `lights-${room}`}
                        className="relative"
                      >
                        <div className={`w-12 h-6 rounded-full transition-all duration-300 ${light.on ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gray-700'
                          }`}>
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                            animate={{ x: light.on ? 28 : 4 }}
                            transition={{ type: 'spring', stiffness: 500 }}
                          />
                        </div>
                      </button>
                    </div>

                    {light.on && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-3 pt-3 border-t border-gray-700/50"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">Brightness</span>
                            <span className="text-white">{light.brightness}%</span>
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <motion.div
                              className="h-2 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400"
                              initial={{ width: 0 }}
                              animate={{ width: `${light.brightness}%` }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Climate Control */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-panel-strong rounded-xl p-6 border border-cyan-400/20"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <FiThermometer className="w-5 h-5 text-red-400" />
                  Climate
                </h3>
                <div className="text-xs text-gray-400">
                  {Object.values(smartHomeData.devices.climate).filter(c => c.on).length} active
                </div>
              </div>

              <div className="space-y-3">
                {Object.entries(smartHomeData.devices.climate).map(([device, climate]) => (
                  <div key={device} className="group relative overflow-hidden bg-gradient-to-r from-gray-800/30 to-gray-900/30 backdrop-blur-sm rounded-lg p-4 border border-gray-700/50 hover:border-cyan-400/30 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${climate.on ? 'bg-gradient-to-br from-red-500/20 to-pink-500/20' : 'bg-gray-700/30'}`}>
                          <FiThermometer className={`w-5 h-5 ${climate.on ? 'text-red-400' : 'text-gray-400'}`} />
                        </div>
                        <div>
                          <h4 className="text-white font-medium capitalize">{device}</h4>
                          <p className="text-gray-400 text-sm">
                            {climate.on ? `${climate.temperature}°C` : 'Off'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleDevice('climate', device)}
                        disabled={updating === `climate-${device}`}
                        className="relative"
                      >
                        <div className={`w-12 h-6 rounded-full transition-all duration-300 ${climate.on ? 'bg-gradient-to-r from-red-500 to-pink-500' : 'bg-gray-700'
                          }`}>
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                            animate={{ x: climate.on ? 28 : 4 }}
                            transition={{ type: 'spring', stiffness: 500 }}
                          />
                        </div>
                      </button>
                    </div>

                    {climate.on && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-3 pt-3 border-t border-gray-700/50"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm">Temperature</span>
                          <div className="flex items-center gap-3">
                            <span className="text-2xl font-bold text-white">{climate.temperature}°</span>
                            <div className="flex flex-col gap-1">
                              <button className="p-1 bg-cyan-400/10 rounded text-cyan-400 hover:bg-cyan-400/20">
                                <FiWind className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2">
                          <span className="px-2 py-1 bg-gray-700/50 text-gray-300 rounded text-xs capitalize">
                            {climate.mode} mode
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Column - Analytics & Security */}
        <div className="space-y-6">
          {/* Security Overview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel-strong rounded-xl p-6 border border-cyan-400/20"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FiShield className="w-5 h-5 text-green-400" />
              Security System
            </h3>

            <div className="space-y-3">
              {Object.entries(smartHomeData.devices.security).map(([device, security]) => (
                <div key={device} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${security.locked ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20' :
                        security.recording ? 'bg-gradient-to-br from-red-500/20 to-pink-500/20' :
                          'bg-gray-700/30'
                      }`}>
                      {device.includes('door') ? (
                        security.locked ? <FiLock className="w-5 h-5 text-green-400" /> : <FiUnlock className="w-5 h-5 text-red-400" />
                      ) : (
                        <FiCamera className={`w-5 h-5 ${security.recording ? 'text-red-400' : 'text-gray-400'}`} />
                      )}
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-medium capitalize">{device.replace('_', ' ')}</h4>
                      <p className="text-gray-400 text-xs">
                        {device.includes('door') ? (security.locked ? 'Locked' : 'Unlocked') :
                          security.recording ? 'Recording' : 'Standby'}
                      </p>
                    </div>
                  </div>
                  {device.includes('door') && (
                    <button
                      onClick={() => toggleDevice('security', device)}
                      disabled={updating === `security-${device}`}
                      className="p-2 bg-gray-700/50 rounded-lg hover:bg-gray-600/50 transition-colors"
                    >
                      {updating === `security-${device}` ? (
                        <FiLoader className="w-4 h-4 animate-spin" />
                      ) : security.locked ? (
                        <FiLock className="w-4 h-4 text-green-400" />
                      ) : (
                        <FiUnlock className="w-4 h-4 text-red-400" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700/50">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center p-3 bg-gray-800/30 rounded-lg">
                  <div className="text-green-400 text-lg font-semibold">
                    {Object.values(smartHomeData.devices.security).filter(s => s.locked).length}
                  </div>
                  <div className="text-gray-400">Locked</div>
                </div>
                <div className="text-center p-3 bg-gray-800/30 rounded-lg">
                  <div className="text-red-400 text-lg font-semibold">
                    {Object.values(smartHomeData.devices.security).filter(s => s.motion_detected).length}
                  </div>
                  <div className="text-gray-400">Motion Alerts</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Energy Consumption Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel-strong rounded-xl p-6 border border-cyan-400/20"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FiActivity className="w-5 h-5 text-blue-400" />
              Energy Usage
            </h3>

            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={energyData}>
                  <defs>
                    <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #22d3ee', borderRadius: '8px' }}
                    labelStyle={{ color: '#d1d5db' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="consumption"
                    stroke="#22d3ee"
                    fillOpacity={1}
                    fill="url(#colorConsumption)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <div>
                <div className="text-gray-400">Current Usage</div>
                <div className="text-white font-semibold">3.2 kW</div>
              </div>
              <div>
                <div className="text-gray-400">Today's Cost</div>
                <div className="text-white font-semibold">$4.27</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Device Status Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-panel-strong rounded-xl p-6 border border-cyan-400/20 mb-8"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Device Status Overview</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deviceStats}>
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #22d3ee', borderRadius: '8px' }}
                labelStyle={{ color: '#d1d5db' }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {deviceStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm text-gray-400"
      >
        <div>
          <span className="text-cyan-400 font-semibold">
            {new Date(smartHomeData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="mx-2">•</span>
          System is {smartHomeData.status}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"></div>
            <span>Active</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gray-500"></div>
            <span>Inactive</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"></div>
            <span>Secure</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}