import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebase';
import { Order, OrderStatus } from '../../types';
import { formatCurrency, formatDate, cn } from '../../lib/utils';
import { 
  CheckCircle2, 
  Clock, 
  Truck, 
  Package, 
  MapPin, 
  Calendar, 
  CreditCard, 
  Upload, 
  ArrowLeft,
  AlertCircle,
  FileText,
  MessageCircle,
  Store,
  ExternalLink
} from 'lucide-react';
import { motion } from 'motion/react';
import { useSettings } from '../../context/SettingsContext';

const TRACKING_STEPS: OrderStatus[] = [
  'Order Received',
  'Order Confirmed',
  'Preparing Order',
  'Ready for Delivery',
  'On Delivery',
  'Delivered',
  'Completed'
];

export default function TrackOrder() {
  const { orderId } = useParams<{ orderId: string }>();
  const { bankSettings } = useSettings();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (snapshot) => {
      if (snapshot.exists()) {
        setOrder({ id: snapshot.id, ...snapshot.data() } as Order);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [orderId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !orderId) return;

    setUploading(true);
    setError(null);

    try {
      const storageRef = ref(storage, `receipts/${orderId}_${Date.now()}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      await updateDoc(doc(db, 'orders', orderId), {
        paymentReceiptUrl: downloadURL,
        paymentStatus: 'Verification',
        updatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      console.error(err);
      setError('Failed to upload receipt. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mb-4"></div>
        <p className="text-gray-500">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Order not found</h2>
        <p className="text-gray-600 mb-8">We couldn't find the order you're looking for.</p>
        <Link to="/my-orders" className="text-orange-600 font-bold hover:underline">Back to My Orders</Link>
      </div>
    );
  }

  const currentStepIndex = TRACKING_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'Cancelled';
  const isDelayed = order.status === 'Delayed';

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <nav className="flex mb-4 text-sm font-medium text-gray-400">
            <Link to="/" className="hover:text-orange-600">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/my-orders" className="hover:text-orange-600">My Orders</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Track Order</span>
          </nav>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Order Tracking</h1>
          <p className="text-gray-500 mt-2">Real-time updates for your premium brick delivery.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm flex items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-4">Order ID</span>
            <span className="text-lg font-black text-gray-900">#{(order.id || '').slice(-8).toUpperCase()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Tracking Timeline */}
        <div className="lg:col-span-8 space-y-12">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Delivery Progress</h2>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Live Updates</span>
              </div>
            </div>
            
            {isCancelled ? (
              <div className="p-8 bg-red-50 rounded-3xl border border-red-100 text-red-700 flex items-start">
                <AlertCircle className="w-8 h-8 mr-4 flex-shrink-0" />
                <div>
                  <p className="text-xl font-black mb-2">Order Cancelled</p>
                  <p className="text-sm opacity-80">This order has been cancelled. If you believe this is an error, please contact our support team immediately.</p>
                </div>
              </div>
            ) : (
              <div className="relative">
                {/* Desktop Horizontal Timeline (Optional, but let's stick to vertical for reliability) */}
                <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-50 rounded-full"></div>
                
                <div className="space-y-12 relative">
                  {TRACKING_STEPS.map((step, index) => {
                    const isCompleted = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    
                    let stepLabel: string = step;
                    if (order.deliveryType === 'Pickup') {
                      if (step === 'Ready for Delivery') stepLabel = 'Ready for Pickup';
                      if (step === 'On Delivery') stepLabel = 'Awaiting Pickup';
                      if (step === 'Delivered') stepLabel = 'Picked Up';
                    }
                    
                    return (
                      <div key={step} className="flex items-start group">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center z-10 flex-shrink-0 transition-all duration-500",
                          isCompleted 
                            ? "bg-orange-600 text-white shadow-lg shadow-orange-200 scale-110" 
                            : "bg-white border-2 border-gray-100 text-gray-300"
                        )}>
                          {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <div className="w-2 h-2 bg-gray-200 rounded-full" />}
                        </div>
                        <div className="ml-8 pt-1">
                          <h3 className={cn(
                            "font-black text-lg tracking-tight transition-colors duration-500",
                            isCurrent ? "text-orange-600" : isCompleted ? "text-gray-900" : "text-gray-400"
                          )}>
                            {stepLabel}
                          </h3>
                          {isCurrent && (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="mt-2 p-4 bg-orange-50 rounded-2xl border border-orange-100 inline-block"
                            >
                              <p className="text-xs font-bold text-orange-700">
                                {isDelayed ? "Your order is experiencing a slight delay." : 
                                 order.deliveryType === 'Pickup' && step === 'Ready for Delivery' ? "Your order is ready! You can pick it up at our factory." :
                                 "Current Stage: We are processing your order."}
                              </p>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50">
              <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
                {order.deliveryType === 'Pickup' ? <Store className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-4 tracking-tight">
                {order.deliveryType === 'Pickup' ? 'Pickup Location' : 'Shipping To'}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium mb-4">{order.deliveryAddress}</p>
              {order.deliveryType === 'Pickup' && order.deliveryLocation && (
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${order.deliveryLocation.lat},${order.deliveryLocation.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 w-full bg-gray-50 text-gray-900 py-3 rounded-xl font-bold text-xs border border-gray-100 hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View on Google Maps</span>
                </a>
              )}
            </div>
            <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50">
              <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-4 tracking-tight">
                {order.deliveryType === 'Pickup' ? 'Pickup Date' : 'Delivery Date'}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">{formatDate(order.deliveryDate)}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Payment & Summary */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-gray-900 text-white p-10 rounded-[2.5rem] shadow-2xl shadow-gray-200">
            <h2 className="text-2xl font-black mb-10 tracking-tight">Payment Detail</h2>
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <div className="text-xs font-black uppercase tracking-widest text-gray-400">Status</div>
                <div className={cn(
                  "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                  order.paymentStatus === 'Paid' ? "text-green-400 bg-green-400/10" : "text-orange-400 bg-orange-400/10"
                )}>
                  {order.paymentStatus}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="text-xs font-black uppercase tracking-widest text-gray-400">Method</div>
                <div className="text-sm font-bold">{order.paymentMethod}</div>
              </div>
              
              <div className="pt-8 border-t border-white/10">
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Total Paid</div>
                    <div className="text-3xl font-black text-orange-500 tracking-tighter">{formatCurrency(order.totalAmount)}</div>
                  </div>
                </div>
                
                {order.paymentMethod === 'Bank Transfer' && (
                  <div className="mt-8 space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Payment Receipt</h3>
                    {order.paymentReceiptUrl ? (
                      <div className="flex items-center p-4 bg-white/5 rounded-2xl border border-white/10 group hover:bg-white/10 transition-colors">
                        <FileText className="w-6 h-6 text-orange-500 mr-4" />
                        <div className="flex-grow">
                          <div className="text-xs font-bold">Receipt Uploaded</div>
                          <div className="text-[10px] text-gray-500">Verification in progress</div>
                        </div>
                        <a 
                          href={order.paymentReceiptUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] font-black uppercase tracking-widest text-orange-500 hover:text-orange-400"
                        >
                          View
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="space-y-3">
                          {bankSettings.accounts.map((acc, i) => (
                            <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10">
                              <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">{acc.bankName}</div>
                              <div className="text-sm font-bold text-orange-500">{acc.accountNumber}</div>
                              <div className="text-[10px] text-gray-400">{acc.accountName}</div>
                            </div>
                          ))}
                        </div>

                        {order.paymentStatus === 'Pending' && (
                          <a 
                            href={`https://wa.me/${bankSettings.paymentConfirmationWhatsapp}?text=Hi, I've just placed an order with ID: ${(order.id || '').slice(-8).toUpperCase()}. Here is my proof of transfer.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center space-x-3 w-full bg-green-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-900/20"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Confirm via WhatsApp</span>
                          </a>
                        )}
                        
                        <label className="block group">
                          <div className={cn(
                            "w-full flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-[2rem] cursor-pointer transition-all",
                            uploading 
                              ? "bg-white/5 border-white/10" 
                              : "border-orange-500/30 hover:border-orange-500 bg-orange-500/5 hover:bg-orange-500/10"
                          )}>
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all",
                              uploading ? "bg-white/10" : "bg-orange-500 text-white shadow-lg shadow-orange-900/40"
                            )}>
                              <Upload className={cn("w-6 h-6", uploading && "animate-bounce")} />
                            </div>
                            <span className="text-xs font-black uppercase tracking-widest">
                              {uploading ? 'Uploading...' : 'Upload Receipt'}
                            </span>
                            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                          </div>
                        </label>
                        {error && <p className="text-[10px] text-red-400 font-bold text-center">{error}</p>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-orange-600 text-white p-10 rounded-[2.5rem] shadow-xl shadow-orange-200">
            <h2 className="text-xl font-black mb-4 tracking-tight">Need Support?</h2>
            <p className="text-sm opacity-80 mb-8 leading-relaxed">Our logistics team is ready to assist you with any questions regarding your delivery.</p>
            <div className="space-y-3">
              <a 
                href="https://wa.me/6738712375" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center w-full bg-white text-orange-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all shadow-lg"
              >
                WhatsApp Support
              </a>
              <a 
                href="tel:3230871"
                className="flex items-center justify-center w-full bg-orange-700 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-800 transition-all"
              >
                Call Office
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
