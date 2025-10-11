"use client";
import { useState, useEffect } from 'react';
import { FiBell, FiActivity, FiX, FiChevronRight } from 'react-icons/fi';

interface Notification {
  id: number;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
}

interface Activity {
  id: number;
  action: string;
  timestamp: Date;
  status: 'completed' | 'running' | 'failed';
}

export const NotificationPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'notifications' | 'activity'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      type: 'success',
      title: 'System Update',
      message: 'Neural network optimization completed successfully',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
    },
    {
      id: 2,
      type: 'info',
      title: 'New Task',
      message: 'Calendar sync scheduled for 20:00',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
    },
    {
      id: 3,
      type: 'warning',
      title: 'Security Alert',
      message: 'Unusual network activity detected',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
    },
  ]);

  const [activities, setActivities] = useState<Activity[]>([
    {
      id: 1,
      action: 'Processed voice command: "What\'s the weather?"',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      status: 'completed',
    },
    {
      id: 2,
      action: 'Executed system diagnostic scan',
      timestamp: new Date(Date.now() - 8 * 60 * 1000),
      status: 'completed',
    },
    {
      id: 3,
      action: 'Syncing calendar events',
      timestamp: new Date(Date.now() - 12 * 60 * 1000),
      status: 'running',
    },
  ]);

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-green-400 border-green-400/30';
      case 'warning':
        return 'text-yellow-400 border-yellow-400/30';
      case 'error':
        return 'text-red-400 border-red-400/30';
      default:
        return 'text-cyan-400 border-cyan-400/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'running':
        return 'text-yellow-400 animate-pulse';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-cyan-400';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    return `${Math.floor(diff / 60)}h ago`;
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-24 right-80 z-50 w-12 h-12 rounded-full glass-panel-strong border border-cyan-400/50 flex items-center justify-center hover:glow-cyan transition-all duration-300"
      >
        <FiBell className="w-5 h-5 text-cyan-400" />
        {notifications.length > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">{notifications.length}</span>
          </div>
        )}
      </button>

      {/* Panel */}
      <div 
        className={`fixed top-20 right-80 w-80 h-96 glass-panel-strong border border-cyan-400/30 rounded-lg z-30 transition-all duration-300 ${
          isOpen ? 'opacity-100 visible translate-x-0' : 'opacity-0 invisible translate-x-full'
        }`}
        style={{
          animation: isOpen ? 'slide-in-right 0.3s ease-out' : undefined,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-cyan-400/30">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`px-3 py-1.5 rounded-lg text-sm font-montserrat transition-colors ${
                activeTab === 'notifications' 
                  ? 'bg-cyan-400/20 text-cyan-400' 
                  : 'text-cyan-400/60 hover:text-cyan-400'
              }`}
            >
              Notifications
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-3 py-1.5 rounded-lg text-sm font-montserrat transition-colors ${
                activeTab === 'activity' 
                  ? 'bg-cyan-400/20 text-cyan-400' 
                  : 'text-cyan-400/60 hover:text-cyan-400'
              }`}
            >
              Activity
            </button>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-full hover:bg-cyan-400/10 transition-colors"
          >
            <FiX className="w-4 h-4 text-cyan-400/60" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'notifications' ? (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`glass-panel rounded-lg p-3 border-l-4 ${getNotificationColor(notification.type)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-cyan-300 mb-1">
                      {notification.title}
                    </h4>
                    <p className="text-xs text-cyan-400/70 mb-2">
                      {notification.message}
                    </p>
                    <span className="text-xs text-cyan-400/50">
                      {formatTime(notification.timestamp)}
                    </span>
                  </div>
                  <FiChevronRight className="w-4 h-4 text-cyan-400/40 mt-1" />
                </div>
              </div>
            ))
          ) : (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="glass-panel rounded-lg p-3 border border-cyan-400/20"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-sm text-cyan-300 mb-1">
                      {activity.action}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${getStatusColor(activity.status)}`}>
                        {activity.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-cyan-400/50">
                        {formatTime(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                  <FiActivity className="w-4 h-4 text-cyan-400/40 mt-1" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* System Stats */}
        <div className="p-4 border-t border-cyan-400/30">
          <h4 className="text-sm font-semibold text-cyan-400 mb-3 font-montserrat">
            Quick Stats
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-panel rounded-lg p-2 text-center">
              <div className="text-lg font-bold text-cyan-400">24</div>
              <div className="text-xs text-cyan-400/60">Tasks Today</div>
            </div>
            <div className="glass-panel rounded-lg p-2 text-center">
              <div className="text-lg font-bold text-green-400">98%</div>
              <div className="text-xs text-cyan-400/60">Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};
