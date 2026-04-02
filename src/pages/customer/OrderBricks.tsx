import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, addDoc, doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { PAYMENT_METHODS, BUNDLE_IMAGE_URL } from '../../constants';
import { formatCurrency, cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import { 
  Package, 
  Truck, 
  Calendar, 
  MapPin, 
  CreditCard, 
  Info, 
  CheckCircle2,
  AlertTriangle,
  Navigation,
  ShieldCheck,
  MessageCircle,
  Store,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DeliveryType } from '../../types';

export default function OrderBricks() {
  const { user, profile } = useAuth();
  const { companyInfo, pricingSettings, productSettings, bankSettings, loading: settingsLoading } = useSettings();
  const navigate = useNavigate();
  
  const [palletQty, setPalletQty] = useState(1);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('Delivery');
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0]);
  const [address, setAddress] = useState(profile?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Bank Transfer'>('Bank Transfer');
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(profile?.location || null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tiers = deliveryType === 'Delivery' ? pricingSettings.deliveryTiers : pricingSettings.pickupTiers;
  const selectedTier = tiers.find(t => t.pallets === palletQty) || tiers[0];
  const totalPieces = selectedTier.pieces;
  const totalAmount = selectedTier.price;

  useEffect(() => {
    if (tiers.length > 0 && !tiers.find(t => t.pallets === palletQty)) {
      setPalletQty(tiers[0].pallets);
    }
  }, [pricingSettings, palletQty, deliveryType]);

  useEffect(() => {
    if (profile?.address) setAddress(profile.address);
    if (profile?.location) setLocation(profile.location);
  }, [profile]);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (err) => {
          console.error(err);
          setError("Could not get your location. Please pin it manually or enter address.");
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    setError(null);

    try {
      // 1. Check stock (simplified)
      const stockRef = doc(db, 'inventory', 'stock');
      const stockSnap = await getDoc(stockRef);
      
      if (stockSnap.exists()) {
        const stockData = stockSnap.data();
        if (stockData.availablePallets < palletQty) {
          throw new Error(`Insufficient stock. Only ${stockData.availablePallets} pallets available.`);
        }
      }

      // 2. Create Order
      const orderData = {
        customerId: user.uid,
        customerName: profile?.fullName || user.displayName || 'Customer',
        customerPhone: profile?.phone || '',
        palletQty,
        pieces: totalPieces,
        totalAmount,
        deliveryType,
        deliveryAddress: deliveryType === 'Pickup' ? companyInfo.factoryLocation?.address || '' : address,
        deliveryLocation: deliveryType === 'Pickup' ? { lat: companyInfo.factoryLocation?.lat || 0, lng: companyInfo.factoryLocation?.lng || 0 } : location,
        deliveryDate,
        notes,
        status: 'Order Received',
        paymentMethod,
        paymentStatus: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      try {
        const docRef = await addDoc(collection(db, 'orders'), orderData);
        
        // 3. Update Inventory (Reserve stock)
        if (stockSnap.exists()) {
          try {
            await updateDoc(stockRef, {
              availablePallets: increment(-palletQty),
              reservedPallets: increment(palletQty)
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, 'inventory/stock');
          }
        }

        setSuccess(true);
        setTimeout(() => navigate(`/track/${docRef.id}`), 2000);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-md"
        >
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h2>
          <p className="text-gray-600 mb-8">Your order has been received and is being processed.</p>
          
          {paymentMethod === 'Bank Transfer' && (
            <div className="bg-orange-50 p-6 rounded-[2rem] border border-orange-100 mb-8">
              <p className="text-sm font-bold text-orange-900 mb-4">Confirm your payment now</p>
              <a 
                href={`https://wa.me/${bankSettings.paymentConfirmationWhatsapp}?text=Hi, I've just placed an order for ${palletQty} pallets of bricks. Here is my proof of transfer.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-3 w-full bg-green-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-900/20"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Confirm via WhatsApp</span>
              </a>
            </div>
          )}

          <p className="text-sm text-gray-500 italic">Redirecting to tracking page...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12">
        <nav className="flex mb-8 text-sm font-medium text-gray-400">
          <Link to="/" className="hover:text-orange-600">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">Shop</span>
        </nav>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Premium Construction Bricks</h1>
        <p className="text-gray-500 mt-2">Industrial grade quality, delivered direct to your site.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Product Image & Selection */}
        <div className="lg:col-span-7 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-square bg-gray-100 rounded-[2rem] overflow-hidden border border-gray-100 shadow-inner">
                <img 
                  src={productSettings.bundleImageUrl} 
                  alt="Product" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between py-2">
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest rounded-full">In Stock</span>
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-widest rounded-full">Free Delivery</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{palletQty} Pallet Bundle</h2>
                <div className="text-3xl font-black text-orange-600 mb-6">{formatCurrency(totalAmount)}</div>
                
                <div className="space-y-4 mb-8">
                  <div className="flex items-center text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                    <span>{totalPieces.toLocaleString()} High-Strength pieces</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                    <span>Standard Industrial Size</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                    <span>Weather Resistant Finish</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400">Delivery Method</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('Delivery')}
                    className={cn(
                      "flex items-center justify-center space-x-3 py-4 rounded-2xl border-2 font-bold transition-all text-sm",
                      deliveryType === 'Delivery' 
                        ? "border-orange-600 bg-orange-50 text-orange-600" 
                        : "border-gray-50 bg-gray-50 text-gray-500 hover:border-gray-200"
                    )}
                  >
                    <Truck className="w-5 h-5" />
                    <span>Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType('Pickup')}
                    className={cn(
                      "flex items-center justify-center space-x-3 py-4 rounded-2xl border-2 font-bold transition-all text-sm",
                      deliveryType === 'Pickup' 
                        ? "border-orange-600 bg-orange-50 text-orange-600" 
                        : "border-gray-50 bg-gray-50 text-gray-500 hover:border-gray-200"
                    )}
                  >
                    <Store className="w-5 h-5" />
                    <span>Self-Pickup</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400">Select Quantity (Pallets)</label>
                <div className="grid grid-cols-5 gap-2">
                  {tiers.map((tier) => (
                    <button
                      key={tier.pallets}
                      type="button"
                      onClick={() => setPalletQty(tier.pallets)}
                      className={cn(
                        "py-3 rounded-xl border-2 font-bold transition-all text-sm",
                        palletQty === tier.pallets 
                          ? "border-orange-600 bg-orange-600 text-white shadow-lg shadow-orange-200" 
                          : "border-gray-100 hover:border-gray-200 text-gray-600 bg-gray-50"
                      )}
                    >
                      {tier.pallets}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          {/* Checkout Info Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                {deliveryType === 'Delivery' ? (
                  <>
                    <Truck className="w-5 h-5 mr-2 text-orange-600" />
                    Delivery Details
                  </>
                ) : (
                  <>
                    <Store className="w-5 h-5 mr-2 text-orange-600" />
                    Pickup Details
                  </>
                )}
              </h3>
              <div className="space-y-4">
                {deliveryType === 'Delivery' ? (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Shipping Address</label>
                      <textarea
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="block w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm"
                        rows={3}
                        placeholder="Enter full delivery address in Brunei..."
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-grow bg-gray-50 px-5 py-4 rounded-2xl text-xs text-gray-500 flex items-center border border-transparent">
                        <MapPin className="w-4 h-4 mr-2 text-orange-600" />
                        {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'GPS Location Optional'}
                      </div>
                      <button
                        type="button"
                        onClick={handleGetLocation}
                        className="bg-gray-900 text-white px-6 rounded-2xl hover:bg-orange-600 transition-all"
                      >
                        <Navigation className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                        <MapPin className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-orange-800 uppercase tracking-widest mb-1">Pickup Address</p>
                        <p className="text-sm font-bold text-gray-900 leading-relaxed">
                          {companyInfo.factoryLocation?.address}
                        </p>
                      </div>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${companyInfo.factoryLocation?.lat},${companyInfo.factoryLocation?.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center space-x-2 w-full bg-white text-gray-900 py-3 rounded-xl font-bold text-xs border border-orange-200 hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>View on Google Maps</span>
                    </a>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                    {deliveryType === 'Delivery' ? 'Delivery Date' : 'Pickup Date'}
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="block w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-orange-600" />
                Payment Method
              </h3>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Bank Transfer')}
                  className={cn(
                    "w-full p-5 rounded-2xl border-2 transition-all flex items-center justify-between group",
                    paymentMethod === 'Bank Transfer' 
                      ? "border-orange-600 bg-orange-50" 
                      : "border-gray-50 bg-gray-50 hover:border-gray-200"
                  )}
                >
                  <div className="flex items-center">
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center",
                      paymentMethod === 'Bank Transfer' ? "border-orange-600" : "border-gray-300"
                    )}>
                      {paymentMethod === 'Bank Transfer' && <div className="w-2.5 h-2.5 bg-orange-600 rounded-full" />}
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900">Bank Transfer</div>
                      <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Instant Confirmation</div>
                    </div>
                  </div>
                  <CreditCard className="w-5 h-5 text-gray-300 group-hover:text-orange-600 transition-colors" />
                </button>

                <AnimatePresence>
                  {paymentMethod === 'Bank Transfer' && bankSettings.accounts.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-6 bg-orange-50 rounded-2xl border border-orange-100 space-y-4 overflow-hidden"
                    >
                      <p className="text-[10px] font-black text-orange-800 uppercase tracking-widest">Available Bank Accounts:</p>
                      {bankSettings.accounts.map((acc, i) => (
                        <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-orange-100">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-black text-gray-900 uppercase tracking-tight">{acc.bankName}</span>
                            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">Local Transfer</span>
                          </div>
                          <div className="text-sm font-bold text-gray-700">{acc.accountNumber}</div>
                          <div className="text-[10px] text-gray-400 font-medium uppercase tracking-widest mt-1">{acc.accountName}</div>
                        </div>
                      ))}
                      <div className="flex items-start gap-3 pt-2">
                        <Info className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <p className="text-[10px] text-orange-800 font-medium leading-relaxed">
                          Please transfer the total amount to one of the accounts above and send the receipt via WhatsApp for confirmation.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={cn(
                    "w-full p-5 rounded-2xl border-2 transition-all flex items-center justify-between group",
                    paymentMethod === 'COD' 
                      ? "border-orange-600 bg-orange-50" 
                      : "border-gray-50 bg-gray-50 hover:border-gray-200"
                  )}
                >
                  <div className="flex items-center">
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center",
                      paymentMethod === 'COD' ? "border-orange-600" : "border-gray-300"
                    )}>
                      {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 bg-orange-600 rounded-full" />}
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900">Cash on Delivery</div>
                      <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Pay at Site</div>
                    </div>
                  </div>
                  <Truck className="w-5 h-5 text-gray-300 group-hover:text-orange-600 transition-colors" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-gray-900 rounded-[2.5rem] p-10 text-white sticky top-24 shadow-2xl shadow-gray-200">
            <h2 className="text-2xl font-black mb-10 tracking-tight">Order Summary</h2>
            
            <div className="space-y-6 mb-10">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mr-4">
                    <Package className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Premium Bricks</div>
                    <div className="text-xs text-gray-400">{palletQty} Pallets</div>
                  </div>
                </div>
                <div className="font-bold">{formatCurrency(totalAmount)}</div>
              </div>
              
              <div className="h-px bg-white/10"></div>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="font-bold">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-green-400 font-bold uppercase tracking-widest text-[10px]">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Tax</span>
                  <span className="font-bold">{formatCurrency(0)}</span>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                <div>
                  <div className="text-xs text-gray-400 uppercase font-black tracking-widest mb-1">Total Amount</div>
                  <div className="text-4xl font-black text-orange-500 tracking-tighter">{formatCurrency(totalAmount)}</div>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-2xl flex items-start">
                <AlertTriangle className="w-4 h-4 mr-3 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-orange-700 transition-all shadow-xl shadow-orange-900/40 disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? 'Processing...' : 'Complete Purchase'}
            </button>
            
            <div className="mt-8 flex items-center justify-center space-x-6 text-gray-500">
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-5 h-5 mb-1" />
                <span className="text-[8px] uppercase font-black tracking-widest">Secure</span>
              </div>
              <div className="flex flex-col items-center">
                <Truck className="w-5 h-5 mb-1" />
                <span className="text-[8px] uppercase font-black tracking-widest">Insured</span>
              </div>
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-5 h-5 mb-1" />
                <span className="text-[8px] uppercase font-black tracking-widest">Verified</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
