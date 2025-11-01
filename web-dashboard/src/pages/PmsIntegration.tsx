import { Link2, CheckCircle, Clock, AlertCircle, RefreshCw, Settings, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const integrationStats = [
  { label: 'Connected PMSs', value: '3', icon: Link2, color: 'text-green-500' },
  { label: 'Synced Today', value: '248', icon: CheckCircle, color: 'text-blue-500' },
  { label: 'Pending Sync', value: '12', icon: Clock, color: 'text-yellow-500' },
  { label: 'Sync Errors', value: '2', icon: AlertCircle, color: 'text-red-500' },
];

const syncData = [
  { time: '00:00', bookings: 12, properties: 8, guests: 15 },
  { time: '04:00', bookings: 8, properties: 5, guests: 10 },
  { time: '08:00', bookings: 24, properties: 12, guests: 28 },
  { time: '12:00', bookings: 32, properties: 15, guests: 38 },
  { time: '16:00', bookings: 28, properties: 14, guests: 32 },
  { time: '20:00', bookings: 18, properties: 10, guests: 22 },
];

const integrations = [
  {
    id: 1,
    name: 'Airbnb',
    logo: '🏠',
    status: 'connected',
    lastSync: '2 min ago',
    properties: 12,
    bookings: 145,
    syncFrequency: 'Every 15 min',
    dataPoints: ['Bookings', 'Calendar', 'Pricing', 'Reviews'],
  },
  {
    id: 2,
    name: 'Booking.com',
    logo: '🅱️',
    status: 'connected',
    lastSync: '5 min ago',
    properties: 8,
    bookings: 98,
    syncFrequency: 'Every 15 min',
    dataPoints: ['Bookings', 'Calendar', 'Pricing'],
  },
  {
    id: 3,
    name: 'VRBO',
    logo: '🏖️',
    status: 'connected',
    lastSync: '8 min ago',
    properties: 4,
    bookings: 56,
    syncFrequency: 'Every 30 min',
    dataPoints: ['Bookings', 'Calendar'],
  },
  {
    id: 4,
    name: 'Guesty',
    logo: '👥',
    status: 'error',
    lastSync: '2 hours ago',
    properties: 0,
    bookings: 0,
    syncFrequency: 'Every 15 min',
    dataPoints: ['Full Property Management'],
    error: 'Authentication expired',
  },
  {
    id: 5,
    name: 'Hostaway',
    logo: '🏡',
    status: 'available',
    lastSync: 'Never',
    properties: 0,
    bookings: 0,
    syncFrequency: 'Configurable',
    dataPoints: ['Full Property Management', 'Channel Manager'],
  },
  {
    id: 6,
    name: 'Hospitable',
    logo: '✨',
    status: 'available',
    lastSync: 'Never',
    properties: 0,
    bookings: 0,
    syncFrequency: 'Configurable',
    dataPoints: ['Messaging', 'Automation', 'Scheduling'],
  },
];

const recentSyncActivity = [
  { time: '2 min ago', type: 'Booking Created', source: 'Airbnb', property: '123 Oak Street', status: 'success' },
  { time: '5 min ago', type: 'Calendar Updated', source: 'Booking.com', property: '456 Maple Ave', status: 'success' },
  { time: '8 min ago', type: 'Price Changed', source: 'VRBO', property: '789 Pine Road', status: 'success' },
  { time: '15 min ago', type: 'Guest Check-in', source: 'Airbnb', property: '321 Elm Street', status: 'success' },
  { time: '2 hours ago', type: 'Sync Failed', source: 'Guesty', property: 'All Properties', status: 'error' },
];

export default function PmsIntegration() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return { bg: 'bg-green-500', text: 'text-green-500', label: 'Connected' };
      case 'error': return { bg: 'bg-red-500', text: 'text-red-500', label: 'Error' };
      case 'available': return { bg: 'bg-gray-500', text: 'text-gray-400', label: 'Available' };
      default: return { bg: 'bg-gray-500', text: 'text-gray-400', label: 'Unknown' };
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">PMS Integrations</h1>
        <p className="text-gray-400">Connect and manage your property management systems</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {integrationStats.map((stat) => (
          <div key={stat.label} className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
              <p className="text-gray-400 text-sm">{stat.label}</p>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Sync Activity Chart */}
      <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-6">Sync Activity (Last 24 Hours)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={syncData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="time" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f1f2e', border: '1px solid #374151', borderRadius: '8px' }}
              labelStyle={{ color: '#fff' }}
            />
            <Bar dataKey="bookings" fill="#cf97fc" name="Bookings" />
            <Bar dataKey="properties" fill="#60a5fa" name="Properties" />
            <Bar dataKey="guests" fill="#34d399" name="Guests" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Integrations Grid */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Connected Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {integrations.map((integration) => {
            const statusInfo = getStatusColor(integration.status);
            return (
              <div key={integration.id} className="bg-dark-secondary border border-gray-800 rounded-xl p-6 hover:border-purple-500 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{integration.logo}</div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{integration.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <div className={`w-2 h-2 rounded-full ${statusInfo.bg}`} />
                        <span className={`text-sm ${statusInfo.text}`}>{statusInfo.label}</span>
                      </div>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-white transition-all">
                    <Settings className="w-5 h-5" />
                  </button>
                </div>

                {integration.status === 'connected' && (
                  <>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Properties</p>
                        <p className="text-white font-bold text-xl">{integration.properties}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Bookings</p>
                        <p className="text-white font-bold text-xl">{integration.bookings}</p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-gray-400 text-xs mb-2">Syncing</p>
                      <div className="flex flex-wrap gap-1">
                        {integration.dataPoints.map((point) => (
                          <span key={point} className="text-xs px-2 py-1 bg-dark-tertiary text-gray-300 rounded-full">
                            {point}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                      <div>
                        <p className="text-xs text-gray-400">Last sync</p>
                        <p className="text-sm text-white">{integration.lastSync}</p>
                      </div>
                      <button className="p-2 bg-purple-500 hover:bg-purple-600 rounded-lg transition-all">
                        <RefreshCw className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </>
                )}

                {integration.status === 'error' && integration.error && (
                  <>
                    <div className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-30 rounded-lg p-3 mb-4">
                      <p className="text-red-400 text-sm">{integration.error}</p>
                    </div>
                    <button className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-all">
                      Reconnect
                    </button>
                  </>
                )}

                {integration.status === 'available' && (
                  <>
                    <div className="mb-4">
                      <p className="text-gray-400 text-xs mb-2">Available Features</p>
                      <div className="flex flex-wrap gap-1">
                        {integration.dataPoints.map((point) => (
                          <span key={point} className="text-xs px-2 py-1 bg-dark-tertiary text-gray-300 rounded-full">
                            {point}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button className="w-full py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2">
                      <Zap className="w-4 h-4" />
                      Connect Now
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Sync Activity</h2>
        <div className="space-y-3">
          {recentSyncActivity.map((activity, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 bg-dark-tertiary rounded-lg">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${
                  activity.status === 'success' ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium">{activity.type}</p>
                    <span className="text-xs px-2 py-1 rounded-full bg-purple-500 bg-opacity-20 text-purple-300">
                      {activity.source}
                    </span>
                  </div>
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
