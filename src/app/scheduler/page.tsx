"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiCalendar, FiClock, FiPlus, FiEdit2, FiTrash2, FiCheck, FiX, FiArrowLeft, FiUsers, FiMapPin, FiRepeat, FiBarChart2, FiPieChart, FiTrendingUp } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string;
  end: string;
  location?: string;
  attendees?: string[];
  type: 'meeting' | 'task' | 'reminder' | 'personal';
  priority: 'high' | 'medium' | 'low';
  status: 'scheduled' | 'completed' | 'cancelled';
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    interval: number;
  };
}

interface SchedulerData {
  success: boolean;
  events: CalendarEvent[];
  summary: {
    total: number;
    today: number;
    thisWeek: number;
    nextWeek: number;
    completed: number;
    upcoming: number;
  };
  timestamp: string;
}

export default function SchedulerPage() {
  const [schedulerData, setSchedulerData] = useState<SchedulerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'all'>('today');
  const router = useRouter();

  useEffect(() => {
    fetchSchedulerData();
  }, []);

  const fetchSchedulerData = async () => {
    try {
      const response = await fetch('/api/scheduler');
      const data = await response.json();
      if (data.success) {
        setSchedulerData(data);
        setError(null);
      } else {
        setError('Failed to fetch scheduler data');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async (eventData: Partial<CalendarEvent>) => {
    try {
      const response = await fetch('/api/scheduler', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData)
      });

      const data = await response.json();
      if (data.success) {
        fetchSchedulerData();
        setShowAddModal(false);
      }
    } catch (err) {
      setError('Failed to add event');
    }
  };

  const updateEvent = async (eventId: string, eventData: Partial<CalendarEvent>) => {
    try {
      const response = await fetch(`/api/scheduler/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData)
      });

      const data = await response.json();
      if (data.success) {
        fetchSchedulerData();
        setEditingEvent(null);
      }
    } catch (err) {
      setError('Failed to update event');
    }
  };

  const deleteEvent = async (eventId: string) => {
    try {
      const response = await fetch(`/api/scheduler/${eventId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        fetchSchedulerData();
      }
    } catch (err) {
      setError('Failed to delete event');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-cyan-400 text-xl font-semibold">Loading Scheduler...</div>
          <p className="text-cyan-400/60 mt-2">Organizing your schedule</p>
        </div>
      </div>
    );
  }

  if (error || !schedulerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiX className="w-10 h-10 text-red-400" />
          </div>
          <div className="text-red-400 text-xl font-semibold">Error Loading Data</div>
          <p className="text-red-400/60 mt-2">{error}</p>
          <button
            onClick={fetchSchedulerData}
            className="mt-4 px-6 py-2 bg-cyan-400/20 text-cyan-400 rounded-lg hover:bg-cyan-400/30 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'meeting': return <FiUsers className="w-5 h-5" />;
      case 'task': return <FiCheck className="w-5 h-5" />;
      case 'reminder': return <FiClock className="w-5 h-5" />;
      default: return <FiCalendar className="w-5 h-5" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 border-red-500/30';
      case 'medium': return 'bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 text-yellow-300 border-yellow-500/30';
      case 'low': return 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-300 border-green-500/30';
      default: return 'bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400 bg-green-400/10';
      case 'cancelled': return 'text-red-400 bg-red-400/10';
      default: return 'text-cyan-400 bg-cyan-400/10';
    }
  };

  const getEventsForDate = (date: Date) => {
    return schedulerData.events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const todayEvents = getEventsForDate(new Date());
  const thisWeekEvents = schedulerData.events.filter(event => {
    const eventDate = new Date(event.start);
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return eventDate >= now && eventDate <= weekEnd;
  });

  // Calculate event type distribution for pie chart
  const eventTypeData = schedulerData.events.reduce((acc, event) => {
    acc[event.type] = (acc[event.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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
              Event Scheduler
            </h1>
            <p className="text-cyan-300/70 mt-2">Plan, organize, and track your schedule efficiently</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddModal(true)}
            className="group relative overflow-hidden bg-gradient-to-r from-cyan-500/20 to-purple-500/20 backdrop-blur-sm rounded-xl px-6 py-3 border border-cyan-400/30 hover:border-cyan-400/50 transition-all duration-300 flex items-center gap-3"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <FiPlus className="w-5 h-5 relative z-10" />
            <span className="font-semibold text-cyan-300 relative z-10">Add Event</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Summary Stats with Graphs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-8"
      >
        {[
          { label: 'Total Events', value: schedulerData.summary.total, icon: <FiCalendar />, color: 'from-cyan-500 to-cyan-600' },
          { label: 'Today', value: schedulerData.summary.today, icon: <FiClock />, color: 'from-purple-500 to-purple-600' },
          { label: 'This Week', value: schedulerData.summary.thisWeek, icon: <FiBarChart2 />, color: 'from-blue-500 to-blue-600' },
          { label: 'Next Week', value: schedulerData.summary.nextWeek, icon: <FiTrendingUp />, color: 'from-indigo-500 to-indigo-600' },
          { label: 'Completed', value: schedulerData.summary.completed, icon: <FiCheck />, color: 'from-green-500 to-green-600' },
          { label: 'Upcoming', value: schedulerData.summary.upcoming, icon: <FiClock />, color: 'from-cyan-500 to-purple-500' },
        ].map((stat, index) => (
          <div
            key={index}
            className="group relative overflow-hidden bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-400/20 hover:border-cyan-400/40 transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 rounded-full -translate-y-8 translate-x-8"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}/20`}>
                  <div className={`text-white ${stat.color.replace('from-', 'text-').replace(' to-', ' ')}`}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
              </div>
              <div className="text-gray-400 text-sm font-medium">{stat.label}</div>
              <div className="mt-2 h-1 w-full bg-gray-700/50 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${stat.color} rounded-full transition-all duration-1000`}
                  style={{ width: `${(stat.value / Math.max(...Object.values(schedulerData.summary))) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Main Content with Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Left Column - Events List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl border border-cyan-400/20">
            <div className="flex border-b border-cyan-400/10">
              {(['today', 'upcoming', 'all'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-4 text-sm font-semibold transition-all duration-300 ${activeTab === tab
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-gray-400 hover:text-cyan-300'
                    }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)} Events
                  <span className="ml-2 px-2 py-1 rounded-full text-xs bg-cyan-400/10">
                    {tab === 'today' ? todayEvents.length :
                      tab === 'upcoming' ? schedulerData.summary.upcoming :
                        schedulerData.events.length}
                  </span>
                </button>
              ))}
            </div>

            {/* Events List */}
            <div className="p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-3"
                >
                  {(activeTab === 'today' ? todayEvents :
                    activeTab === 'upcoming' ? thisWeekEvents.filter(e => new Date(e.start) > new Date()) :
                      schedulerData.events)
                    .map((event) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.01 }}
                        className="group relative overflow-hidden bg-gradient-to-r from-gray-800/30 to-gray-900/30 backdrop-blur-sm rounded-xl p-4 border-l-4 border-cyan-400/50 hover:border-cyan-400 transition-all duration-300"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="p-2 rounded-lg bg-cyan-400/10 text-cyan-400">
                                {getEventIcon(event.type)}
                              </div>
                              <div>
                                <h4 className="text-white font-semibold">{event.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(event.priority)} border`}>
                                    {event.priority}
                                  </span>
                                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(event.status)}`}>
                                    {event.status}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-4 text-gray-400 text-sm mb-3">
                              <div className="flex items-center gap-2">
                                <FiClock className="w-4 h-4" />
                                <span>{new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              {event.location && (
                                <div className="flex items-center gap-2">
                                  <FiMapPin className="w-4 h-4" />
                                  <span>{event.location}</span>
                                </div>
                              )}
                              {event.recurring && (
                                <div className="flex items-center gap-2">
                                  <FiRepeat className="w-4 h-4" />
                                  <span>Every {event.recurring.interval} {event.recurring.frequency}</span>
                                </div>
                              )}
                            </div>

                            {event.description && (
                              <p className="text-gray-300 text-sm mb-3 line-clamp-2">{event.description}</p>
                            )}

                            {event.attendees && event.attendees.length > 0 && (
                              <div className="flex items-center gap-2 text-gray-400 text-sm">
                                <FiUsers className="w-4 h-4" />
                                <span className="truncate">{event.attendees.join(', ')}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setEditingEvent(event)}
                              className="p-2 bg-cyan-400/10 text-cyan-400 rounded-lg hover:bg-cyan-400/20 transition-colors"
                            >
                              <FiEdit2 className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => deleteEvent(event.id)}
                              className="p-2 bg-red-400/10 text-red-400 rounded-lg hover:bg-red-400/20 transition-colors"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                  {activeTab === 'today' && todayEvents.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FiCalendar className="w-10 h-10 text-cyan-400/50" />
                      </div>
                      <h4 className="text-white font-semibold mb-2">No events scheduled for today</h4>
                      <p className="text-gray-400">Add an event to get started</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Column - Analytics & Quick Actions */}
        <div className="space-y-6">
          {/* Event Type Distribution */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-cyan-400/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Event Distribution</h3>
              <FiPieChart className="w-5 h-5 text-cyan-400" />
            </div>

            <div className="space-y-4">
              {Object.entries(eventTypeData).map(([type, count], index) => {
                const percentage = (count / schedulerData.events.length) * 100;
                const colors = [
                  'from-cyan-500 to-cyan-600',
                  'from-purple-500 to-purple-600',
                  'from-blue-500 to-blue-600',
                  'from-green-500 to-green-600'
                ];

                return (
                  <div key={type} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-gradient-to-br from-gray-700/50 to-gray-800/50">
                          {getEventIcon(type as any)}
                        </div>
                        <span className="text-gray-300 capitalize">{type}</span>
                      </div>
                      <span className="text-white font-semibold">{count}</span>
                    </div>
                    <div className="h-2 w-full bg-gray-700/50 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${colors[index % colors.length]}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-cyan-400/20">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Quick Meeting', icon: <FiUsers />, color: 'bg-gradient-to-br from-cyan-500/20 to-cyan-600/20' },
                { label: 'Add Task', icon: <FiCheck />, color: 'bg-gradient-to-br from-purple-500/20 to-purple-600/20' },
                { label: 'Set Reminder', icon: <FiClock />, color: 'bg-gradient-to-br from-blue-500/20 to-blue-600/20' },
                { label: 'Personal', icon: <FiCalendar />, color: 'bg-gradient-to-br from-green-500/20 to-green-600/20' },
              ].map((action, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAddModal(true)}
                  className="group relative overflow-hidden rounded-lg p-4 border border-gray-700/50 hover:border-cyan-400/30 transition-all duration-300"
                >
                  <div className={`p-3 rounded-lg ${action.color} mb-3`}>
                    <div className="text-white text-lg">{action.icon}</div>
                  </div>
                  <div className="text-white text-sm font-medium">{action.label}</div>
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Time Insights */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-cyan-400/20">
            <h3 className="text-lg font-semibold text-white mb-4">Time Insights</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Daily Average</span>
                <span className="text-white font-semibold">
                  {Math.round(schedulerData.summary.total / 30)} events/day
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Completion Rate</span>
                <span className="text-green-400 font-semibold">
                  {((schedulerData.summary.completed / schedulerData.summary.total) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Busiest Day</span>
                <span className="text-cyan-400 font-semibold">Tomorrow</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm"
      >
        <div className="text-gray-400">
          <span className="text-cyan-400 font-semibold">{schedulerData.events.length}</span> events managed
          <span className="mx-2">•</span>
          Last updated: <span className="text-white">{new Date(schedulerData.timestamp).toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"></div>
            <span className="text-gray-400">High Priority</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-green-500 to-cyan-500"></div>
            <span className="text-gray-400">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
            <span className="text-gray-400">Scheduled</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}