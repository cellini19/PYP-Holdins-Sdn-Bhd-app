import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Phone, MapPin, Calendar, Shield, ChevronRight } from 'lucide-react';
import { formatDate } from '../../lib/utils';

export default function DriverProfile() {
  const { profile } = useAuth();

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="bg-white rounded-[3rem] shadow-2xl shadow-gray-200 border border-gray-50 overflow-hidden relative">
        <div className="h-48 bg-gray-900 relative overflow-hidden">
          <div className="absolute inset-0 bg-orange-600/20 mix-blend-overlay"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
          
          <div className="absolute -bottom-16 left-12">
            <div className="w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl border-8 border-white flex items-center justify-center rotate-3 overflow-hidden">
              <div className="w-full h-full bg-orange-600 flex items-center justify-center text-white">
                <User className="w-16 h-16" />
              </div>
            </div>
          </div>
        </div>
        
        <div className="pt-24 pb-12 px-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase">{profile.fullName}</h2>
                <span className="px-4 py-1.5 bg-orange-50 text-orange-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-100">
                  {profile.role}
                </span>
              </div>
              <p className="text-gray-400 font-medium text-lg">Official delivery partner for PYPBRICK.</p>
            </div>
            
            <div className="flex gap-4">
              <button className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-200">
                Edit Profile
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 group hover:bg-white hover:border-orange-100 transition-all duration-500">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm text-orange-600">
                <Mail className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Email Address</p>
              <p className="text-gray-900 font-black text-sm break-all">{profile.email}</p>
            </div>

            <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 group hover:bg-white hover:border-orange-100 transition-all duration-500">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm text-orange-600">
                <Phone className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Phone Number</p>
              <p className="text-gray-900 font-black text-sm">{profile.phone || 'Not provided'}</p>
            </div>

            <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 group hover:bg-white hover:border-orange-100 transition-all duration-500">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm text-orange-600">
                <Calendar className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Member Since</p>
              <p className="text-gray-900 font-black text-sm">{formatDate(profile.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50">
          <h3 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-tight">Delivery Stats</h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="p-6 bg-orange-50 rounded-[2rem] border border-orange-100">
              <p className="text-3xl font-black text-orange-600 mb-1">124</p>
              <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Total Deliveries</p>
            </div>
            <div className="p-6 bg-blue-50 rounded-[2rem] border border-blue-100">
              <p className="text-3xl font-black text-blue-600 mb-1">4.9</p>
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Rating</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50">
          <h3 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-tight">Quick Actions</h3>
          <div className="space-y-4">
            <button className="w-full p-5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between group hover:bg-orange-600 hover:text-white transition-all duration-500">
              <span className="font-black text-[10px] uppercase tracking-widest">View Delivery History</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full p-5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between group hover:bg-orange-600 hover:text-white transition-all duration-500">
              <span className="font-black text-[10px] uppercase tracking-widest">Vehicle Information</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
