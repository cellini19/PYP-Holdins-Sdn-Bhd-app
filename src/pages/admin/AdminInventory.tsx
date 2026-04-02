import React, { useState, useEffect } from 'react';
import { doc, onSnapshot, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../firebase';
import { Inventory } from '../../types';
import { 
  Package, 
  Plus, 
  Minus, 
  AlertTriangle, 
  Save, 
  CheckCircle2, 
  History,
  ArrowUpRight,
  ArrowDownRight,
  Settings,
  X,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Clock
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminInventory() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<Inventory>({
    totalPallets: 0,
    reservedPallets: 0,
    availablePallets: 0,
    lowStockThreshold: 0
  });
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'inventory', 'stock'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Inventory;
        setInventory(data);
        setFormData(data);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'inventory/stock');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'inventory', 'stock'), {
        ...formData,
        availablePallets: formData.totalPallets - formData.reservedPallets
      });
      setEditMode(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'inventory/stock');
    } finally {
      setIsSaving(false);
    }
  };

  const adjustStock = async (amount: number) => {
    try {
      await updateDoc(doc(db, 'inventory', 'stock'), {
        totalPallets: increment(amount),
        availablePallets: increment(amount)
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'inventory/stock');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading Inventory...</p>
        </div>
      </div>
    );
  }

  const isLowStock = inventory && inventory.availablePallets <= inventory.lowStockThreshold;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-black text-gray-900 tracking-tight"
          >
            Inventory <span className="text-orange-600">Management</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 font-medium mt-1"
          >
            Real-time stock monitoring and warehouse control.
          </motion.p>
        </div>
        <motion.button 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setEditMode(!editMode)}
          className={cn(
            "flex items-center justify-center px-6 py-3 rounded-2xl font-bold transition-all shadow-sm border",
            editMode 
              ? "bg-white text-gray-600 border-gray-200 hover:bg-gray-50" 
              : "bg-orange-600 text-white border-orange-600 hover:bg-orange-700 shadow-orange-200 shadow-lg"
          )}
        >
          {editMode ? (
            <>
              <X className="w-5 h-5 mr-2" />
              Cancel Editing
            </>
          ) : (
            <>
              <Settings className="w-5 h-5 mr-2" />
              Edit Settings
            </>
          )}
        </motion.button>
      </div>

      {/* Stock Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Package className="w-24 h-24" />
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-blue-100">
            <Package className="w-6 h-6" />
          </div>
          <div className="text-4xl font-black text-gray-900 mb-1">{inventory?.totalPallets || 0}</div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Warehouse Stock</div>
          <div className="mt-4 flex items-center text-[10px] font-bold text-blue-600 bg-blue-50 w-fit px-2 py-1 rounded-lg">
            <TrendingUp className="w-3 h-3 mr-1" />
            Physical Count
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <History className="w-24 h-24" />
          </div>
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-orange-100">
            <History className="w-6 h-6" />
          </div>
          <div className="text-4xl font-black text-gray-900 mb-1">{inventory?.reservedPallets || 0}</div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reserved for Orders</div>
          <div className="mt-4 flex items-center text-[10px] font-bold text-orange-600 bg-orange-50 w-fit px-2 py-1 rounded-lg">
            <Clock className="w-3 h-3 mr-1" />
            Committed Stock
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={cn(
            "p-8 rounded-3xl shadow-sm border relative overflow-hidden group transition-all duration-500",
            isLowStock 
              ? "bg-rose-50 border-rose-100" 
              : "bg-emerald-50 border-emerald-100"
          )}
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <CheckCircle2 className="w-24 h-24" />
          </div>
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-sm border",
            isLowStock 
              ? "bg-white text-rose-600 border-rose-200" 
              : "bg-white text-emerald-600 border-emerald-200"
          )}>
            {isLowStock ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
          </div>
          <div className={cn(
            "text-4xl font-black mb-1",
            isLowStock ? "text-rose-700" : "text-emerald-700"
          )}>
            {inventory?.availablePallets || 0}
          </div>
          <div className={cn(
            "text-xs font-bold uppercase tracking-widest",
            isLowStock ? "text-rose-500" : "text-emerald-500"
          )}>
            Available for Sale
          </div>
          
          {isLowStock && (
            <div className="mt-4 flex items-center text-[10px] font-bold text-rose-600 bg-white/80 w-fit px-2 py-1 rounded-lg border border-rose-200 animate-pulse">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Low Stock Alert
            </div>
          )}
          {!isLowStock && (
            <div className="mt-4 flex items-center text-[10px] font-bold text-emerald-600 bg-white/80 w-fit px-2 py-1 rounded-lg border border-emerald-200">
              <TrendingUp className="w-3 h-3 mr-1" />
              Healthy Level
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {!editMode ? (
          <motion.div 
            key="quick-adjust"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <RefreshCw className="w-5 h-5 mr-2 text-orange-500" />
                Quick Stock Adjustment
              </h2>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Fast updates for daily operations
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.button 
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => adjustStock(10)}
                className="flex flex-col items-center justify-center p-6 bg-emerald-50 text-emerald-700 rounded-2xl font-bold hover:bg-emerald-100 transition-all border border-emerald-100 group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-sm">Add 10</span>
                <span className="text-[10px] opacity-60">Pallets</span>
              </motion.button>

              <motion.button 
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => adjustStock(50)}
                className="flex flex-col items-center justify-center p-6 bg-emerald-50 text-emerald-700 rounded-2xl font-bold hover:bg-emerald-100 transition-all border border-emerald-100 group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-sm">Add 50</span>
                <span className="text-[10px] opacity-60">Pallets</span>
              </motion.button>

              <motion.button 
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => adjustStock(-10)}
                className="flex flex-col items-center justify-center p-6 bg-rose-50 text-rose-700 rounded-2xl font-bold hover:bg-rose-100 transition-all border border-rose-100 group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <Minus className="w-5 h-5" />
                </div>
                <span className="text-sm">Remove 10</span>
                <span className="text-[10px] opacity-60">Pallets</span>
              </motion.button>

              <motion.button 
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => adjustStock(-50)}
                className="flex flex-col items-center justify-center p-6 bg-rose-50 text-rose-700 rounded-2xl font-bold hover:bg-rose-100 transition-all border border-rose-100 group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <Minus className="w-5 h-5" />
                </div>
                <span className="text-sm">Remove 50</span>
                <span className="text-[10px] opacity-60">Pallets</span>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="edit-settings"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-8 rounded-3xl shadow-xl border border-orange-100 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full -mr-32 -mt-32 opacity-50" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl font-black text-gray-900">Edit Inventory Settings</h2>
                <div className="px-3 py-1 bg-orange-100 text-orange-600 text-[10px] font-bold rounded-lg uppercase tracking-wider">Advanced Control</div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Total Warehouse Stock</label>
                  <div className="relative">
                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="number"
                      value={formData.totalPallets}
                      onChange={(e) => setFormData({ ...formData, totalPallets: parseInt(e.target.value) || 0 })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-4 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium px-1">The total physical count of pallets in stock.</p>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Reserved Pallets</label>
                  <div className="relative">
                    <History className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="number"
                      value={formData.reservedPallets}
                      onChange={(e) => setFormData({ ...formData, reservedPallets: parseInt(e.target.value) || 0 })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-4 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium px-1">Pallets committed to confirmed but undelivered orders.</p>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Low Stock Threshold</label>
                  <div className="relative">
                    <AlertTriangle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="number"
                      value={formData.lowStockThreshold}
                      onChange={(e) => setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) || 0 })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-4 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium px-1">Alert will be triggered when available stock falls below this value.</p>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Calculated Available</label>
                  <div className="w-full bg-orange-50 border border-orange-100 rounded-2xl px-6 py-4 text-2xl font-black text-orange-600 shadow-inner">
                    {formData.totalPallets - formData.reservedPallets}
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium px-1">Automatically calculated: Total - Reserved.</p>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-end space-x-4">
                <button 
                  onClick={() => setEditMode(false)}
                  className="px-8 py-4 text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-2xl transition-all"
                >
                  Discard Changes
                </button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSaving}
                  onClick={handleSave}
                  className="flex items-center px-10 py-4 bg-orange-600 text-white font-bold rounded-2xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  ) : (
                    <Save className="w-5 h-5 mr-2" />
                  )}
                  Save Inventory Settings
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {success && (
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="fixed bottom-8 right-8 bg-gray-900 text-white px-8 py-5 rounded-2xl shadow-2xl flex items-center z-50 border border-gray-800"
          >
            <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center mr-4 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-black text-sm">Success!</p>
              <p className="text-xs text-gray-400 font-medium">Inventory levels have been updated.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
