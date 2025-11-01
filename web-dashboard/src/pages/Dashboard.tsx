import { TrendingUp, DollarSign, Home, Calendar, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const stats = [
  { name: 'Total Revenue', value: '$52,840', change: '+12.5%', icon: DollarSign, color: 'text-green-500' },
  { name: 'Active Properties', value: '24', change: '+2', icon: Home, color: 'text-blue-500' },
  { name: 'Avg Occupancy', value: '87.3%', change: '+5.2%', icon: TrendingUp, color: 'text-purple-500' },
  { name: 'Active Jobs', value: '16', change: '-3', icon: Activity, color: 'text-orange-500' },
];

const revenueData = [
  { month: 'Jan', revenue: 42000, expenses: 28000 },
  { month: 'Feb', revenue: 45000, expenses: 29000 },
  { month: 'Mar', revenue: 48000, expenses: 31000 },
  { month: 'Apr', revenue: 47000, expenses: 30000 },
  { month: 'May', revenue: 51000, expenses: 32000 },
  { month: 'Jun', revenue: 52840, expenses: 33000 },
];

const automationData = [
  { name: 'Cleaning', automated: 45, manual: 5 },
  { name: 'Maintenance', automated: 32, manual: 8 },
  { name: 'Restocking', automated: 38, manual: 2 },
  { name: 'Check-ins', automated: 56, manual: 4 },
];

export default function Dashboard() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back! Here's what's happening with your properties.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              <span className={`text-sm font-medium ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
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
          <h2 className="text-xl font-bold text-white mb-6">Revenue vs Expenses</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f1f2e', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#cf97fc" strokeWidth={2} />
              <Line type="monotone" dataKey="expenses" stroke="#f87171" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Automation Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={automationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f1f2e', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="automated" fill="#cf97fc" />
              <Bar dataKey="manual" fill="#6b7280" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent AI Actions</h2>
        <div className="space-y-3">
          {[
            { action: 'Cleaning scheduled', property: '123 Oak Street', time: '2 min ago', status: 'success' },
            { action: 'Supplies restocked', property: '456 Maple Ave', time: '15 min ago', status: 'success' },
            { action: 'Vendor assigned', property: '789 Pine Road', time: '1 hour ago', status: 'success' },
            { action: 'Maintenance alert', property: '321 Elm Street', time: '2 hours ago', status: 'warning' },
          ].map((activity, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 bg-dark-tertiary rounded-lg">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${
                  activity.status === 'success' ? 'bg-green-500' : 'bg-yellow-500'
                }`} />
                <div>
                  <p className="text-white font-medium">{activity.action}</p>
                  <p className="text-sm text-gray-400">{activity.property}</p>
                </div>
              </div>
              <span className="text-sm text-gray-400">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
