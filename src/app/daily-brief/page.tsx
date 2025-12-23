"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FiCloud, FiCalendar, FiGlobe, FiSun, FiWind, FiDroplet,
  FiArrowLeft, FiClock, FiTrendingUp, FiCheckCircle,
  FiAlertCircle, FiActivity, FiBarChart2, FiThermometer,
  FiMapPin, FiChevronRight, FiMoreVertical, FiDownload,
  FiRefreshCw, FiSettings
} from 'react-icons/fi';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, RadialBarChart, RadialBar
} from 'recharts';

interface DailyBriefData {
  success: boolean;
  brief: {
    date: string;
    weather: {
      location: string;
      current: {
        temperature: number;
        condition: string;
        humidity: number;
        windSpeed: number;
        feelsLike: number;
        uvIndex: number;
        precipitation: number;
        sunrise: string;
        sunset: string;
      };
      forecast: Array<{
        day: string;
        high: number;
        low: number;
        condition: string;
        precipitation: number;
      }>;
    };
    news: Array<{
      title: string;
      source: string;
      time: string;
      category: string;
      url?: string;
      sentiment: 'positive' | 'neutral' | 'negative';
    }>;
    calendar: {
      today: Array<{
        title: string;
        time: string;
        duration: string;
        type: string;
        participants: number;
      }>;
      upcoming: Array<{
        title: string;
        date: string;
        time: string;
        duration: string;
        priority: string;
      }>;
    };
    tasks: {
      total: number;
      completed: number;
      inProgress: number;
      overdue: number;
      priority: Array<{
        title: string;
        due: string;
        priority: 'high' | 'medium' | 'low';
        progress: number;
      }>;
    };
    summary: {
      meetingsToday: number;
      tasksDueToday: number;
      weatherCondition: string;
      topNews: string;
    };
  };
  timestamp: string;
}

