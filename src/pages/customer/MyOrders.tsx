import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { Order } from '../../types';
import { formatCurrency, formatDate, cn } from '../../lib/utils';
import { 
  ShoppingBag, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  Truck, 
  AlertCircle,
  Package,
  Store
} from 'lucide-react';
import { motion } from 'motion/react';

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'),
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ordersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-green-600 bg-green-50';
      case 'Cancelled': return 'text-red-600 bg-red-50';
      case 'On Delivery': return 'text-blue-600 bg-blue-50';
      default: return 'text-orange-600 bg-orange-50';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mb-4"></div>
        <p className="text-gray-500">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <nav className="flex mb-4 text-sm font-medium text-gray-400">
            <Link to="/" className="hover:text-orange-600">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">My Orders</span>
          </nav>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Order History</h1>
          <p className="text-gray-500 mt-2">Track and manage your recent purchases.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm flex items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-3">Total Orders</span>
            <span className="text-lg font-black text-gray-900">{orders.length}</span>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 p-20 text-center shadow-xl shadow-gray-100">
          <div className="w-24 h-24 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3">
            <ShoppingBag className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-4">Your bag is empty</h2>
          <p className="text-gray-500 mb-10 max-w-xs mx-auto">Looks like you haven't started building yet. Explore our premium bricks collection.</p>
          <Link 
            to="/order" 
            className="inline-block bg-gray-900 text-white px-10 py-4 rounded-full font-bold hover:bg-orange-600 transition-all shadow-lg hover:shadow-orange-200"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {orders.map((order, index) => (
            <motion.div 
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-white rounded-[2rem] border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-gray-100 transition-all duration-500"
            >
              <div className="p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex items-center space-x-6">
                    <div className="w-20 h-20 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-100">
                      <img 
                        src={`https://picsum.photos/seed/brick-${order.palletQty}/200/200`} 
                        alt="Product" 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div>
                      <div className="flex items-center space-x-3 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Order #{(order.id || '').slice(-6).toUpperCase()}</span>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                          getStatusColor(order.status)
                        )}>
                          {order.status}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{order.palletQty} Pallet Bundle</h3>
                      <p className="text-sm text-gray-500">{order.pieces.toLocaleString()} Industrial Bricks • {formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4 lg:gap-12">
                    <div className="text-left lg:text-right">
                      <div className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Total Amount</div>
                      <div className="text-2xl font-black text-gray-900">{formatCurrency(order.totalAmount)}</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Link 
                        to={`/track/${order.id}`} 
                        className="bg-gray-900 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg hover:shadow-orange-100"
                      >
                        Track Order
                      </Link>
                      <button className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-8 py-4 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {order.deliveryType === 'Pickup' ? (
                    <>
                      <Store className="w-3 h-3 mr-2 text-orange-600" />
                      Self-Pickup at Factory
                    </>
                  ) : (
                    <>
                      <Truck className="w-3 h-3 mr-2 text-orange-600" />
                      Free Shipping Included
                    </>
                  )}
                </div>
                <div className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <Clock className="w-3 h-3 mr-2" />
                  {order.deliveryType === 'Pickup' ? 'Est. Pickup:' : 'Est. Delivery:'} {formatDate(order.deliveryDate)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
