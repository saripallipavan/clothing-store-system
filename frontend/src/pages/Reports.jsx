import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { BarChart2, DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${API_URL}/reports/dashboard`);
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Error loading analytics:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const { totalCustomers, totalOrders, totalRevenue, monthlySales, bestSellers } = stats || {
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    monthlySales: [],
    bestSellers: []
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Reports & Analytics</h1>
        <p className="text-xs text-dark-400 mt-1">Review shop performance metrics, user growth, and bestseller statistics</p>
      </div>

      {/* Stat Summaries Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Total Revenue */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel relative overflow-hidden flex items-center space-x-4 shadow-xl">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="p-4 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <DollarSign size={24} />
          </div>
          <div>
            <span className="text-[10px] text-dark-500 block uppercase font-bold tracking-wider">Total Revenue</span>
            <span className="text-2xl font-black text-white">₹{totalRevenue.toLocaleString()}</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel relative overflow-hidden flex items-center space-x-4 shadow-xl">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <ShoppingBag size={24} />
          </div>
          <div>
            <span className="text-[10px] text-dark-500 block uppercase font-bold tracking-wider">Total Orders</span>
            <span className="text-2xl font-black text-white">{totalOrders}</span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel relative overflow-hidden flex items-center space-x-4 shadow-xl">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="p-4 rounded-2xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
            <Users size={24} />
          </div>
          <div>
            <span className="text-[10px] text-dark-500 block uppercase font-bold tracking-wider">Total Customers</span>
            <span className="text-2xl font-black text-white">{totalCustomers}</span>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Sales Revenue Area Chart */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel shadow-2xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-dark-800 pb-3">
            <TrendingUp className="text-purple-400" size={18} />
            <h3 className="font-extrabold text-white text-base">Monthly Revenue Trend</h3>
          </div>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff' }} />
                <Area type="monotone" dataKey="revenue" name="Revenue (INR)" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Selling Products Bar Chart */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel shadow-2xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-dark-800 pb-3">
            <BarChart2 className="text-indigo-400" size={18} />
            <h3 className="font-extrabold text-white text-base">Top 5 Best Selling Products</h3>
          </div>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bestSellers} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" stroke="#9ca3af" tickFormatter={(v) => v.split(' ')[0]} />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff' }} />
                <Legend />
                <Bar dataKey="unitsSold" name="Units Sold" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
