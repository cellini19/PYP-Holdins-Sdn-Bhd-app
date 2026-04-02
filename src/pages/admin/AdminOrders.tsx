import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order, OrderStatus, PaymentStatus } from '../../types';
import { formatCurrency, formatDate, cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  CreditCard,
  FileText,
  MapPin,
  Phone,
  Calendar,
  AlertCircle,
  Package,
  ChevronRight,
  Clock,
  User,
  ArrowRight,
  ExternalLink,
  Download,
  Store
} from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_OPTIONS: OrderStatus[] = [
  "Order Received",
  "Order Confirmed",
  "Preparing Order",
  "Ready for Delivery",
  "On Delivery",
  "Delivered",
  "Completed",
  "Delayed",
  "Cancelled"
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  "Order Received": "bg-blue-50 text-blue-600 border-blue-100",
  "Order Confirmed": "bg-indigo-50 text-indigo-600 border-indigo-100",
  "Preparing Order": "bg-amber-50 text-amber-600 border-amber-100",
  "Ready for Delivery": "bg-cyan-50 text-cyan-600 border-cyan-100",
  "On Delivery": "bg-purple-50 text-purple-600 border-purple-100",
  "Delivered": "bg-emerald-50 text-emerald-600 border-emerald-100",
  "Completed": "bg-green-50 text-green-600 border-green-100",
  "Delayed": "bg-rose-50 text-rose-600 border-rose-100",
  "Cancelled": "bg-gray-50 text-gray-600 border-gray-100"
};

