import React, { useState, useEffect, useRef } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL, uploadBytes } from 'firebase/storage';
import { db, storage } from '../../firebase';
import { Order, OrderStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { 
  Truck, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  Camera, 
  PenTool, 
  ChevronRight,
  Clock,
  Package,
  AlertCircle,
  X
} from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';

export default function DriverDashboard() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showProofModal, setShowProofModal] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'orders'), 
      where('status', 'in', ['Ready for Delivery', 'On Delivery'])
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'orders');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      setSignature(canvasRef.current.toDataURL());
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';

    if (!isDrawing) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const clearSignature = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        setSignature(null);
      }
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitProof = async () => {
    if (!selectedOrder || !profile) return;
    if (!photo || !signature) return;
    
    setIsSubmitting(true);

    try {
      // 1. Upload Photo
      const photoRef = ref(storage, `proofs/${selectedOrder.id}/photo_${Date.now()}`);
      await uploadBytes(photoRef, photo);
      const photoUrl = await getDownloadURL(photoRef);

      // 2. Upload Signature
      const signatureRef = ref(storage, `proofs/${selectedOrder.id}/signature_${Date.now()}`);
      await uploadString(signatureRef, signature, 'data_url');
      const signatureUrl = await getDownloadURL(signatureRef);

      // 3. Update Firestore
      const orderRef = doc(db, 'orders', selectedOrder.id);
      await updateDoc(orderRef, {
        status: 'Delivered',
        proofOfDelivery: {
          photoUrl,
          signatureUrl,
          timestamp: new Date().toISOString(),
          driverId: profile.uid,
          driverName: profile.fullName,
          notes: notes
        },
        updatedAt: new Date().toISOString()
      });
      
      setShowProofModal(false);
      setSelectedOrder(null);
      setPhoto(null);
      setPhotoPreview(null);
      setSignature(null);
      setNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${selectedOrder.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase">Active <span className="text-orange-600">Deliveries</span></h2>
          <p className="text-gray-400 font-medium mt-1">Manage and track your assigned brick deliveries.</p>
        </div>
        <div className="bg-orange-600 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-orange-200">
          {orders.length} Active Orders
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-20 rounded-[3rem] border border-dashed border-gray-200 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
            <Truck className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 mb-2">No deliveries assigned</h3>
          <p className="text-gray-400 font-medium max-w-xs mx-auto">New orders will appear here when they are ready for delivery.</p>
        </div>
      ) : (
        <div className="grid gap-8">
          {orders.map((order) => (
            <div 
              key={order.id}
              className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50 overflow-hidden hover:shadow-2xl transition-all duration-500 group"
            >
              <div className="p-8 md:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-10">
                  <div className="flex items-center space-x-5">
                    <div className={cn(
                      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-lg transition-transform group-hover:rotate-3",
                      order.status === 'On Delivery' ? "bg-blue-600 text-white shadow-blue-200" : "bg-orange-600 text-white shadow-orange-200"
                    )}>
                      <Truck className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Order #{(order.id || '').slice(-6).toUpperCase()}</h4>
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          order.status === 'On Delivery' ? "bg-blue-50 text-blue-600" : "bg-orange-50 text-orange-600"
                        )}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{order.customerName}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="px-5 py-3 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-bold text-gray-500">{formatDate(order.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group-hover:bg-white group-hover:border-orange-100 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <MapPin className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Delivery Address</span>
                    </div>
                    <p className="text-sm font-bold text-gray-700 leading-relaxed">{order.deliveryAddress}</p>
                  </div>

                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group-hover:bg-white group-hover:border-orange-100 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Package className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Order Details</span>
                    </div>
                    <p className="text-sm font-bold text-gray-700">{order.palletQty} Pallets</p>
                    <p className="text-xs font-medium text-gray-400 mt-1">{order.pieces} Bricks Total</p>
                  </div>

                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group-hover:bg-white group-hover:border-orange-100 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Phone className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Customer Contact</span>
                    </div>
                    <p className="text-sm font-bold text-gray-700">{order.customerPhone}</p>
                    <a href={`tel:${order.customerPhone}`} className="text-[10px] font-black text-orange-600 uppercase tracking-widest mt-2 inline-block hover:text-orange-700">Call Now</a>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  {order.status === 'Ready for Delivery' && (
                    <button
                      onClick={() => handleStatusUpdate(order.id, 'On Delivery')}
                      className="flex-1 bg-gray-900 text-white px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3 group/btn"
                    >
                      <Truck className="w-5 h-5 text-orange-500 group-hover/btn:translate-x-1 transition-transform" />
                      <span>Start Delivery</span>
                    </button>
                  )}
                  {order.status === 'On Delivery' && (
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowProofModal(true);
                      }}
                      className="flex-1 bg-green-600 text-white px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-green-700 transition-all shadow-xl shadow-green-200 flex items-center justify-center gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Mark as Delivered</span>
                    </button>
                  )}
                  <button
                    onClick={() => {/* Open Map */}}
                    className="flex-1 bg-white text-gray-900 border-2 border-gray-100 px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
                  >
                    <MapPin className="w-5 h-5 text-orange-600" />
                    <span>View Map</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Proof of Delivery Modal */}
      {showProofModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto transition-all duration-500">
          <div className="bg-white rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-10 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Proof of <span className="text-orange-600">Delivery</span></h3>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Order #{(selectedOrder.id || '').slice(-6).toUpperCase()}</p>
              </div>
              <button 
                onClick={() => setShowProofModal(false)} 
                className="w-12 h-12 bg-white text-gray-400 hover:text-gray-900 rounded-2xl flex items-center justify-center shadow-sm transition-colors border border-gray-100"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-10 space-y-10">
              {/* Photo Upload */}
              <div className="space-y-4">
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Delivery Photo</label>
                {photoPreview ? (
                  <div className="relative rounded-[2rem] overflow-hidden aspect-video bg-gray-100 shadow-inner group">
                    <img src={photoPreview} alt="Delivery" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => {
                        setPhoto(null);
                        setPhotoPreview(null);
                      }}
                      className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white p-2 rounded-xl hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-56 border-4 border-dashed border-gray-100 rounded-[2.5rem] cursor-pointer hover:bg-orange-50/30 hover:border-orange-200 transition-all group">
                    <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-orange-600 group-hover:text-white transition-all duration-500">
                      <Camera className="w-8 h-8" />
                    </div>
                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest group-hover:text-orange-600">Capture Delivery</span>
                    <p className="text-[10px] font-bold text-gray-300 mt-2">Take a photo of the delivered goods</p>
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                )}
              </div>

              {/* Signature */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Customer Signature</label>
                  <button onClick={clearSignature} className="text-[10px] font-black text-orange-600 uppercase tracking-widest hover:text-orange-700">Clear Canvas</button>
                </div>
                <div className="border-4 border-gray-50 rounded-[2rem] bg-gray-50/50 overflow-hidden shadow-inner relative group">
                  <canvas
                    ref={canvasRef}
                    width={500}
                    height={200}
                    className="w-full h-[200px] cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseOut={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />
                  {!signature && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                      <div className="flex flex-col items-center">
                        <PenTool className="w-10 h-10 mb-2" />
                        <span className="text-xs font-black uppercase tracking-widest">Sign Here</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-4">
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Delivery Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-8 py-5 bg-gray-50 border-none rounded-[2rem] focus:ring-2 focus:ring-orange-500 min-h-[120px] text-sm font-bold resize-none"
                  placeholder="Any additional info about the delivery..."
                />
              </div>

              <button
                onClick={submitProof}
                disabled={isSubmitting || (!photo && !signature)}
                className="w-full bg-orange-600 text-white py-6 rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-orange-700 transition-all shadow-2xl shadow-orange-200 disabled:opacity-50 flex items-center justify-center gap-4 active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-4 border-white/20 border-t-white"></div>
                ) : (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    <span>Confirm & Complete Delivery</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
