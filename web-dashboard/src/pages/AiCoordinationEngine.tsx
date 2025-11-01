import { Bot, MessageSquare, Clock, CheckCircle, AlertCircle, ArrowUpRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const aiStats = [
  { name: 'Tasks Automated', value: '2,847', change: '+23%', icon: Bot, color: 'text-purple-500' },
  { name: 'Active Conversations', value: '42', change: '+8', icon: MessageSquare, color: 'text-blue-500' },
  { name: 'Avg Response Time', value: '2.3s', change: '-0.5s', icon: Clock, color: 'text-green-500' },
  { name: 'Success Rate', value: '96.8%', change: '+2.1%', icon: CheckCircle, color: 'text-emerald-500' },
];

const automationTrend = [
  { week: 'Week 1', automated: 520, manual: 180 },
  { week: 'Week 2', automated: 640, manual: 140 },
  { week: 'Week 3', automated: 720, manual: 110 },
  { week: 'Week 4', automated: 850, manual: 90 },
];

const taskDistribution = [
  { name: 'Cleaning', value: 35, color: '#cf97fc' },
  { name: 'Guest Comms', value: 28, color: '#60a5fa' },
  { name: 'Maintenance', value: 20, color: '#34d399' },
  { name: 'Restocking', value: 12, color: '#fbbf24' },
  { name: 'Other', value: 5, color: '#9ca3af' },
];

const recentAiActions = [
  {
    id: 1,
    type: 'Guest Communication',
    description: 'Responded to early check-in request',
    property: '123 Oak Street',
    time: '3 min ago',
    status: 'completed',
    confidence: 98,
  },
  {
    id: 2,
    type: 'Cleaning Coordination',
    description: 'Scheduled next-day cleaning crew',
    property: '456 Maple Ave',
    time: '12 min ago',
    status: 'completed',
    confidence: 95,
  },
  {
    id: 3,
    type: 'Maintenance Alert',
    description: 'Detected low water pressure issue',
    property: '789 Pine Road',
    time: '28 min ago',
    status: 'pending_vendor',
    confidence: 92,
  },
  {
    id: 4,
    type: 'Inventory Management',
    description: 'Ordered toiletries and towels',
    property: '321 Elm Street',
    time: '1 hour ago',
    status: 'completed',
    confidence: 99,
  },
  {
    id: 5,
    type: 'Guest Support',
    description: 'WiFi troubleshooting assistance',
    property: '555 Cedar Lane',
    time: '2 hours ago',
    status: 'completed',
    confidence: 97,
  },
];

export default function AiCoordinationEngine() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">AI Coordination Engine</h1>
        <p className="text-gray-400">Your AI assistant handles property management tasks automatically</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {aiStats.map((stat) => (
          <div key={stat.name} className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              <span className={`text-sm font-medium ${
                stat.change.startsWith('+') ? 'text-green-500' : stat.change.startsWith('-') && stat.name === 'Avg Response Time' ? 'text-green-500' : 'text-gray-400'
              }`}>
                {stat.change}
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-1">{stat.name}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Automation Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={automationTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="week" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f1f2e', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="automated" stroke="#cf97fc" strokeWidth={3} />
              <Line type="monotone" dataKey="manual" stroke="#9ca3af" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Task Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={taskDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {taskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1f1f2e', border: '1px solid #374151', borderRadius: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent AI Actions */}
      <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Recent AI Actions</h2>
          <button className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
            View All
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {recentAiActions.map((action) => (
            <div key={action.id} className="flex items-center justify-between p-4 bg-dark-tertiary rounded-lg hover:bg-opacity-80 transition-all">
              <div className="flex items-center gap-4 flex-1">
                <div className={`w-2 h-2 rounded-full ${
                  action.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'
                }`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-medium">{action.type}</p>
                    <span className="text-xs px-2 py-1 rounded-full bg-purple-500 bg-opacity-20 text-purple-300">
                      {action.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">{action.description}</p>
                  <p className="text-xs text-gray-500 mt-1">{action.property}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm text-gray-400">{action.time}</span>
                <div className="mt-1">
                  {action.status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
