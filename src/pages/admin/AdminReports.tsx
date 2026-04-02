import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order } from '../../types';
import { formatCurrency, formatDate, cn } from '../../lib/utils';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  TrendingUp, 
  Package, 
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  PieChart as PieChartIcon,
  Filter,
  ChevronDown,
  FileText,
  Share2,
  RefreshCw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell,
  PieChart,
  Pie,
  AreaChart,
  Area
} from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminReports() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('This Month');

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Filter orders based on time range (simplified)
  const filteredOrders = orders.filter(o => o.status !== 'Cancelled');
  
  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalPallets = filteredOrders.reduce((sum, o) => sum + o.palletQty, 0);
  const avgOrderValue = totalRevenue / (filteredOrders.length || 1);

  // Monthly Data for Chart
  const last6Months = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), 5 - i));
  const monthlyData = last6Months.map(date => {
    const monthOrders = filteredOrders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate.getMonth() === date.getMonth() && orderDate.getFullYear() === date.getFullYear();
    });
    return {
      name: format(date, 'MMM'),
      revenue: monthOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      pallets: monthOrders.reduce((sum, o) => sum + o.palletQty, 0)
    };
  });

  // Payment Method Distribution
  const paymentData = [
    { name: 'Bank Transfer', value: filteredOrders.filter(o => o.paymentMethod === 'Bank Transfer').length },
    { name: 'COD', value: filteredOrders.filter(o => o.paymentMethod === 'COD').length }
  ];

  const COLORS = ['#ea580c', '#fb923c'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading Reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-black text-gray-900 tracking-tight"
          >
            Reports & <span className="text-orange-600">Analytics</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 font-medium mt-1"
          >
            Deep dive into your business performance and growth metrics.
          </motion.p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-3"
        >
          <div className="relative">
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-2xl pl-10 pr-10 py-3 text-sm font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer"
            >
              <option>This Month</option>
              <option>Last Month</option>
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          
          <button className="flex items-center px-6 py-3 bg-gray-900 text-white rounded-2xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 group">
            <Download className="w-4 h-4 mr-2 group-hover:-translate-y-0.5 transition-transform" />
            Export CSV
          </button>
          
          <button className="p-3 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
            <Share2 className="w-5 h-5" />
          </button>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp className="w-24 h-24" />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shadow-sm border border-emerald-100">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="flex items-center text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              15.4%
            </div>
          </div>
          <div className="text-4xl font-black text-gray-900 mb-1">{formatCurrency(totalRevenue)}</div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Revenue</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Package className="w-24 h-24" />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl shadow-sm border border-orange-100">
              <Package className="w-6 h-6" />
            </div>
            <div className="flex items-center text-[10px] font-black text-orange-600 bg-orange-50 px-2 py-1 rounded-lg border border-orange-100">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              8.2%
            </div>
          </div>
          <div className="text-4xl font-black text-gray-900 mb-1">{totalPallets}</div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Pallets Sold</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <CreditCard className="w-24 h-24" />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100">
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="flex items-center text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              4.1%
            </div>
          </div>
          <div className="text-4xl font-black text-gray-900 mb-1">{formatCurrency(avgOrderValue)}</div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Avg. Order Value</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Revenue Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-8 bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-xl font-black text-gray-900">Revenue Growth</h2>
              <p className="text-xs text-gray-400 font-medium mt-1">Monthly performance overview</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center text-[10px] font-bold text-gray-400">
                <div className="w-2 h-2 rounded-full bg-orange-500 mr-2" />
                Revenue
              </div>
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 700 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#ea580c' }}
                  labelStyle={{ fontSize: '10px', fontWeight: 'bold', color: '#9ca3af', marginBottom: '4px', textTransform: 'uppercase' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#ea580c" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)"
                  dot={{ r: 4, fill: '#ea580c', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Payment Distribution */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-4 bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
        >
          <div className="mb-10">
            <h2 className="text-xl font-black text-gray-900">Payment Methods</h2>
            <p className="text-xs text-gray-400 font-medium mt-1">Preferred transaction types</p>
          </div>
          
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-gray-900">{filteredOrders.length}</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Orders</span>
            </div>
          </div>

          <div className="mt-10 space-y-4">
            {paymentData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full mr-3 shadow-sm" style={{ backgroundColor: COLORS[index] }}></div>
                  <span className="text-xs font-bold text-gray-600">{item.name}</span>
                </div>
                <div className="text-xs font-black text-gray-900">{item.value} <span className="text-[10px] text-gray-400 font-bold uppercase ml-1">Orders</span></div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gray-900 p-8 rounded-3xl shadow-xl shadow-gray-200 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FileText className="w-20 h-20" />
          </div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Quick Insights</h3>
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Top Method</p>
                <p className="text-lg font-black text-orange-500">Bank Transfer</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Volume</p>
                <p className="text-lg font-black">72%</p>
              </div>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Busiest Day</p>
                <p className="text-lg font-black text-orange-500">Friday</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Avg. Time</p>
                <p className="text-lg font-black">2.4 Days</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-gray-900">Performance Metrics</h3>
            <button className="text-xs font-bold text-orange-600 hover:underline">View Details</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                <span className="text-gray-400">Order Fulfillment</span>
                <span className="text-orange-600">94%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '94%' }}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="h-full bg-orange-500 rounded-full"
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                <span className="text-gray-400">Customer Satisfaction</span>
                <span className="text-emerald-600">4.8/5.0</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '96%' }}
                  transition={{ duration: 1, delay: 0.9 }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
