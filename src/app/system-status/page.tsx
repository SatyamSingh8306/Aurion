"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FiCpu, FiHardDrive, FiWifi, FiActivity, FiThermometer,
  FiServer, FiArrowLeft, FiZap, FiAlertCircle, FiClock,
  FiBarChart2, FiTrendingUp, FiGlobe, FiDatabase,
  FiShield, FiRefreshCw, FiGrid, FiCheckCircle, FiPieChart
} from 'react-icons/fi';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

interface SystemData {
  success: boolean;
  system: {
    cpu: {
      usage: number;
      cores: number;
      temperature: number;
      frequency: number;
    };
    memory: {
      total: number;
      used: number;
      available: number;
      usage: string;
    };
    disk: {
      total: number;
      used: number;
      available: number;
      usage: string;
    };
    network: {
      status: string;
      download: number;
      upload: number;
      latency: number;
    };
    processes: {
      total: number;
      running: number;
      sleeping: number;
    };
    uptime: string;
  };
  services: Array<{
    name: string;
    status: string;
    uptime: string;
  }>;
  alerts: Array<{
    level: string;
    message: string;
    timestamp: string;
  }>;
  health: {
    overall: string;
    score: number;
    issues: number;
  };
  timestamp: string;
}

interface HistoricalData {
  cpu: number[];
  memory: number[];
  disk: number[];
  network: number[];
}

