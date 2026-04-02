import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit, onSnapshot, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order, UserProfile, Inventory } from '../../types';
import { formatCurrency, cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import { 
  ShoppingBag, 
  Users, 
  Package, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Truck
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
  Cell
} from 'recharts';
import { startOfDay, endOfDay, subDays, format, isSameDay } from 'date-fns';

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time listeners
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'orders');
    });

    const unsubUsers = onSnapshot(query(collection(db, 'users'), where('role', '==', 'customer')), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as UserProfile[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
    });

    const unsubInventory = onSnapshot(doc(db, 'inventory', 'stock'), (snapshot) => {
      if (snapshot.exists()) {
        setInventory(snapshot.data() as Inventory);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'inventory/stock');
    });

    setLoading(false);
    return () => {
      unsubOrders();
      unsubUsers();
      unsubInventory();
    };
  }, []);

  // Stats Calculations
  const today = new Date();
  const todayOrders = orders.filter(o => isSameDay(new Date(o.createdAt), today));
  const totalMonthlySales = orders
    .filter(o => new Date(o.createdAt).getMonth() === today.getMonth())
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalPalletsSold = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.palletQty, 0);
  const pendingPayments = orders.filter(o => o.paymentStatus === 'Pending' || o.paymentStatus === 'Verification').length;
  const inDelivery = orders.filter(o => o.status === 'On Delivery').length;

  // Chart Data: Last 7 Days Sales
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i));
  const chartData = last7Days.map(date => {
    const dayOrders = orders.filter(o => isSameDay(new Date(o.createdAt), date));
    return {
      name: format(date, 'EEE'),
      sales: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      orders: dayOrders.length
    };
  });

  const stats = [
    { name: "Today's Orders", value: todayOrders.length, icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-50" },
    { name: "Monthly Sales", value: formatCurrency(totalMonthlySales), icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
    { name: "Total Customers", value: users.length, icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
    { name: "Pallets Sold", value: totalPalletsSold, icon: Package, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  if (loading) return <div>Loading Dashboard...</div>;

  return (
    <div className="space-y-12">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase">System <span className="text-orange-600">Overview</span></h2>
          <p className="text-gray-400 font-medium mt-1">Real-time performance and operational metrics.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-6 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-black uppercase tracking-widest text-gray-500">Live Updates Active</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, index) => (
          <div key={stat.name} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50 hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-8">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-6", stat.bg)}>
                  <stat.icon className={cn("w-7 h-7", stat.color)} />
                </div>
                <div className="flex items-center text-green-500 text-[10px] font-black uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full">
                  <ArrowUpRight className="w-3 h-3 mr-1" />
                  12%
                </div>
              </div>
              <div className="text-3xl font-black text-gray-900 tracking-tight mb-1">{stat.value}</div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.name}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Sales <span className="text-orange-600">Performance</span></h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Weekly revenue analysis</p>
            </div>
            <select className="bg-gray-50 border-none rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest text-gray-500 focus:ring-2 focus:ring-orange-500 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="8 8" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }}
                  dy={20}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc', radius: 12 }}
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '20px' }}
                  itemStyle={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '10px' }}
                />
                <Bar dataKey="sales" radius={[12, 12, 12, 12]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#ea580c' : '#f1f5f9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts & Inventory */}
        <div className="space-y-10">
          <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50">
            <h2 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-tight">Action <span className="text-orange-600">Required</span></h2>
            <div className="space-y-4">
              <div className="flex items-center p-6 bg-orange-50 rounded-[2rem] border border-orange-100 group hover:bg-orange-600 transition-all duration-500">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mr-5 group-hover:rotate-6 transition-transform">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <div className="text-sm font-black text-gray-900 group-hover:text-white transition-colors">{pendingPayments} Pending Payments</div>
                  <div className="text-[10px] font-black text-orange-400 uppercase tracking-widest group-hover:text-orange-200 transition-colors">Awaiting verification</div>
                </div>
              </div>
              <div className="flex items-center p-6 bg-blue-50 rounded-[2rem] border border-blue-100 group hover:bg-blue-600 transition-all duration-500">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mr-5 group-hover:rotate-6 transition-transform">
                  <Truck className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-black text-gray-900 group-hover:text-white transition-colors">{inDelivery} Orders in Delivery</div>
                  <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest group-hover:text-blue-200 transition-colors">Currently on the road</div>
                </div>
              </div>
              {inventory && inventory.availablePallets <= inventory.lowStockThreshold && (
                <div className="flex items-center p-6 bg-red-50 rounded-[2rem] border border-red-100 group hover:bg-red-600 transition-all duration-500">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mr-5 group-hover:rotate-6 transition-transform">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-gray-900 group-hover:text-white transition-colors">Low Stock Alert!</div>
                    <div className="text-[10px] font-black text-red-400 uppercase tracking-widest group-hover:text-red-200 transition-colors">Only {inventory.availablePallets} pallets left</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50">
            <h2 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-tight">Inventory <span className="text-orange-600">Status</span></h2>
            <div className="space-y-8">
              <div>
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-4">
                  <span className="text-gray-400">Available Pallets</span>
                  <span className="text-gray-900">{inventory?.availablePallets || 0} / {inventory?.totalPallets || 0}</span>
                </div>
                <div className="w-full h-4 bg-gray-50 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-orange-600 transition-all duration-1000 ease-out shadow-lg shadow-orange-200" 
                    style={{ width: `${((inventory?.availablePallets || 0) / (inventory?.totalPallets || 1)) * 100}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Reserved</div>
                  <div className="text-2xl font-black text-gray-900 tracking-tight">{inventory?.reservedPallets || 0}</div>
                </div>
                <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Threshold</div>
                  <div className="text-2xl font-black text-gray-900 tracking-tight">{inventory?.lowStockThreshold || 0}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50 overflow-hidden">
        <div className="p-10 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Recent <span className="text-orange-600">Orders</span></h2>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Latest customer transactions</p>
          </div>
          <button className="px-6 py-3 bg-white text-gray-900 border border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all shadow-sm">View All Orders</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                <th className="px-10 py-6">Order ID</th>
                <th className="px-10 py-6">Customer</th>
                <th className="px-10 py-6 text-center">Quantity</th>
                <th className="px-10 py-6">Amount</th>
                <th className="px-10 py-6">Status</th>
                <th className="px-10 py-6">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(orders || []).slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-10 py-8 text-sm font-black text-gray-900 tracking-tight">#{(order.id || '').slice(-6).toUpperCase()}</td>
                  <td className="px-10 py-8">
                    <div className="text-sm font-black text-gray-900 tracking-tight">{order.customerName}</div>
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verified Customer</div>
                  </td>
                  <td className="px-10 py-8 text-center">
                    <span className="px-4 py-2 bg-gray-100 rounded-xl text-[10px] font-black text-gray-600 uppercase tracking-widest">{order.palletQty} Pallets</span>
                  </td>
                  <td className="px-10 py-8 text-sm font-black text-orange-600 tracking-tight">{formatCurrency(order.totalAmount)}</td>
                  <td className="px-10 py-8">
                    <span className={cn(
                      "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest",
                      order.status === 'Completed' ? "text-green-600 bg-green-50 border border-green-100" : "text-orange-600 bg-orange-50 border border-orange-100"
                    )}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-10 py-8 text-xs font-bold text-gray-400">{format(new Date(order.createdAt), 'MMM d, h:mm a')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
