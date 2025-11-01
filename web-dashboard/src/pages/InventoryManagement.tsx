import { Package, AlertTriangle, TrendingDown, ShoppingCart, Search, Filter } from 'lucide-react';
import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const inventoryStats = [
  { label: 'Total Items', value: '1,248', icon: Package, color: 'text-blue-500', change: '+45' },
  { label: 'Low Stock', value: '23', icon: AlertTriangle, color: 'text-yellow-500', change: '-5' },
  { label: 'Out of Stock', value: '7', icon: TrendingDown, color: 'text-red-500', change: '+2' },
  { label: 'Auto-Reordered', value: '156', icon: ShoppingCart, color: 'text-green-500', change: '+34' },
];

const consumptionData = [
  { category: 'Toiletries', thisWeek: 145, lastWeek: 132 },
  { category: 'Linens', thisWeek: 89, lastWeek: 95 },
  { category: 'Cleaning', thisWeek: 203, lastWeek: 187 },
  { category: 'Kitchen', thisWeek: 67, lastWeek: 71 },
  { category: 'Amenities', thisWeek: 124, lastWeek: 110 },
];

const inventoryItems = [
  {
    id: 1,
    name: 'Premium Shampoo',
    category: 'Toiletries',
    stock: 45,
    minStock: 50,
    unit: 'bottles',
    status: 'low',
    lastOrdered: '3 days ago',
    avgConsumption: '12/week',
    supplier: 'EcoSupply Co',
  },
  {
    id: 2,
    name: 'Bath Towels',
    category: 'Linens',
    stock: 128,
    minStock: 80,
    unit: 'pieces',
    status: 'good',
    lastOrdered: '1 week ago',
    avgConsumption: '25/week',
    supplier: 'LinenPro',
  },
  {
    id: 3,
    name: 'All-Purpose Cleaner',
    category: 'Cleaning',
    stock: 8,
    minStock: 20,
    unit: 'bottles',
    status: 'critical',
    lastOrdered: '2 weeks ago',
    avgConsumption: '8/week',
    supplier: 'CleanCo',
  },
  {
    id: 4,
    name: 'Coffee Pods',
    category: 'Kitchen',
    stock: 340,
    minStock: 200,
    unit: 'pods',
    status: 'good',
    lastOrdered: '4 days ago',
    avgConsumption: '85/week',
    supplier: 'Beverage Direct',
  },
  {
    id: 5,
    name: 'Hand Soap',
    category: 'Toiletries',
    stock: 0,
    minStock: 30,
    unit: 'bottles',
    status: 'out',
    lastOrdered: '2 days ago',
    avgConsumption: '10/week',
    supplier: 'EcoSupply Co',
  },
  {
    id: 6,
    name: 'Bed Sheets (Queen)',
    category: 'Linens',
    stock: 95,
    minStock: 60,
    unit: 'sets',
    status: 'good',
    lastOrdered: '5 days ago',
    avgConsumption: '18/week',
    supplier: 'LinenPro',
  },
  {
    id: 7,
    name: 'Dish Soap',
    category: 'Kitchen',
    stock: 15,
    minStock: 25,
    unit: 'bottles',
    status: 'low',
    lastOrdered: '1 week ago',
    avgConsumption: '6/week',
    supplier: 'CleanCo',
  },
  {
    id: 8,
    name: 'Welcome Pack',
    category: 'Amenities',
    stock: 72,
    minStock: 40,
    unit: 'packs',
    status: 'good',
    lastOrdered: '3 days ago',
    avgConsumption: '16/week',
    supplier: 'Guest Essentials',
  },
];

const categories = ['All', 'Toiletries', 'Linens', 'Cleaning', 'Kitchen', 'Amenities'];
const statusFilters = ['All', 'Good', 'Low', 'Critical', 'Out of Stock'];

export default function InventoryManagement() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = inventoryItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || 
      (selectedStatus === 'Good' && item.status === 'good') ||
      (selectedStatus === 'Low' && item.status === 'low') ||
      (selectedStatus === 'Critical' && item.status === 'critical') ||
      (selectedStatus === 'Out of Stock' && item.status === 'out');
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-500 bg-green-500';
      case 'low': return 'text-yellow-500 bg-yellow-500';
      case 'critical': return 'text-orange-500 bg-orange-500';
      case 'out': return 'text-red-500 bg-red-500';
      default: return 'text-gray-500 bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'good': return 'In Stock';
      case 'low': return 'Low Stock';
      case 'critical': return 'Critical';
      case 'out': return 'Out of Stock';
      default: return 'Unknown';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Inventory Management</h1>
        <p className="text-gray-400">Track and manage supplies across all your properties</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {inventoryStats.map((stat) => (
          <div key={stat.label} className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
              <span className={`text-sm font-medium ${
                stat.change.startsWith('+') && stat.label !== 'Out of Stock' ? 'text-green-500' : 
                stat.change.startsWith('-') ? 'text-green-500' : 'text-red-500'
              }`}>
                {stat.change}
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Consumption Chart */}
      <div className="bg-dark-secondary border border-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-6">Weekly Consumption Trends</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={consumptionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="category" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f1f2e', border: '1px solid #374151', borderRadius: '8px' }}
              labelStyle={{ color: '#fff' }}
            />
            <Bar dataKey="thisWeek" fill="#cf97fc" name="This Week" />
            <Bar dataKey="lastWeek" fill="#6b7280" name="Last Week" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-dark-secondary border border-gray-800 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-3 bg-dark-secondary border border-gray-800 rounded-xl text-gray-400 hover:border-purple-500 transition-all">
            <Filter className="w-5 h-5" />
            Advanced Filters
          </button>
        </div>
        
        <div className="flex gap-2 flex-wrap mb-3">
          <span className="text-sm text-gray-400 py-2">Category:</span>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-purple-500 text-white'
                  : 'bg-dark-secondary text-gray-400 hover:bg-dark-tertiary border border-gray-800'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        
        <div className="flex gap-2 flex-wrap">
          <span className="text-sm text-gray-400 py-2">Status:</span>
          {statusFilters.map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                selectedStatus === status
                  ? 'bg-purple-500 text-white'
                  : 'bg-dark-secondary text-gray-400 hover:bg-dark-tertiary border border-gray-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-dark-secondary border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-tertiary">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Item</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Consumption</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Supplier</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-dark-tertiary transition-all">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-white font-medium">{item.name}</p>
                      <p className="text-sm text-gray-400">Last ordered: {item.lastOrdered}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-300">{item.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-white font-medium">{item.stock} {item.unit}</p>
                      <p className="text-xs text-gray-400">Min: {item.minStock}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(item.status).split(' ')[1]} bg-opacity-100`} />
                      <span className={getStatusColor(item.status).split(' ')[0]}>{getStatusText(item.status)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-300">{item.avgConsumption}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-300">{item.supplier}</span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-all">
                      Reorder
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No items found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