export default function SystemStatusPage() {
  const [systemData, setSystemData] = useState<SystemData | null>(null);
  const [historicalData, setHistoricalData] = useState<HistoricalData>({
    cpu: [],
    memory: [],
    disk: [],
    network: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [timeRange, setTimeRange] = useState('5m');
  const router = useRouter();

  useEffect(() => {
    fetchSystemData();
    let interval: NodeJS.Timeout;

    if (autoRefresh) {
      interval = setInterval(fetchSystemData, 5000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const fetchSystemData = async () => {
    try {
      const response = await fetch('/api/system-status');
      const data = await response.json();

      if (data.success) {
        setSystemData(data);

        // Update historical data
        setHistoricalData(prev => ({
          cpu: [...prev.cpu.slice(-59), data.system.cpu.usage],
          memory: [...prev.memory.slice(-59), parseFloat(data.system.memory.usage)],
          disk: [...prev.disk.slice(-59), parseFloat(data.system.disk.usage)],
          network: [...prev.network.slice(-59), data.system.network.latency]
        }));

        setError(null);
      } else {
        setError('Failed to fetch system data');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'from-green-400 to-emerald-400';
      case 'warning': return 'from-yellow-400 to-amber-400';
      case 'critical': return 'from-red-400 to-rose-400';
      default: return 'from-gray-400 to-slate-400';
    }
  };

  const getUsageColor = (usage: number) => {
    if (usage > 80) return 'from-red-400 to-rose-500';
    if (usage > 60) return 'from-yellow-400 to-amber-500';
    return 'from-green-400 to-emerald-500';
  };

  const getStatusColor = (status: string) => {
    return status === 'running' ? 'bg-green-400' : 'bg-red-400';
  };

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-gradient-to-r from-red-400/20 to-rose-500/10 border-red-400/30';
      case 'warning': return 'bg-gradient-to-r from-yellow-400/20 to-amber-500/10 border-yellow-400/30';
      default: return 'bg-gradient-to-r from-blue-400/20 to-cyan-500/10 border-blue-400/30';
    }
  };

  // Prepare chart data
  const timeLabels = historicalData.cpu.map((_, i) => `${i * 5}s`);

  const chartData = historicalData.cpu.map((cpu, i) => ({
    time: timeLabels[i],
    cpu,
    memory: historicalData.memory[i] || 0,
    disk: historicalData.disk[i] || 0,
    network: historicalData.network[i] || 0
  }));

  const resourceData = [
    { name: 'CPU', value: systemData?.system.cpu.usage || 0, color: '#22d3ee' },
    { name: 'Memory', value: systemData ? parseFloat(systemData.system.memory.usage) : 0, color: '#10b981' },
    { name: 'Disk', value: systemData ? parseFloat(systemData.system.disk.usage) : 0, color: '#8b5cf6' },
    { name: 'Network', value: systemData?.system.network.latency || 0, color: '#f59e0b' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin mx-auto mb-6"></div>
            <FiActivity className="w-12 h-12 text-cyan-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <div className="text-cyan-400 text-3xl font-bold mb-2">Initializing System Monitor</div>
          <div className="text-cyan-300/60">Collecting real-time performance metrics...</div>
        </div>
      </div>
    );
  }

  if (error || !systemData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center p-8 rounded-2xl bg-gradient-to-r from-red-400/10 to-rose-500/10 border border-red-400/30">
          <FiAlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <div className="text-red-400 text-2xl font-bold mb-2">Connection Error</div>
          <div className="text-cyan-300/70 mb-6">{error}</div>
          <button
            onClick={fetchSystemData}
            className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-400/25 transition-all duration-300"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-slate-900 p-6 overflow-scroll-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="relative mb-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => router.back()}
            className="group flex items-center gap-3 text-cyan-300 hover:text-cyan-200 transition-all duration-300"
          >
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-400/10 to-blue-500/10 group-hover:from-cyan-400/20 group-hover:to-blue-500/20 transition-all">
              <FiArrowLeft className="w-5 h-5" />
            </div>
            <span className="group-hover:translate-x-1 transition-transform">Back to Dashboard</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400/10 to-blue-500/10 border border-cyan-400/20">
              <FiRefreshCw className={`w-4 h-4 ${autoRefresh ? 'text-green-400 animate-spin' : 'text-cyan-400'}`} />
              <span className="text-cyan-300 text-sm">Auto-refresh</span>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`relative w-10 h-6 rounded-full transition-all duration-300 ${autoRefresh ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gray-600'
                  }`}
              >
                <div className={`absolute w-4 h-4 bg-white rounded-full transition-all duration-300 ${autoRefresh ? 'left-6' : 'left-2'
                  } top-1`}></div>
              </button>
            </div>

            <button
              onClick={fetchSystemData}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400/20 to-blue-500/20 text-cyan-400 hover:from-cyan-400/30 hover:to-blue-500/30 transition-all duration-300 border border-cyan-400/30 flex items-center gap-2"
            >
              <FiRefreshCw className="w-4 h-4" />
              Refresh Now
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 shadow-lg">
              <FiActivity className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                System Status
              </h1>
              <p className="text-cyan-300/70 mt-1">Real-time monitoring & performance analytics</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400/10 to-blue-500/10 border border-cyan-400/20">
              <div className="flex items-center gap-2">
                <FiClock className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-300 text-sm">Uptime: {systemData.system.uptime}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20 col-span-1 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-cyan-400 mb-1">System Health</h3>
              <p className="text-cyan-300/60 text-sm">Overall system performance score</p>
            </div>
            <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${getHealthColor(systemData.health.overall)} animate-pulse`} />
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div className={`text-5xl font-bold bg-gradient-to-r ${getHealthColor(systemData.health.overall)} bg-clip-text text-transparent`}>
                {systemData.health.score}
              </div>
              <div className="text-cyan-300/70 mt-2">/ 100 points</div>
            </div>

            <div className="relative w-32 h-32">
              <div className="absolute inset-0">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(34, 211, 238, 0.1)" strokeWidth="10" />
                  <circle
                    cx="50" cy="50" r="45" fill="none"
                    stroke="url(#healthGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={2 * Math.PI * 45 * (1 - systemData.health.score / 100)}
                    transform="rotate(-90 50 50)"
                  />
                  <defs>
                    <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className={`text-2xl font-bold ${getHealthColor(systemData.health.overall).replace('from-', 'text-').replace(' to-', '')}`}>
                    {systemData.health.overall.toUpperCase()}
                  </div>
                  <div className="text-cyan-300/60 text-sm mt-1">
                    {systemData.health.issues} issues
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-cyan-400">Processes</h3>
              <p className="text-cyan-300/60 text-sm mt-1">Active system processes</p>
            </div>
            <FiServer className="w-6 h-6 text-cyan-400" />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-cyan-300">Total</span>
              <span className="text-3xl font-bold text-cyan-400">{systemData.system.processes.total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-cyan-300">Running</span>
              <span className="text-2xl font-bold text-green-400">{systemData.system.processes.running}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-cyan-300">Sleeping</span>
              <span className="text-2xl font-bold text-blue-400">{systemData.system.processes.sleeping}</span>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-cyan-400">Temperature</h3>
              <p className="text-cyan-300/60 text-sm mt-1">CPU temperature</p>
            </div>
            <FiThermometer className="w-6 h-6 text-cyan-400" />
          </div>

          <div className="text-center">
            <div className={`text-5xl font-bold mb-2 ${systemData.system.cpu.temperature > 80 ? 'text-red-400' :
                systemData.system.cpu.temperature > 70 ? 'text-yellow-400' : 'text-green-400'
              }`}>
              {systemData.system.cpu.temperature}°C
            </div>

            <div className="relative h-4 bg-gradient-to-r from-green-400 via-yellow-400 to-red-400 rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full w-2 bg-white rounded-full shadow-lg"
                style={{ left: `${(systemData.system.cpu.temperature / 100) * 100}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-xs text-cyan-300/60 mt-2">
              <span>0°C</span>
              <span>50°C</span>
              <span>100°C</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Charts */}
      <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-cyan-400">Performance Metrics</h3>
            <p className="text-cyan-300/60 text-sm">Real-time resource utilization</p>
          </div>

          <div className="flex gap-2">
            {['5m', '15m', '30m', '1h'].map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded-lg text-sm transition-all ${timeRange === range
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-white'
                    : 'bg-cyan-400/10 text-cyan-400 hover:bg-cyan-400/20'
                  }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 211, 238, 0.1)" />
              <XAxis
                dataKey="time"
                stroke="rgba(34, 211, 238, 0.5)"
                fontSize={12}
              />
              <YAxis
                stroke="rgba(34, 211, 238, 0.5)"
                fontSize={12}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.95)',
                  border: '1px solid rgba(34, 211, 238, 0.3)',
                  borderRadius: '10px'
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="cpu"
                name="CPU Usage %"
                stroke="#22d3ee"
                fill="url(#cpuGradient)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="memory"
                name="Memory %"
                stroke="#10b981"
                fill="url(#memoryGradient)"
                strokeWidth={2}
              />
              <defs>
                <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          {
            key: 'cpu',
            title: 'CPU',
            value: systemData.system.cpu.usage,
            unit: '%',
            icon: FiCpu,
            details: `${systemData.system.cpu.cores} cores • ${systemData.system.cpu.frequency}MHz`,
            color: '#22d3ee'
          },
          {
            key: 'memory',
            title: 'Memory',
            value: parseFloat(systemData.system.memory.usage),
            unit: '%',
            icon: FiServer,
            details: `${systemData.system.memory.used}MB / ${systemData.system.memory.total}MB`,
            color: '#10b981'
          },
          {
            key: 'disk',
            title: 'Disk',
            value: parseFloat(systemData.system.disk.usage),
            unit: '%',
            icon: FiHardDrive,
            details: `${systemData.system.disk.used}GB / ${systemData.system.disk.total}GB`,
            color: '#8b5cf6'
          },
          {
            key: 'network',
            title: 'Network',
            value: systemData.system.network.latency,
            unit: 'ms',
            icon: FiWifi,
            details: `${systemData.system.network.download}↓/${systemData.system.network.upload}↑ • ${systemData.system.network.status}`,
            color: '#f59e0b',
            status: systemData.system.network.status
          }
        ].map((resource) => (
          <div
            key={resource.key}
            className="glass-panel rounded-2xl p-6 border border-cyan-400/20 hover:border-cyan-400/40 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={{ backgroundColor: `${resource.color}20` }}>
                  <resource.icon className="w-6 h-6" style={{ color: resource.color }} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-cyan-400">{resource.title}</h3>
                  <p className="text-cyan-300/60 text-sm mt-1">{resource.details}</p>
                </div>
              </div>

              {resource.key === 'network' && (
                <div className={`w-3 h-3 rounded-full ${resource.status === 'connected' ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
              )}
            </div>

            <div className="text-center mb-4">
              <div
                className={`text-4xl font-bold mb-2 ${resource.key === 'network'
                    ? resource.status === 'connected' ? 'text-green-400' : 'text-red-400'
                    : resource.value > 80 ? 'text-red-400' :
                      resource.value > 60 ? 'text-yellow-400' : 'text-green-400'
                  }`}
              >
                {resource.value}{resource.unit}
              </div>
            </div>

            <div className="relative pt-2">
              <div className="w-full h-3 bg-cyan-400/10 rounded-full overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-1000"
                  style={{
                    width: resource.key === 'network'
                      ? `${Math.min(resource.value / 100 * 100, 100)}%`
                      : `${resource.value}%`,
                    background: resource.key === 'network'
                      ? resource.status === 'connected'
                        ? 'linear-gradient(90deg, #10b981, #34d399)'
                        : 'linear-gradient(90deg, #ef4444, #f87171)'
                      : `linear-gradient(90deg, ${resource.color}, ${resource.color}cc)`
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Services & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-cyan-400">System Services</h3>
              <p className="text-cyan-300/60 text-sm">Service status and uptime</p>
            </div>
            <FiGrid className="w-6 h-6 text-cyan-400" />
          </div>

          <div className="space-y-3">
            {systemData.services.map((service, index) => (
              <div
                key={index}
                className="group p-4 rounded-xl bg-gradient-to-r from-cyan-400/5 to-blue-500/5 hover:from-cyan-400/10 hover:to-blue-500/10 transition-all duration-300 border border-cyan-400/10 hover:border-cyan-400/30"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(service.status)} animate-pulse`} />
                    <div>
                      <div className="font-semibold text-cyan-300">{service.name}</div>
                      <div className="text-cyan-300/60 text-sm mt-1">{service.uptime}</div>
                    </div>
                  </div>

                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${service.status === 'running'
                      ? 'bg-green-400/20 text-green-400'
                      : 'bg-red-400/20 text-red-400'
                    }`}>
                    {service.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-cyan-400">System Alerts</h3>
              <p className="text-cyan-300/60 text-sm">Recent notifications and warnings</p>
            </div>
            <div className="flex items-center gap-2">
              {systemData.alerts.length > 0 && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-400/20 to-rose-500/20 border border-red-400/30 flex items-center justify-center">
                  <span className="text-red-400 font-bold text-sm">{systemData.alerts.length}</span>
                </div>
              )}
              <FiAlertCircle className="w-6 h-6 text-cyan-400" />
            </div>
          </div>

          <div className="space-y-4">
            {systemData.alerts.length > 0 ? (
              systemData.alerts.slice(0, 3).map((alert, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-l-4 transition-all duration-300 hover:scale-[1.02] ${alert.level === 'critical' ? 'border-red-400' :
                      alert.level === 'warning' ? 'border-yellow-400' : 'border-cyan-400'
                    } ${getAlertColor(alert.level)}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${alert.level === 'critical' ? 'bg-red-400' :
                          alert.level === 'warning' ? 'bg-yellow-400' : 'bg-cyan-400'
                        } animate-pulse`} />
                      <span className={`text-sm font-semibold ${alert.level === 'critical' ? 'text-red-400' :
                          alert.level === 'warning' ? 'text-yellow-400' : 'text-cyan-400'
                        }`}>
                        {alert.level.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-xs text-cyan-300/60">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-cyan-300 text-sm">{alert.message}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <FiCheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4 opacity-50" />
                <div className="text-cyan-300/60">All systems operational</div>
                <div className="text-cyan-400/40 text-sm mt-1">No active alerts</div>
              </div>
            )}

            {systemData.alerts.length > 3 && (
              <div className="text-center pt-4">
                <button className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors">
                  + {systemData.alerts.length - 3} more alerts
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resource Distribution Chart */}
      <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-cyan-400">Resource Distribution</h3>
            <p className="text-cyan-300/60 text-sm">Current resource allocation</p>
          </div>
          <FiPieChart className="w-6 h-6 text-cyan-400" />
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={resourceData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
              >
                {resourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(15, 23, 42, 0.8)" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value}%`, 'Usage']}
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.95)',
                  border: '1px solid rgba(34, 211, 238, 0.3)',
                  borderRadius: '10px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-cyan-400/20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-cyan-300/60 text-sm">
            Last updated: {new Date(systemData.timestamp).toLocaleString()}
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-cyan-300 text-sm">Healthy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse"></div>
              <span className="text-cyan-300 text-sm">Warning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400 animate-pulse"></div>
              <span className="text-cyan-300 text-sm">Critical</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add CSS for glass effect */}
      <style jsx global>{`
        .glass-panel {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
}