const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  "Pending": "bg-amber-50 text-amber-600 border-amber-100",
  "Paid": "bg-emerald-50 text-emerald-600 border-emerald-100",
  "Verification": "bg-blue-50 text-blue-600 border-blue-100",
  "Cancelled": "bg-rose-50 text-rose-600 border-rose-100",
  "Partially Paid": "bg-indigo-50 text-indigo-600 border-indigo-100"
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    type: 'status' | 'payment';
    newStatus: string;
    orderId: string;
  }>({
    show: false,
    type: 'status',
    newStatus: '',
    orderId: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'orders');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setIsUpdating(true);
    try {
      const orderRef = doc(db, 'orders', orderId);
      const orderSnap = await getDoc(orderRef);
      const oldStatus = orderSnap.data()?.status;

      await updateDoc(orderRef, { 
        status: newStatus,
        updatedAt: new Date().toISOString()
      });

      // Stock logic: If cancelled, return stock
      if (newStatus === 'Cancelled' && oldStatus !== 'Cancelled') {
        const stockRef = doc(db, 'inventory', 'stock');
        const qty = orderSnap.data()?.palletQty || 0;
        await updateDoc(stockRef, {
          availablePallets: increment(qty),
          reservedPallets: increment(-qty)
        });
      }
      
      // If completed, move from reserved to sold
      if (newStatus === 'Completed' && oldStatus !== 'Completed') {
        const stockRef = doc(db, 'inventory', 'stock');
        const qty = orderSnap.data()?.palletQty || 0;
        await updateDoc(stockRef, {
          reservedPallets: increment(-qty)
        });
      }

      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
      setConfirmModal(prev => ({ ...prev, show: false }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdatePayment = async (orderId: string, newStatus: PaymentStatus) => {
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, 'orders', orderId), { 
        paymentStatus: newStatus,
        updatedAt: new Date().toISOString()
      });
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, paymentStatus: newStatus } : null);
      }
      setConfirmModal(prev => ({ ...prev, show: false }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const triggerStatusUpdate = (orderId: string, newStatus: OrderStatus) => {
    if (newStatus === selectedOrder?.status) return;
    setConfirmModal({
      show: true,
      type: 'status',
      newStatus,
      orderId
    });
  };

  const triggerPaymentUpdate = (orderId: string, newStatus: PaymentStatus) => {
    if (newStatus === selectedOrder?.paymentStatus) return;
    setConfirmModal({
      show: true,
      type: 'payment',
      newStatus,
      orderId
    });
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading Orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters & Search */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer or order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
          />
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-sm font-medium text-gray-500">
            <Filter className="w-4 h-4 mr-2" />
            Status:
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm font-medium bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Orders List */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300",
            selectedOrder ? "lg:col-span-7" : "lg:col-span-12"
          )}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Order Info</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Payment</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <AnimatePresence mode="popLayout">
                  {filteredOrders.map((order) => (
                    <motion.tr 
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      key={order.id} 
                      className={cn(
                        "group hover:bg-gray-50/80 transition-all cursor-pointer relative",
                        selectedOrder?.id === order.id ? "bg-orange-50/50" : ""
                      )}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className={cn(
                            "p-2 rounded-lg",
                            selectedOrder?.id === order.id ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-500 group-hover:bg-white transition-colors"
                          )}>
                            <Package className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-gray-900">#{(order.id || '').slice(-6).toUpperCase()}</div>
                            <div className="text-[10px] text-gray-400 font-medium flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {format(new Date(order.createdAt), 'MMM d, h:mm a')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500 border border-white shadow-sm">
                            {order.customerName.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{order.customerName}</div>
                            <div className="text-[10px] text-gray-500 font-medium">{order.palletQty} Pallets</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                          STATUS_COLORS[order.status] || "bg-gray-50 text-gray-600 border-gray-100"
                        )}>
                          <span className="w-1 h-1 rounded-full bg-current mr-1.5 animate-pulse" />
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                          PAYMENT_COLORS[order.paymentStatus] || "bg-gray-50 text-gray-600 border-gray-100"
                        )}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-sm font-bold text-gray-900">{formatCurrency(order.totalAmount)}</div>
                        <div className="text-[10px] text-gray-400 font-medium">Incl. Tax</div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredOrders.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-bold">No orders found</h3>
              <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
            </div>
          )}
        </motion.div>

        {/* Order Details Panel */}
        <AnimatePresence>
          {selectedOrder && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:col-span-5"
            >
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-24">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-[10px] font-bold rounded-md uppercase tracking-wider">Order Details</span>
                        <span className="text-sm font-bold text-gray-900">#{(selectedOrder.id || '').toUpperCase()}</span>
                      </div>
                      <p className="text-xs text-gray-500">Placed on {format(new Date(selectedOrder.createdAt), 'MMMM d, yyyy at h:mm a')}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedOrder(null)} 
                      className="p-2 hover:bg-white rounded-xl text-gray-400 hover:text-gray-600 transition-all shadow-sm border border-transparent hover:border-gray-100"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Current Status</p>
                      <div className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold border",
                        STATUS_COLORS[selectedOrder.status]
                      )}>
                        {selectedOrder.status}
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Payment</p>
                      <div className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold border",
                        PAYMENT_COLORS[selectedOrder.paymentStatus]
                      )}>
                        {selectedOrder.paymentStatus}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-8 max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
                  {/* Management Actions */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest flex items-center">
                      <MoreVertical className="w-3 h-3 mr-2 text-orange-500" />
                      Management Actions
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Update Order Status</label>
                        <select
                          disabled={isUpdating}
                          value={selectedOrder.status}
                          onChange={(e) => triggerStatusUpdate(selectedOrder.id, e.target.value as OrderStatus)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map(status => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Update Payment Status</label>
                        <div className="flex flex-wrap gap-2">
                          {["Pending", "Paid", "Verification", "Cancelled"].map(status => (
                            <button
                              key={status}
                              disabled={isUpdating}
                              onClick={() => triggerPaymentUpdate(selectedOrder.id, status as PaymentStatus)}
                              className={cn(
                                "px-4 py-2 rounded-xl text-xs font-bold transition-all border disabled:opacity-50",
                                selectedOrder.paymentStatus === status 
                                  ? "bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-200" 
                                  : "bg-white text-gray-600 border-gray-200 hover:border-orange-200 hover:bg-orange-50/30"
                              )}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {selectedOrder.paymentReceiptUrl && (
                      <a 
                        href={selectedOrder.paymentReceiptUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-2xl text-sm font-bold hover:from-blue-100 hover:to-indigo-100 transition-all border border-blue-100 group shadow-sm"
                      >
                        <div className="flex items-center">
                          <div className="p-2 bg-white rounded-lg mr-3 shadow-sm group-hover:scale-110 transition-transform">
                            <FileText className="w-4 h-4 text-blue-600" />
                          </div>
                          View Payment Receipt
                        </div>
                        <ExternalLink className="w-4 h-4 opacity-50" />
                      </a>
                    )}
                  </div>

                  {/* Customer & Delivery Info */}
                  <div className="space-y-4 pt-6 border-t border-gray-100">
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest flex items-center">
                      <User className="w-3 h-3 mr-2 text-orange-500" />
                      Customer & Delivery
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-start group">
                        <div className="p-2 bg-gray-50 rounded-xl mr-3 group-hover:bg-orange-50 transition-colors">
                          <Phone className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
                        </div>
                        <div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase">Contact</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedOrder.customerName}</div>
                          <div className="text-xs text-gray-500">{selectedOrder.customerPhone}</div>
                        </div>
                      </div>

                      <div className="flex items-start group">
                        <div className="p-2 bg-gray-50 rounded-xl mr-3 group-hover:bg-orange-50 transition-colors">
                          {selectedOrder.deliveryType === 'Pickup' ? (
                            <Store className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
                          ) : (
                            <MapPin className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
                          )}
                        </div>
                        <div className="flex-grow">
                          <div className="text-[10px] text-gray-400 font-bold uppercase">
                            {selectedOrder.deliveryType === 'Pickup' ? 'Pickup Location' : 'Delivery Address'}
                          </div>
                          <div className="text-sm font-semibold text-gray-900 leading-relaxed">{selectedOrder.deliveryAddress}</div>
                          {selectedOrder.deliveryLocation && (
                            <a 
                              href={`https://www.google.com/maps?q=${selectedOrder.deliveryLocation.lat},${selectedOrder.deliveryLocation.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-[10px] font-bold text-orange-600 hover:text-orange-700 mt-2 bg-orange-50 px-2 py-1 rounded-md transition-colors"
                            >
                              <MapPin className="w-3 h-3 mr-1" />
                              View on Google Maps
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start group">
                        <div className="p-2 bg-gray-50 rounded-xl mr-3 group-hover:bg-orange-50 transition-colors">
                          <Calendar className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
                        </div>
                        <div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase">Preferred Date</div>
                          <div className="text-sm font-semibold text-gray-900">{formatDate(selectedOrder.deliveryDate)}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Proof of Delivery */}
                  {selectedOrder.proofOfDelivery && (
                    <div className="space-y-4 pt-6 border-t border-gray-100">
                      <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-2 text-emerald-500" />
                        Proof of Delivery
                      </h3>
                      
                      <div className="grid grid-cols-2 gap-4">
                        {selectedOrder.proofOfDelivery.photoUrl && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">Delivery Photo</p>
                            <a 
                              href={selectedOrder.proofOfDelivery.photoUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="block aspect-video rounded-xl overflow-hidden border border-gray-100 hover:ring-2 hover:ring-orange-500/20 transition-all shadow-sm"
                            >
                              <img 
                                src={selectedOrder.proofOfDelivery.photoUrl} 
                                alt="Delivery Proof" 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </a>
                          </div>
                        )}
                        {selectedOrder.proofOfDelivery.signatureUrl && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">Customer Signature</p>
                            <div className="aspect-video rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center p-2 shadow-sm">
                              <img 
                                src={selectedOrder.proofOfDelivery.signatureUrl} 
                                alt="Customer Signature" 
                                className="max-w-full max-h-full object-contain mix-blend-multiply"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-gray-400 uppercase">Delivered By</span>
                          <span className="text-xs font-bold text-gray-900 flex items-center">
                            <div className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center text-[8px] text-orange-600 mr-2 border border-white shadow-sm">
                              {selectedOrder.proofOfDelivery.driverName.charAt(0)}
                            </div>
                            {selectedOrder.proofOfDelivery.driverName}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-gray-400 uppercase">Delivered At</span>
                          <span className="text-xs font-semibold text-gray-700">{formatDate(selectedOrder.proofOfDelivery.timestamp)}</span>
                        </div>
                        {selectedOrder.proofOfDelivery.notes && (
                          <div className="pt-3 border-t border-gray-200">
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Driver Notes</p>
                            <p className="text-xs text-gray-600 italic leading-relaxed bg-white p-2 rounded-lg border border-gray-100">
                              "{selectedOrder.proofOfDelivery.notes}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Order Summary */}
                  <div className="bg-gray-900 p-6 rounded-2xl text-white space-y-4 shadow-xl shadow-gray-200">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center">
                      <Package className="w-3 h-3 mr-2 text-orange-500" />
                      Order Summary
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Items</span>
                        <span className="font-bold">{selectedOrder.palletQty} Pallets <span className="text-gray-500 font-medium">({selectedOrder.pieces} pcs)</span></span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Delivery</span>
                        <span className="font-bold text-emerald-400 uppercase tracking-wider">
                          {selectedOrder.deliveryType === 'Pickup' ? 'Self-Pickup' : 'Free'}
                        </span>
                      </div>
                      <div className="pt-4 border-t border-gray-800 flex justify-between items-end">
                        <div>
                          <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Total Amount</p>
                          <span className="text-2xl font-black text-orange-500">{formatCurrency(selectedOrder.totalAmount)}</span>
                        </div>
                        <div className="text-[10px] text-gray-500 font-medium text-right">
                          All taxes included
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!selectedOrder && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hidden lg:flex lg:col-span-12 items-center justify-center p-12 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200"
          >
            <div className="text-center max-w-xs">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-gray-200" />
              </div>
              <h3 className="text-gray-900 font-bold mb-1">Select an order</h3>
              <p className="text-gray-500 text-sm">Choose an order from the list to view full details and manage its status.</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl border border-gray-100"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <AlertCircle className="w-8 h-8 text-orange-600" />
              </div>
              
              <h3 className="text-2xl font-black text-gray-900 text-center mb-2 tracking-tight">Confirm Update</h3>
              <p className="text-gray-500 text-center mb-8 leading-relaxed">
                Are you sure you want to update the {confirmModal.type} to <span className="font-bold text-gray-900">"{confirmModal.newStatus}"</span>?
                {confirmModal.newStatus === 'Cancelled' && (
                  <span className="block mt-2 text-rose-600 font-bold">This will return the reserved stock to inventory.</span>
                )}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setConfirmModal(prev => ({ ...prev, show: false }))}
                  className="px-6 py-4 rounded-2xl font-bold text-gray-500 hover:bg-gray-50 transition-all border border-gray-100"
                >
                  Cancel
                </button>
                <button
                  disabled={isUpdating}
                  onClick={() => {
                    if (confirmModal.type === 'status') {
                      handleUpdateStatus(confirmModal.orderId, confirmModal.newStatus as OrderStatus);
                    } else {
                      handleUpdatePayment(confirmModal.orderId, confirmModal.newStatus as PaymentStatus);
                    }
                  }}
                  className="px-6 py-4 rounded-2xl font-black text-white bg-orange-600 hover:bg-orange-700 transition-all shadow-lg shadow-orange-900/20 disabled:opacity-50"
                >
                  {isUpdating ? 'Updating...' : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
