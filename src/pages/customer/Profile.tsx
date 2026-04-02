import React, { useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { UserProfile } from '../../types';
import { User, Mail, Phone, MapPin, Building2, Briefcase, Save, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const { profile } = useAuth();
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    fullName: '',
    phone: '',
    address: '',
    companyName: '',
    projectName: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        address: profile.address || '',
        companyName: profile.companyName || '',
        projectName: profile.projectName || ''
      });
    }
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setLoading(true);
    setSuccess(false);
    setError(null);

    try {
      await updateDoc(doc(db, 'users', profile.uid), formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-12">
        <nav className="flex mb-4 text-sm font-medium text-gray-400">
          <Link to="/" className="hover:text-orange-600">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">Account Settings</span>
        </nav>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Personal Profile</h1>
        <p className="text-gray-500 mt-2">Manage your account details and delivery preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Avatar & Summary */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50 text-center">
            <div className="relative inline-block mb-8">
              <div className="w-32 h-32 bg-orange-600 text-white rounded-[2rem] flex items-center justify-center mx-auto text-4xl font-black shadow-2xl shadow-orange-200 rotate-3">
                {profile?.fullName?.charAt(0) || 'U'}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gray-900 text-white rounded-xl flex items-center justify-center border-4 border-white">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">{profile?.fullName}</h2>
            <p className="text-gray-400 text-sm font-medium mb-8">{profile?.email}</p>
            
            <div className="grid grid-cols-2 gap-4 pt-8 border-t border-gray-50">
              <div className="text-center p-4 bg-gray-50 rounded-2xl">
                <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Account</div>
                <div className="text-xs font-bold text-orange-600 capitalize">{profile?.role}</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-2xl">
                <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Status</div>
                <div className="text-xs font-bold text-green-600 capitalize">Active</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 text-white p-10 rounded-[2.5rem] shadow-2xl shadow-gray-200">
            <h3 className="text-xl font-black mb-6 tracking-tight">Quick Actions</h3>
            <div className="space-y-4">
              <Link to="/my-orders" className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors group">
                <div className="flex items-center">
                  <Briefcase className="w-5 h-5 text-orange-500 mr-4" />
                  <span className="text-sm font-bold">Order History</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
              </Link>
              <button className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors group">
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-orange-500 mr-4" />
                  <span className="text-sm font-bold">Saved Addresses</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Form */}
        <div className="lg:col-span-8">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50">
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-orange-600" />
                    </div>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      className="block w-full pl-14 pr-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm font-bold"
                      placeholder="Your full name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-orange-600" />
                    </div>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="block w-full pl-14 pr-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm font-bold"
                      placeholder="+673 XXX XXXX"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Default Delivery Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 pt-5 flex items-start pointer-events-none">
                    <MapPin className="h-5 w-5 text-orange-600" />
                  </div>
                  <textarea
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    className="block w-full pl-14 pr-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm font-bold"
                    placeholder="Enter your primary delivery address..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Company Name (Optional)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-orange-600" />
                    </div>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      className="block w-full pl-14 pr-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm font-bold"
                      placeholder="Your company name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Project Name (Optional)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                      <Briefcase className="h-5 w-5 text-orange-600" />
                    </div>
                    <input
                      type="text"
                      name="projectName"
                      value={formData.projectName}
                      onChange={handleChange}
                      className="block w-full pl-14 pr-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all text-sm font-bold"
                      placeholder="Current project"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-5 bg-red-50 rounded-2xl border border-red-100 text-red-700 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-4 flex-shrink-0" />
                  <p className="text-sm font-bold">{error}</p>
                </div>
              )}

              {success && (
                <div className="p-5 bg-green-50 rounded-2xl border border-green-100 text-green-700 flex items-center">
                  <CheckCircle2 className="w-5 h-5 mr-4 flex-shrink-0" />
                  <p className="text-sm font-bold">Profile updated successfully!</p>
                </div>
              )}

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-auto flex items-center justify-center px-12 py-5 bg-orange-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-200 disabled:opacity-50 active:scale-[0.98]"
                >
                  <Save className="w-5 h-5 mr-3" />
                  {loading ? 'Saving...' : 'Update Settings'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
