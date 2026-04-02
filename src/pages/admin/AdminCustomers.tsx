import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { UserProfile } from '../../types';
import { 
  Search, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Building2, 
  ExternalLink,
  MessageSquare,
  Calendar,
  ArrowRight,
  Filter,
  Users,
  MoreVertical
} from 'lucide-react';
import { formatDate, cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'users'), 
      where('role', '==', 'customer'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCustomers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as UserProfile[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredCustomers = customers.filter(customer => 
    customer.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.phone && customer.phone.includes(searchTerm))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading Customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-black text-gray-900 tracking-tight"
          >
            Customer <span className="text-orange-600">Database</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 font-medium"
          >
            Manage and monitor your customer relationships.
          </motion.p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <div className="relative flex-grow sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          <div className="bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-3">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Users className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total</div>
              <div className="text-lg font-black text-gray-900 leading-none">{filteredCustomers.length}</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredCustomers.map((customer, index) => (
            <motion.div 
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
              key={customer.uid} 
              className="group bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-orange-500/5 hover:border-orange-100 transition-all duration-500 relative overflow-hidden"
            >
              {/* Background Accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg shadow-orange-200 group-hover:scale-110 transition-transform duration-500">
                      {customer.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900 text-lg group-hover:text-orange-600 transition-colors">{customer.fullName}</h3>
                      <div className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                        <Calendar className="w-3 h-3 mr-1" />
                        Joined {formatDate(customer.createdAt)}
                      </div>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-gray-50 rounded-xl text-gray-400 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-5">
                  <div className="flex items-center group/item">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center mr-4 group-hover/item:bg-orange-50 transition-colors">
                      <Mail className="w-4 h-4 text-gray-400 group-hover/item:text-orange-500" />
                    </div>
                    <span className="text-sm font-medium text-gray-600 truncate">{customer.email}</span>
                  </div>
                  
                  <div className="flex items-center group/item">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center mr-4 group-hover/item:bg-orange-50 transition-colors">
                      <Phone className="w-4 h-4 text-gray-400 group-hover/item:text-orange-500" />
                    </div>
                    <span className="text-sm font-medium text-gray-600">{customer.phone || 'No phone provided'}</span>
                  </div>

                  <div className="flex items-start group/item">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center mr-4 group-hover/item:bg-orange-50 transition-colors shrink-0">
                      <MapPin className="w-4 h-4 text-gray-400 group-hover/item:text-orange-500" />
                    </div>
                    <span className="text-sm font-medium text-gray-600 line-clamp-2 leading-relaxed">
                      {customer.address || 'No address provided'}
                    </span>
                  </div>

                  {customer.companyName && (
                    <div className="flex items-center group/item">
                      <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center mr-4 group-hover/item:bg-orange-50 transition-colors">
                        <Building2 className="w-4 h-4 text-gray-400 group-hover/item:text-orange-500" />
                      </div>
                      <span className="text-sm font-medium text-gray-600">{customer.companyName}</span>
                    </div>
                  )}
                </div>

                <div className="mt-10 pt-6 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <a 
                      href={`mailto:${customer.email}`}
                      className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      title="Send Email"
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                    {customer.phone && (
                      <a 
                        href={`https://wa.me/673${customer.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                        title="WhatsApp"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  
                  <button className="flex items-center text-xs font-black text-orange-600 hover:text-orange-700 uppercase tracking-widest group/btn">
                    View Orders
                    <ArrowRight className="w-3 h-3 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredCustomers.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200"
        >
          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-gray-100 flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-gray-200" />
          </div>
          <h3 className="text-xl font-black text-gray-900 mb-2">No customers found</h3>
          <p className="text-gray-500 max-w-xs mx-auto">We couldn't find any customers matching your current search criteria.</p>
          <button 
            onClick={() => setSearchTerm('')}
            className="mt-6 text-orange-600 font-bold hover:underline"
          >
            Clear search
          </button>
        </motion.div>
      )}
    </div>
  );
}