export default function DailyBriefPage() {
  const [briefData, setBriefData] = useState<DailyBriefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'details'>('overview');
  const [weatherChartData, setWeatherChartData] = useState<any[]>([]);
  const [taskChartData, setTaskChartData] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchDailyBrief();
  }, []);

  const fetchDailyBrief = async () => {
    try {
      const response = await fetch('/api/daily-brief');
      const data = await response.json();
      if (data.success) {
        setBriefData(data);
        prepareChartData(data);
        setError(null);
      } else {
        setError('Failed to fetch daily brief');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const prepareChartData = (data: DailyBriefData) => {
    // Prepare weather chart data
    if (data.brief.weather.forecast) {
      const weatherData = data.brief.weather.forecast.map(day => ({
        name: day.day.substring(0, 3),
        temperature: day.high,
        low: day.low,
        precipitation: day.precipitation
      }));
      setWeatherChartData(weatherData);
    }

    // Prepare task chart data
    if (data.brief.tasks) {
      setTaskChartData([
        { name: 'Completed', value: data.brief.tasks.completed, color: '#22c55e' },
        { name: 'In Progress', value: data.brief.tasks.inProgress, color: '#f59e0b' },
        { name: 'Overdue', value: data.brief.tasks.overdue, color: '#ef4444' },
        { name: 'Remaining', value: data.brief.tasks.total - data.brief.tasks.completed - data.brief.tasks.inProgress, color: '#64748b' }
      ]);
    }
  };

  const getWeatherIcon = (condition: string) => {
    const lower = condition.toLowerCase();
    if (lower.includes('sun') || lower.includes('clear')) return <FiSun className="w-8 h-8 text-yellow-500" />;
    if (lower.includes('cloud')) return <FiCloud className="w-8 h-8 text-gray-400" />;
    if (lower.includes('rain')) return <FiDroplet className="w-8 h-8 text-blue-400" />;
    if (lower.includes('wind')) return <FiWind className="w-8 h-8 text-blue-300" />;
    return <FiSun className="w-8 h-8 text-yellow-500" />;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-500';
      case 'negative': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-cyan-400 text-2xl">Loading Daily Brief...</div>
          <p className="text-slate-400 mt-2">Fetching your personalized dashboard</p>
        </div>
      </div>
    );
  }

  if (error || !briefData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="glass-panel rounded-xl p-8 max-w-md text-center">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <div className="text-red-400 text-xl mb-2">Error Loading Data</div>
          <p className="text-slate-300 mb-6">{error}</p>
          <button
            onClick={fetchDailyBrief}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6 overflow-scroll-hidden">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <button
              onClick={() => router.back()}
              className="mb-2 flex items-center gap-2 text-slate-300 hover:text-white transition-colors group"
            >
              <FiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Back to Dashboard
            </button>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Daily Brief</h1>
            <p className="text-slate-400">{briefData.brief.date} • Your personalized overview</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDailyBrief}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 flex items-center gap-2 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors">
              <FiSettings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700 mb-8">
          {(['overview', 'analytics', 'details'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium text-sm uppercase tracking-wider transition-colors relative ${activeTab === tab
                  ? 'text-blue-400'
                  : 'text-slate-400 hover:text-slate-300'
                }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="glass-panel rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <FiCalendar className="w-6 h-6 text-blue-400" />
                </div>
                <span className="text-xs font-medium text-blue-400 bg-blue-500/20 px-2 py-1 rounded">
                  Today
                </span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">{briefData.brief.summary.meetingsToday}</div>
              <div className="text-slate-400 text-sm">Meetings Scheduled</div>
              <div className="mt-4 text-xs text-slate-500">
                Next: {briefData.brief.calendar.today[0]?.time || 'No meetings'}
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <FiCheckCircle className="w-6 h-6 text-green-400" />
                </div>
                <span className="text-xs font-medium text-green-400 bg-green-500/20 px-2 py-1 rounded">
                  {Math.round((briefData.brief.tasks.completed / briefData.brief.tasks.total) * 100)}%
                </span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">{briefData.brief.tasks.completed}/{briefData.brief.tasks.total}</div>
              <div className="text-slate-400 text-sm">Tasks Completed</div>
              <div className="mt-3 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                  style={{ width: `${(briefData.brief.tasks.completed / briefData.brief.tasks.total) * 100}%` }}
                />
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-amber-500/20 rounded-lg">
                  {getWeatherIcon(briefData.brief.weather.current.condition)}
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <FiMapPin className="w-3 h-3" />
                  {briefData.brief.weather.location}
                </div>
              </div>
              <div className="text-2xl font-bold text-white mb-1">{briefData.brief.weather.current.temperature}°C</div>
              <div className="text-slate-400 text-sm">{briefData.brief.weather.current.condition}</div>
              <div className="mt-4 flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <FiDroplet className="w-3 h-3 text-blue-400" />
                  <span className="text-slate-400">{briefData.brief.weather.current.humidity}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <FiWind className="w-3 h-3 text-blue-300" />
                  <span className="text-slate-400">{briefData.brief.weather.current.windSpeed} km/h</span>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <FiTrendingUp className="w-6 h-6 text-purple-400" />
                </div>
                <span className="text-xs font-medium text-purple-400 bg-purple-500/20 px-2 py-1 rounded">
                  Trending
                </span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {briefData.brief.news.filter(n => n.sentiment === 'positive').length}
              </div>
              <div className="text-slate-400 text-sm">Positive News Today</div>
              <div className="mt-4 text-xs text-slate-500">
                {briefData.brief.news.length} total articles
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Weather Chart */}
            <div className="lg:col-span-2 glass-panel rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Weather Forecast</h3>
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <FiMapPin className="w-4 h-4" />
                  {briefData.brief.weather.location}
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weatherChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={12}
                      label={{ value: '°C', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: 'white' }}
                      formatter={(value) => [`${value}°C`, 'Temperature']}
                    />
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      stroke="#3b82f6"
                      fill="url(#colorTemp)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="low"
                      stroke="#8b5cf6"
                      fill="url(#colorLow)"
                      strokeWidth={2}
                      opacity={0.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mt-6">
                {briefData.brief.weather.forecast.map((day, index) => (
                  <div key={index} className="text-center p-3 bg-slate-800/50 rounded-lg">
                    <div className="text-slate-300 text-sm font-medium mb-2">{day.day}</div>
                    <div className="mb-2 flex justify-center">
                      {getWeatherIcon(day.condition)}
                    </div>
                    <div className="text-white font-semibold">{day.high}°</div>
                    <div className="text-slate-400 text-xs">{day.low}°</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tasks Progress */}
            <div className="glass-panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">Task Overview</h3>

              <div className="h-48 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {taskChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: 'white' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {briefData.brief.tasks.priority.map((task, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                      <span className="text-slate-300 text-sm">{task.title}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400">{task.due}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Calendar & News */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Calendar */}
            <div className="glass-panel rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Today's Schedule</h3>
                <span className="text-sm text-slate-400">
                  {briefData.brief.calendar.today.length} events
                </span>
              </div>

              <div className="space-y-4">
                {briefData.brief.calendar.today.map((event, index) => (
                  <div key={index} className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-blue-500">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="text-white font-medium mb-1">{event.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-slate-400">
                          <span className="flex items-center gap-1">
                            <FiClock className="w-4 h-4" />
                            {event.time}
                          </span>
                          <span>{event.duration}</span>
                          <span>{event.participants} participants</span>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-blue-400 bg-blue-500/20 px-2 py-1 rounded">
                        {event.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* News */}
            <div className="glass-panel rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Top News</h3>
                <FiGlobe className="w-5 h-5 text-slate-400" />
              </div>

              <div className="space-y-4">
                {briefData.brief.news.slice(0, 4).map((article, index) => (
                  <div key={index} className="p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800/70 transition-colors cursor-pointer group">
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 mt-2 rounded-full ${getSentimentColor(article.sentiment)}`}></div>
                      <div className="flex-1">
                        <h4 className="text-white font-medium mb-2 group-hover:text-blue-400 transition-colors">
                          {article.title}
                        </h4>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-3">
                            <span className="text-slate-400">{article.source}</span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-400">{article.time}</span>
                          </div>
                          <FiChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Task Completion Trend */}
            <div className="glass-panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">Task Completion Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { day: 'Mon', completed: 12, total: 20 },
                    { day: 'Tue', completed: 18, total: 25 },
                    { day: 'Wed', completed: 15, total: 22 },
                    { day: 'Thu', completed: 22, total: 28 },
                    { day: 'Fri', completed: 20, total: 24 },
                    { day: 'Sat', completed: 8, total: 15 },
                    { day: 'Sun', completed: 5, total: 10 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="day" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: 'white' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="completed"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: '#10b981' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weather Metrics */}
            <div className="glass-panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">Weather Metrics</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weatherChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: 'white' }}
                    />
                    <Legend />
                    <Bar dataKey="temperature" fill="#3b82f6" name="High Temp (°C)" />
                    <Bar dataKey="low" fill="#8b5cf6" name="Low Temp (°C)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Additional Analytics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel rounded-xl p-6">
              <h4 className="text-white font-medium mb-4">News Sentiment</h4>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    innerRadius="20%"
                    outerRadius="80%"
                    data={[
                      { name: 'Positive', value: briefData.brief.news.filter(n => n.sentiment === 'positive').length, fill: '#10b981' },
                      { name: 'Neutral', value: briefData.brief.news.filter(n => n.sentiment === 'neutral').length, fill: '#3b82f6' },
                      { name: 'Negative', value: briefData.brief.news.filter(n => n.sentiment === 'negative').length, fill: '#ef4444' },
                    ]}
                    startAngle={180}
                    endAngle={0}
                  >
                    <RadialBar label={{ fill: '#fff' }} background dataKey="value" />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-6">
              <h4 className="text-white font-medium mb-4">Task Distribution</h4>
              <div className="space-y-4">
                {taskChartData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-slate-300 text-sm">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">{item.value}</span>
                      <span className="text-slate-400 text-xs">
                        ({Math.round((item.value / briefData.brief.tasks.total) * 100)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-xl p-6">
              <h4 className="text-white font-medium mb-4">Meeting Hours</h4>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {briefData.brief.calendar.today.reduce((total, event) => {
                    const hours = parseInt(event.duration.split(' ')[0]);
                    return total + (isNaN(hours) ? 0 : hours);
                  }, 0)}h
                </div>
                <p className="text-slate-400 text-sm">Total meeting time today</p>
                <div className="mt-4 text-xs text-slate-500">
                  Average per day: 4.2h
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Tab */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-6">Detailed Weather Information</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                <FiThermometer className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{briefData.brief.weather.current.feelsLike}°C</div>
                <div className="text-slate-400 text-sm">Feels Like</div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                <FiDroplet className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{briefData.brief.weather.current.humidity}%</div>
                <div className="text-slate-400 text-sm">Humidity</div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                <FiWind className="w-8 h-8 text-blue-300 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{briefData.brief.weather.current.windSpeed} km/h</div>
                <div className="text-slate-400 text-sm">Wind Speed</div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                <FiActivity className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{briefData.brief.weather.current.uvIndex}</div>
                <div className="text-slate-400 text-sm">UV Index</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">All Tasks</h3>
              <div className="space-y-3">
                {briefData.brief.tasks.priority.map((task, index) => (
                  <div key={index} className="p-4 bg-slate-800/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`}></div>
                        <span className="text-white font-medium">{task.title}</span>
                      </div>
                      <div className={`text-xs font-medium px-2 py-1 rounded ${getPriorityColor(task.priority)} text-white`}>
                        {task.priority.toUpperCase()}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Due: {task.due}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-slate-400">{task.progress}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">Upcoming Calendar Events</h3>
              <div className="space-y-3">
                {briefData.brief.calendar.upcoming.map((event, index) => (
                  <div key={index} className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-purple-500">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium">{event.title}</h4>
                      <span className="text-xs text-purple-400 bg-purple-500/20 px-2 py-1 rounded">
                        {event.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span>{event.date}</span>
                      <span>•</span>
                      <span>{event.time}</span>
                      <span>•</span>
                      <span>{event.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-slate-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-slate-500 text-sm">
            Last updated: {new Date(briefData.timestamp).toLocaleString()}
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
              <FiDownload className="w-4 h-4" />
              Export Report
            </button>
            <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
              <FiMoreVertical className="w-4 h-4" />
              More Options
            </button>
          </div>
        </div>
      </div>

      {/* CSS for gradients */}
      <style jsx>{`
        .glass-panel {
          background: rgba(30, 41, 59, 0.5);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}