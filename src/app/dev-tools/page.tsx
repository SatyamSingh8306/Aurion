"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiCode, FiTerminal, FiGitBranch, FiCommand, FiFolder, FiGlobe, FiPlay, FiArrowLeft, FiCheckCircle, FiXCircle, FiLoader, FiZap, FiGrid, FiCpu, FiActivity } from 'react-icons/fi';

interface DevToolsData {
  success: boolean;
  message: string;
  tools: {
    [key: string]: string;
  };
  timestamp: string;
}

interface AvailableTool {
  name: string;
  description: string;
  icon: React.ReactNode;
  status: 'available' | 'unavailable';
  command?: string;
  category: 'editor' | 'terminal' | 'browser' | 'system' | 'devops';
}

export default function DevToolsPage() {
  const [toolsData, setToolsData] = useState<DevToolsData | null>(null);
  const [availableTools, setAvailableTools] = useState<AvailableTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const router = useRouter();

  useEffect(() => {
    checkAvailableTools();
  }, []);

  const checkAvailableTools = async () => {
    try {
      const response = await fetch('/api/dev-tools');
      const data = await response.json();

      const tools: AvailableTool[] = [
        {
          name: 'vscode',
          description: 'Visual Studio Code Editor',
          icon: <FiCode className="w-6 h-6" />,
          status: data.availableTools?.includes('vscode') ? 'available' : 'unavailable',
          command: 'code .',
          category: 'editor'
        },
        {
          name: 'terminal',
          description: 'Command Prompt Terminal',
          icon: <FiTerminal className="w-6 h-6" />,
          status: 'available',
          command: 'start cmd',
          category: 'terminal'
        },
        {
          name: 'powershell',
          description: 'PowerShell Terminal',
          icon: <FiCommand className="w-6 h-6" />,
          status: 'available',
          command: 'start powershell',
          category: 'terminal'
        },
        {
          name: 'git',
          description: 'Git Version Control',
          icon: <FiGitBranch className="w-6 h-6" />,
          status: data.availableTools?.includes('git') ? 'available' : 'unavailable',
          command: 'start cmd /k git status',
          category: 'devops'
        },
        {
          name: 'explorer',
          description: 'File Explorer',
          icon: <FiFolder className="w-6 h-6" />,
          status: 'available',
          command: 'explorer .',
          category: 'system'
        },
        {
          name: 'browser',
          description: 'Web Browser',
          icon: <FiGlobe className="w-6 h-6" />,
          status: 'available',
          command: 'start chrome',
          category: 'browser'
        },
        {
          name: 'npm',
          description: 'NPM Package Manager',
          icon: <FiPlay className="w-6 h-6" />,
          status: data.availableTools?.includes('npm') ? 'available' : 'unavailable',
          command: 'start cmd /k npm start',
          category: 'devops'
        }
      ];

      setAvailableTools(tools);
      setError(null);
    } catch (err) {
      setError('Failed to check available tools');
    } finally {
      setLoading(false);
    }
  };

  const launchTool = async (toolName: string) => {
    setLaunching(toolName);
    try {
      const response = await fetch('/api/dev-tools', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tools: [toolName]
        })
      });

      const data = await response.json();
      setToolsData(data);

      if (data.success) {
        setTimeout(() => {
          setToolsData(null);
        }, 3000);
      }
    } catch (err) {
      setError('Failed to launch tool');
    } finally {
      setLaunching(null);
    }
  };

  const launchAllTools = async () => {
    setLaunching('all');
    try {
      const availableToolNames = availableTools
        .filter(tool => tool.status === 'available')
        .map(tool => tool.name);

      const response = await fetch('/api/dev-tools', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tools: availableToolNames
        })
      });

      const data = await response.json();
      setToolsData(data);

      if (data.success) {
        setTimeout(() => {
          setToolsData(null);
        }, 3000);
      }
    } catch (err) {
      setError('Failed to launch tools');
    } finally {
      setLaunching(null);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'editor': return <FiCode className="w-4 h-4" />;
      case 'terminal': return <FiTerminal className="w-4 h-4" />;
      case 'devops': return <FiGitBranch className="w-4 h-4" />;
      case 'system': return <FiCpu className="w-4 h-4" />;
      case 'browser': return <FiGlobe className="w-4 h-4" />;
      default: return <FiGrid className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'editor': return 'from-blue-500 to-cyan-400';
      case 'terminal': return 'from-green-500 to-emerald-400';
      case 'devops': return 'from-purple-500 to-pink-400';
      case 'system': return 'from-orange-500 to-amber-400';
      case 'browser': return 'from-red-500 to-rose-400';
      default: return 'from-gray-600 to-gray-400';
    }
  };

  const filteredTools = activeCategory === 'all'
    ? availableTools
    : availableTools.filter(tool => tool.category === activeCategory);

  const categories = [
    { id: 'all', name: 'All Tools', count: availableTools.length },
    { id: 'editor', name: 'Editor', count: availableTools.filter(t => t.category === 'editor').length },
    { id: 'terminal', name: 'Terminal', count: availableTools.filter(t => t.category === 'terminal').length },
    { id: 'devops', name: 'DevOps', count: availableTools.filter(t => t.category === 'devops').length },
    { id: 'system', name: 'System', count: availableTools.filter(t => t.category === 'system').length },
    { id: 'browser', name: 'Browser', count: availableTools.filter(t => t.category === 'browser').length },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-emerald-900 to-green-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
            <FiZap className="w-10 h-10 text-cyan-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <div className="text-cyan-400 text-2xl font-semibold mb-2">Initializing Dev Tools</div>
          <div className="text-cyan-300/60">Checking your development environment...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-emerald-900 to-green-900 p-6 overflow-scroll-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-400/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="relative mb-8">
        <button
          onClick={() => router.back()}
          className="group mb-6 flex items-center gap-2 text-cyan-300 hover:text-cyan-200 transition-all duration-300"
        >
          <div className="p-2 rounded-lg bg-cyan-400/10 group-hover:bg-cyan-400/20 transition-colors">
            <FiArrowLeft className="w-4 h-4" />
          </div>
          <span className="group-hover:translate-x-1 transition-transform">Back to Dashboard</span>
        </button>

        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400">
                <FiZap className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  Development Tools
                </h1>
                <p className="text-cyan-300/70 mt-1">Launch and manage your development environment</p>
              </div>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="glass-panel rounded-xl px-4 py-2 border border-cyan-400/20">
              <div className="flex items-center gap-2 text-cyan-400">
                <FiActivity className="w-4 h-4" />
                <span className="text-sm">{availableTools.filter(t => t.status === 'available').length} / {availableTools.length} tools ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Notification */}
      {toolsData && (
        <div className={`relative mb-8 p-6 rounded-2xl backdrop-blur-xl border transition-all duration-500 ${toolsData.success
            ? 'bg-gradient-to-r from-green-400/10 via-emerald-400/5 to-green-400/10 border-green-400/30'
            : 'bg-gradient-to-r from-red-400/10 via-rose-400/5 to-red-400/10 border-red-400/30'
          } animate-slideDown`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${toolsData.success
                ? 'bg-green-400/20 text-green-400'
                : 'bg-red-400/20 text-red-400'
              }`}>
              {toolsData.success ? (
                <FiCheckCircle className="w-6 h-6" />
              ) : (
                <FiXCircle className="w-6 h-6" />
              )}
            </div>
            <div className="flex-1">
              <div className={`text-lg font-semibold ${toolsData.success ? 'text-green-400' : 'text-red-400'
                }`}>
                {toolsData.message}
              </div>
              {toolsData.success && (
                <div className="flex flex-wrap gap-4 mt-2">
                  {Object.entries(toolsData.tools).map(([tool, status]) => (
                    <div key={tool} className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${status === 'launched' || status === 'opened' || status === 'ready'
                          ? 'bg-green-400 animate-pulse'
                          : 'bg-red-400'
                        }`} />
                      <span className="text-cyan-300 text-sm capitalize">{tool}</span>
                      <span className="text-cyan-300/60 text-sm">• {status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <FiGrid className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-cyan-400">Categories</h3>
        </div>
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`group relative px-4 py-3 rounded-xl backdrop-blur-sm border transition-all duration-300 flex items-center gap-3 ${activeCategory === category.id
                  ? 'bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 border-cyan-400/40 scale-105'
                  : 'bg-white/5 border-cyan-400/10 hover:border-cyan-400/30 hover:bg-cyan-400/10'
                }`}
            >
              <div className={`p-2 rounded-lg ${activeCategory === category.id
                  ? 'bg-gradient-to-br from-cyan-400 to-emerald-400 text-white'
                  : 'bg-cyan-400/10 text-cyan-400'
                }`}>
                {getCategoryIcon(category.id)}
              </div>
              <div className="text-left">
                <div className={`font-medium ${activeCategory === category.id ? 'text-white' : 'text-cyan-300'
                  }`}>
                  {category.name}
                </div>
                <div className={`text-xs ${activeCategory === category.id ? 'text-cyan-200' : 'text-cyan-400/60'
                  }`}>
                  {category.count} tools
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <div className="glass-panel rounded-2xl p-6 border border-cyan-400/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold text-cyan-400 mb-1">Quick Actions</h3>
              <p className="text-cyan-300/60 text-sm">One-click operations for your workflow</p>
            </div>
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-400/20 to-emerald-400/20">
              <FiZap className="w-6 h-6 text-cyan-400" />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={launchAllTools}
              disabled={launching !== null}
              className="group relative overflow-hidden px-6 py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-white font-semibold hover:shadow-xl hover:shadow-cyan-400/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              {launching === 'all' ? (
                <>
                  <FiLoader className="w-5 h-5 animate-spin relative z-10" />
                  <span className="relative z-10">Launching All Tools...</span>
                </>
              ) : (
                <>
                  <FiPlay className="w-5 h-5 relative z-10" />
                  <span className="relative z-10">Launch All Available Tools</span>
                </>
              )}
            </button>

            <button
              onClick={checkAvailableTools}
              disabled={launching !== null}
              className="px-6 py-4 rounded-xl bg-white/5 border border-cyan-400/20 text-cyan-400 hover:bg-cyan-400/10 hover:border-cyan-400/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
            >
              <FiLoader className="w-5 h-5" />
              Refresh Status
            </button>
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredTools.map((tool) => (
          <div
            key={tool.name}
            className={`group relative overflow-hidden rounded-2xl backdrop-blur-sm border transition-all duration-500 ${tool.status === 'available'
                ? 'bg-gradient-to-br from-white/5 to-transparent hover:scale-105 hover:shadow-xl hover:shadow-cyan-400/10 border-cyan-400/20 hover:border-cyan-400/40'
                : 'bg-gradient-to-br from-gray-400/5 to-transparent border-gray-400/20 opacity-70'
              }`}
          >
            {/* Category Badge */}
            <div className="absolute top-4 right-4">
              <div className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${tool.status === 'available'
                  ? 'bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 text-cyan-300 border border-cyan-400/30'
                  : 'bg-gray-400/20 text-gray-400 border border-gray-400/30'
                }`}>
                {tool.category}
              </div>
            </div>

            {/* Tool Content */}
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className={`p-4 rounded-xl ${tool.status === 'available'
                    ? 'bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 text-cyan-400'
                    : 'bg-gray-400/20 text-gray-400'
                  }`}>
                  {tool.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-cyan-300 capitalize">
                      {tool.name}
                    </h3>
                    <div className={`w-2 h-2 rounded-full ${tool.status === 'available'
                        ? 'bg-green-400 animate-pulse'
                        : 'bg-red-400'
                      }`} />
                  </div>
                  <p className={`text-sm ${tool.status === 'available' ? 'text-cyan-300/70' : 'text-gray-400'
                    }`}>
                    {tool.description}
                  </p>
                </div>
              </div>

              {/* Command Preview */}
              {tool.command && (
                <div className={`mb-6 p-4 rounded-xl font-mono text-sm border ${tool.status === 'available'
                    ? 'bg-black/30 border-cyan-400/20 text-cyan-300'
                    : 'bg-gray-900/50 border-gray-400/20 text-gray-400'
                  }`}>
                  <div className="text-xs text-cyan-300/50 mb-1">Command</div>
                  {tool.command}
                </div>
              )}

              {/* Status & Action */}
              <div className="flex items-center justify-between">
                <div className={`px-4 py-2 rounded-lg ${tool.status === 'available'
                    ? 'bg-green-400/10 text-green-400'
                    : 'bg-red-400/10 text-red-400'
                  }`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${tool.status === 'available' ? 'bg-green-400' : 'bg-red-400'
                      }`} />
                    <span className="text-sm font-medium">
                      {tool.status === 'available' ? 'Ready to Launch' : 'Not Available'}
                    </span>
                  </div>
                </div>

                {tool.status === 'available' && (
                  <button
                    onClick={() => launchTool(tool.name)}
                    disabled={launching !== null}
                    className="group relative overflow-hidden px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 text-cyan-400 hover:from-cyan-400/30 hover:to-emerald-400/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-cyan-400/30 hover:border-cyan-400/50 flex items-center gap-2"
                  >
                    {launching === tool.name ? (
                      <>
                        <FiLoader className="w-4 h-4 animate-spin" />
                        <span>Launching...</span>
                      </>
                    ) : (
                      <>
                        <FiPlay className="w-4 h-4" />
                        <span>Launch</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats & Environment Info */}
      <div className="glass-panel rounded-2xl p-8 border border-cyan-400/20 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats */}
          <div>
            <h3 className="text-xl font-semibold text-cyan-400 mb-6 flex items-center gap-3">
              <FiActivity className="w-6 h-6" />
              Environment Stats
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <span className="text-cyan-300">Available Tools</span>
                <span className="text-3xl font-bold text-green-400">
                  {availableTools.filter(t => t.status === 'available').length}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <span className="text-cyan-300">Total Tools</span>
                <span className="text-3xl font-bold text-cyan-400">
                  {availableTools.length}
                </span>
              </div>
            </div>
          </div>

          {/* Availability Chart */}
          <div>
            <h3 className="text-xl font-semibold text-cyan-400 mb-6">Availability</h3>
            <div className="space-y-4">
              {categories.filter(c => c.id !== 'all').map(category => {
                const categoryTools = availableTools.filter(t => t.category === category.id);
                const availableCount = categoryTools.filter(t => t.status === 'available').length;
                const percentage = categoryTools.length > 0 ? (availableCount / categoryTools.length) * 100 : 0;

                return (
                  <div key={category.id} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cyan-300 capitalize">{category.name}</span>
                      <span className="text-cyan-400">{availableCount}/{categoryTools.length}</span>
                    </div>
                    <div className="h-2 bg-gray-400/20 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${getCategoryColor(category.id)} transition-all duration-1000`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Tips */}
          <div>
            <h3 className="text-xl font-semibold text-cyan-400 mb-6">Quick Tips</h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-400/10 to-transparent border border-cyan-400/20">
                <div className="text-cyan-400 font-medium mb-2">🚀 Launch All</div>
                <div className="text-cyan-300/70 text-sm">One-click to open all available development tools</div>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-400/10 to-transparent border border-emerald-400/20">
                <div className="text-emerald-400 font-medium mb-2">⚡ Quick Start</div>
                <div className="text-cyan-300/70 text-sm">VS Code opens with your current project directory</div>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-400/10 to-transparent border border-purple-400/20">
                <div className="text-purple-400 font-medium mb-2">🔧 DevOps Ready</div>
                <div className="text-cyan-300/70 text-sm">Git and NPM tools open with their respective commands</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Last Updated */}
      {toolsData && (
        <div className="text-center text-cyan-300/50 text-sm pb-4">
          Last action: {new Date(toolsData.timestamp).toLocaleTimeString()} •
          <span className="ml-2 text-cyan-400/70">System ready for development</span>
        </div>
      )}

      {/* Add CSS for animations */}
      <style jsx global>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
        }
      `}</style>
    </div>
  );
}