import { Store, Star, MapPin, Clock, Shield, TrendingUp, Search } from 'lucide-react';
import { useState } from 'react';

const categories = ['All', 'Cleaning', 'Maintenance', 'Supplies', 'Handyman', 'Landscaping'];

const vendors = [
  {
    id: 1,
    name: 'SparkleClean Pro',
    category: 'Cleaning',
    rating: 4.9,
    reviews: 284,
    responseTime: '15 min',
    price: '$$',
    verified: true,
    completedJobs: 1247,
    location: 'Downtown',
    availability: 'Available Now',
    specialties: ['Deep Cleaning', 'Turnover Service', 'Emergency Clean'],
  },
  {
    id: 2,
    name: 'QuickFix Handyman',
    category: 'Maintenance',
    rating: 4.8,
    reviews: 192,
    responseTime: '25 min',
    price: '$$$',
    verified: true,
    completedJobs: 856,
    location: 'Midtown',
    availability: 'Available Today',
    specialties: ['Plumbing', 'Electrical', 'HVAC'],
  },
  {
    id: 3,
    name: 'Supply Masters',
    category: 'Supplies',
    rating: 4.7,
    reviews: 421,
    responseTime: '10 min',
    price: '$$',
    verified: true,
    completedJobs: 2341,
    location: 'Various',
    availability: 'Same Day Delivery',
    specialties: ['Toiletries', 'Linens', 'Kitchen Items'],
  },
  {
    id: 4,
    name: 'GreenThumb Landscaping',
    category: 'Landscaping',
    rating: 4.9,
    reviews: 156,
    responseTime: '1 hour',
    price: '$$',
    verified: true,
    completedJobs: 623,
    location: 'Westside',
    availability: 'Book Ahead',
    specialties: ['Lawn Care', 'Garden Maintenance', 'Tree Trimming'],
  },
  {
    id: 5,
    name: 'Elite Maintenance Co',
    category: 'Maintenance',
    rating: 4.8,
    reviews: 318,
    responseTime: '20 min',
    price: '$$$',
    verified: true,
    completedJobs: 1089,
    location: 'Eastside',
    availability: 'Available Now',
    specialties: ['Emergency Repairs', 'Preventive Maintenance', 'Inspections'],
  },
  {
    id: 6,
    name: 'Reliable Cleaners',
    category: 'Cleaning',
    rating: 4.6,
    reviews: 203,
    responseTime: '30 min',
    price: '$',
    verified: false,
    completedJobs: 542,
    location: 'Northside',
    availability: 'Available Today',
    specialties: ['Standard Cleaning', 'Move-out Clean'],
  },
];

const marketplaceStats = [
  { label: 'Active Vendors', value: '247', icon: Store, color: 'text-blue-500' },
  { label: 'Avg Rating', value: '4.8', icon: Star, color: 'text-yellow-500' },
  { label: 'Jobs This Month', value: '1,582', icon: TrendingUp, color: 'text-green-500' },
  { label: 'Avg Response', value: '18 min', icon: Clock, color: 'text-purple-500' },
];

export default function VendorMarketplace() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVendors = vendors.filter(vendor => {
    const matchesCategory = selectedCategory === 'All' || vendor.category === selectedCategory;
    const matchesSearch = vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         vendor.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Vendor Marketplace</h1>
        <p className="text-gray-400">Connect with trusted service providers for your properties</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {marketplaceStats.map((stat) => (
          <div key={stat.label} className="bg-dark-secondary border border-gray-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
              <p className="text-gray-400 text-sm">{stat.label}</p>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search vendors or services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-dark-secondary border border-gray-800 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-purple-500 text-white'
                  : 'bg-dark-secondary text-gray-400 hover:bg-dark-tertiary border border-gray-800'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Vendors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVendors.map((vendor) => (
          <div key={vendor.id} className="bg-dark-secondary border border-gray-800 rounded-xl p-6 hover:border-purple-500 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-white">{vendor.name}</h3>
                  {vendor.verified && (
                    <Shield className="w-4 h-4 text-blue-500" title="Verified Vendor" />
                  )}
                </div>
                <p className="text-sm text-gray-400">{vendor.category}</p>
              </div>
              <span className="text-sm px-2 py-1 rounded-full bg-purple-500 bg-opacity-20 text-purple-300">
                {vendor.price}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-white font-medium">{vendor.rating}</span>
                <span className="text-gray-400 text-sm">({vendor.reviews})</span>
              </div>
              <div className="flex items-center gap-1 text-gray-400 text-sm">
                <Clock className="w-4 h-4" />
                {vendor.responseTime}
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
              <MapPin className="w-4 h-4" />
              {vendor.location}
              <span className="mx-2">•</span>
              <span className="text-green-500">{vendor.availability}</span>
            </div>

            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">Specialties</p>
              <div className="flex flex-wrap gap-1">
                {vendor.specialties.map((specialty) => (
                  <span key={specialty} className="text-xs px-2 py-1 bg-dark-tertiary text-gray-300 rounded-full">
                    {specialty}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-800">
              <p className="text-sm text-gray-400">{vendor.completedJobs} jobs completed</p>
              <button className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-all">
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredVendors.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No vendors found matching your criteria</p>
        </div>
      )}
    </div>
  );
}
