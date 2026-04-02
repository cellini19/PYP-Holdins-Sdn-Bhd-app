import React, { useState, useEffect } from 'react';
import { COMPANY_INFO, PRICING_TABLE, PICKUP_PRICING_TABLE } from '../../constants';
import { db } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { LandingPageContent, CompanyInfo, PricingSettings, PricingTier, SecuritySettings, ProductSettings, BankSettings, BankAccount } from '../../types';
import { 
  Settings, 
  Building2, 
  Phone, 
  User, 
  MapPin, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  DollarSign,
  Lock,
  Bell,
  Layout,
  Plus,
  Trash2,
  Image as ImageIcon,
  ChevronRight,
  Clock,
  Package,
  CreditCard
} from 'lucide-react';
import { cn, formatCurrency, handleFirestoreError, OperationType } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('Company');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [landingContent, setLandingContent] = useState<LandingPageContent | null>(null);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [pricingSettings, setPricingSettings] = useState<PricingSettings | null>(null);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  const [productSettings, setProductSettings] = useState<ProductSettings | null>(null);
  const [bankSettings, setBankSettings] = useState<BankSettings | null>(null);

  const tabs = [
    { name: 'Company', icon: Building2, description: 'Business details & contact info' },
    { name: 'Landing Page', icon: Layout, description: 'Hero, features & CTA content' },
    { name: 'Product', icon: Package, description: 'Global product & bundle settings' },
    { name: 'Pricing', icon: DollarSign, description: 'Manage pallet pricing tiers' },
    { name: 'Bank Accounts', icon: CreditCard, description: 'Brunei local bank details' },
    { name: 'Security', icon: Lock, description: 'Access control & session settings' },
    { name: 'Notifications', icon: Bell, description: 'System alerts & emails' },
  ];

  useEffect(() => {
    const fetchLandingContent = async () => {
      try {
        const docRef = doc(db, 'settings', 'landingPage');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setLandingContent(docSnap.data() as LandingPageContent);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/landingPage');
      }
    };

    const fetchCompanyInfo = async () => {
      try {
        const docRef = doc(db, 'settings', 'company');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setCompanyInfo(docSnap.data() as CompanyInfo);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/company');
      }
    };

    const fetchPricingSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'pricing');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setPricingSettings({
            deliveryTiers: data.deliveryTiers || data.tiers || PRICING_TABLE,
            pickupTiers: data.pickupTiers || PICKUP_PRICING_TABLE
          });
        } else {
          setPricingSettings({
            deliveryTiers: PRICING_TABLE,
            pickupTiers: PICKUP_PRICING_TABLE
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/pricing');
      }
    };

    const fetchSecuritySettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'security');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSecuritySettings(docSnap.data() as SecuritySettings);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/security');
      }
    };

    const fetchProductSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'product');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProductSettings(docSnap.data() as ProductSettings);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/product');
      }
    };

    const fetchBankSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'bank');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setBankSettings(docSnap.data() as BankSettings);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/bank');
      }
    };

    fetchLandingContent();
    fetchCompanyInfo();
    fetchPricingSettings();
    fetchSecuritySettings();
    fetchProductSettings();
    fetchBankSettings();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (activeTab === 'Landing Page' && landingContent) {
        await setDoc(doc(db, 'settings', 'landingPage'), landingContent);
      } else if (activeTab === 'Company' && companyInfo) {
        await setDoc(doc(db, 'settings', 'company'), companyInfo);
      } else if (activeTab === 'Pricing' && pricingSettings) {
        await setDoc(doc(db, 'settings', 'pricing'), pricingSettings);
      } else if (activeTab === 'Security' && securitySettings) {
        await setDoc(doc(db, 'settings', 'security'), securitySettings);
      } else if (activeTab === 'Product' && productSettings) {
        await setDoc(doc(db, 'settings', 'product'), productSettings);
      } else if (activeTab === 'Bank Accounts' && bankSettings) {
        await setDoc(doc(db, 'settings', 'bank'), bankSettings);
      }
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `settings/${activeTab.toLowerCase().replace(' ', '')}`);
    } finally {
      setLoading(false);
    }
  };

  const updateHero = (field: keyof LandingPageContent['hero'], value: string) => {
    if (!landingContent) return;
    setLandingContent({
      ...landingContent,
      hero: { ...landingContent.hero, [field]: value }
    });
  };

  const updateCTA = (field: keyof LandingPageContent['cta'], value: string) => {
    if (!landingContent) return;
    setLandingContent({
      ...landingContent,
      cta: { ...landingContent.cta, [field]: value }
    });
  };

  const updateFeature = (index: number, field: keyof LandingPageContent['features'][0], value: string) => {
    if (!landingContent) return;
    const newFeatures = [...landingContent.features];
    newFeatures[index] = { ...newFeatures[index], [field]: value };
    setLandingContent({ ...landingContent, features: newFeatures });
  };

  const addFeature = () => {
    if (!landingContent) return;
    setLandingContent({
      ...landingContent,
      features: [...landingContent.features, { icon: 'Package', title: 'New Feature', description: 'Description here' }]
    });
  };

  const removeFeature = (index: number) => {
    if (!landingContent) return;
    const newFeatures = landingContent.features.filter((_, i) => i !== index);
    setLandingContent({ ...landingContent, features: newFeatures });
  };

  const updateCompanyField = (field: keyof CompanyInfo, value: string) => {
    if (!companyInfo) return;
    setCompanyInfo({ ...companyInfo, [field]: value });
  };

  const updatePricingTier = (type: 'delivery' | 'pickup', index: number, field: keyof PricingTier, value: number) => {
    if (!pricingSettings) return;
    const tiersKey = type === 'delivery' ? 'deliveryTiers' : 'pickupTiers';
    const currentTiers = pricingSettings[tiersKey] || [];
    const newTiers = [...currentTiers];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setPricingSettings({ ...pricingSettings, [tiersKey]: newTiers });
  };

  const addPricingTier = (type: 'delivery' | 'pickup') => {
    if (!pricingSettings) return;
    const tiersKey = type === 'delivery' ? 'deliveryTiers' : 'pickupTiers';
    const currentTiers = pricingSettings[tiersKey] || [];
    const lastTier = currentTiers[currentTiers.length - 1];
    setPricingSettings({
      ...pricingSettings,
      [tiersKey]: [...currentTiers, { pallets: (lastTier?.pallets || 0) + 1, pieces: (lastTier?.pieces || 0) + 673, price: (lastTier?.price || 0) + 100 }]
    });
  };

  const removePricingTier = (type: 'delivery' | 'pickup', index: number) => {
    if (!pricingSettings) return;
    const tiersKey = type === 'delivery' ? 'deliveryTiers' : 'pickupTiers';
    const currentTiers = pricingSettings[tiersKey] || [];
    const newTiers = currentTiers.filter((_, i) => i !== index);
    setPricingSettings({ ...pricingSettings, [tiersKey]: newTiers });
  };

  const updateFactoryLocation = (field: 'lat' | 'lng' | 'address', value: string | number) => {
    if (!companyInfo) return;
    setCompanyInfo({
      ...companyInfo,
      factoryLocation: {
        ...(companyInfo.factoryLocation || { lat: 4.6700, lng: 114.4700, address: '' }),
        [field]: value
      }
    });
  };

  const updateSecurityField = (field: keyof SecuritySettings, value: any) => {
    if (!securitySettings) return;
    setSecuritySettings({ ...securitySettings, [field]: value });
  };

  const updateProductField = (field: keyof ProductSettings, value: string) => {
    if (!productSettings) return;
    setProductSettings({ ...productSettings, [field]: value });
  };

  const updateBankField = (field: keyof BankSettings, value: string) => {
    if (!bankSettings) return;
    setBankSettings({ ...bankSettings, [field]: value });
  };

  const updateBankAccount = (index: number, field: keyof BankAccount, value: string) => {
    if (!bankSettings) return;
    const newAccounts = [...bankSettings.accounts];
    newAccounts[index] = { ...newAccounts[index], [field]: value };
    setBankSettings({ ...bankSettings, accounts: newAccounts });
  };

  const addBankAccount = () => {
    if (!bankSettings) return;
    setBankSettings({
      ...bankSettings,
      accounts: [...bankSettings.accounts, { bankName: 'BIBD', accountName: '', accountNumber: '' }]
    });
  };

  const removeBankAccount = (index: number) => {
    if (!bankSettings) return;
    const newAccounts = bankSettings.accounts.filter((_, i) => i !== index);
    setBankSettings({ ...bankSettings, accounts: newAccounts });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">System <span className="text-orange-600">Settings</span></h1>
          <p className="text-gray-400 font-medium mt-1">Configure your application and business parameters.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleSave}
            disabled={loading}
            className="flex items-center space-x-3 px-8 py-4 bg-orange-600 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-900/20 disabled:opacity-50 group"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
            )}
            <span>{loading ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-4 space-y-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={cn(
                  "w-full flex items-center p-6 rounded-[2rem] transition-all duration-500 group relative overflow-hidden text-left border",
                  isActive 
                    ? "bg-white border-orange-100 shadow-xl shadow-gray-100" 
                    : "bg-transparent border-transparent hover:bg-white hover:border-gray-100 text-gray-400 hover:text-gray-900"
                )}
              >
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center mr-5 transition-all duration-500",
                  isActive ? "bg-orange-600 text-white shadow-lg shadow-orange-900/20 rotate-6" : "bg-gray-100 text-gray-400 group-hover:bg-orange-100 group-hover:text-orange-600"
                )}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-grow">
                  <span className={cn("block text-sm font-black uppercase tracking-widest mb-1", isActive ? "text-gray-900" : "text-inherit")}>{tab.name}</span>
                  <span className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest">{tab.description}</span>
                </div>
                <ChevronRight className={cn("w-5 h-5 transition-all duration-500", isActive ? "text-orange-600 translate-x-0 opacity-100" : "text-gray-300 -translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100")} />
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-8 bg-white p-10 lg:p-16 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-50 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'Company' && companyInfo && (
                <div className="space-y-12">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Company <span className="text-orange-600">Information</span></h2>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Global business identity details</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Company Name</label>
                      <input 
                        type="text" 
                        value={companyInfo.name}
                        onChange={(e) => updateCompanyField('name', e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Contact Person</label>
                      <input 
                        type="text" 
                        value={companyInfo.contactPerson}
                        onChange={(e) => updateCompanyField('contactPerson', e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Factory Office Phone</label>
                      <input 
                        type="text" 
                        value={companyInfo.factoryOffice}
                        onChange={(e) => updateCompanyField('factoryOffice', e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">WhatsApp Number</label>
                      <input 
                        type="text" 
                        value={companyInfo.whatsapp}
                        onChange={(e) => updateCompanyField('whatsapp', e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Office Address</label>
                      <textarea 
                        value={companyInfo.address}
                        onChange={(e) => updateCompanyField('address', e.target.value)}
                        rows={3}
                        className="w-full bg-gray-50 border-none rounded-3xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                      />
                    </div>

                    <div className="sm:col-span-2 pt-8 border-t border-gray-100">
                      <h3 className="text-lg font-black text-gray-900 tracking-tight uppercase mb-6">Factory <span className="text-orange-600">Location</span></h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Latitude</label>
                          <input 
                            type="number" 
                            step="0.0001"
                            value={companyInfo.factoryLocation?.lat || 0}
                            onChange={(e) => updateFactoryLocation('lat', parseFloat(e.target.value))}
                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Longitude</label>
                          <input 
                            type="number" 
                            step="0.0001"
                            value={companyInfo.factoryLocation?.lng || 0}
                            onChange={(e) => updateFactoryLocation('lng', parseFloat(e.target.value))}
                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-3">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Factory Pickup Address</label>
                          <textarea 
                            value={companyInfo.factoryLocation?.address || ''}
                            onChange={(e) => updateFactoryLocation('address', e.target.value)}
                            rows={3}
                            className="w-full bg-gray-50 border-none rounded-3xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Landing Page' && landingContent && (
                <div className="space-y-16">
                  {/* Hero Section */}
                  <div className="space-y-10">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Hero <span className="text-orange-600">Section</span></h2>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Main landing page visual & text</p>
                    </div>
                    
                    <div className="space-y-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Hero Title</label>
                        <textarea 
                          value={landingContent.hero.title}
                          onChange={(e) => updateHero('title', e.target.value)}
                          rows={2}
                          className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Hero Subtitle</label>
                        <textarea 
                          value={landingContent.hero.subtitle}
                          onChange={(e) => updateHero('subtitle', e.target.value)}
                          rows={3}
                          className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Hero Image URL</label>
                        <div className="flex gap-4">
                          <input 
                            type="text" 
                            value={landingContent.hero.imageUrl}
                            onChange={(e) => updateHero('imageUrl', e.target.value)}
                            className="flex-grow bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                          />
                          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-white shadow-lg">
                            <img src={landingContent.hero.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Features Section */}
                  <div className="space-y-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Features <span className="text-orange-600">Section</span></h2>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Value propositions grid</p>
                      </div>
                      <button 
                        onClick={addFeature}
                        className="flex items-center space-x-2 px-6 py-3 bg-orange-50 text-orange-600 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-orange-600 hover:text-white transition-all group"
                      >
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                        <span>Add Feature</span>
                      </button>
                    </div>
                    
                    <div className="space-y-6">
                      {landingContent.features.map((feature, index) => (
                        <div key={index} className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 space-y-6 relative group">
                          <button 
                            onClick={() => removeFeature(index)}
                            className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-white text-gray-400 hover:text-red-500 rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Icon Name (Lucide)</label>
                              <select 
                                value={feature.icon}
                                onChange={(e) => updateFeature(index, 'icon', e.target.value)}
                                className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                              >
                                <option value="Truck">Truck</option>
                                <option value="Clock">Clock</option>
                                <option value="ShieldCheck">ShieldCheck</option>
                                <option value="MapPin">MapPin</option>
                                <option value="Package">Package</option>
                                <option value="Phone">Phone</option>
                                <option value="MessageCircle">MessageCircle</option>
                              </select>
                            </div>
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Feature Title</label>
                              <input 
                                type="text" 
                                value={feature.title}
                                onChange={(e) => updateFeature(index, 'title', e.target.value)}
                                className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                              />
                            </div>
                            <div className="sm:col-span-2 space-y-3">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
                              <textarea 
                                value={feature.description}
                                onChange={(e) => updateFeature(index, 'description', e.target.value)}
                                rows={2}
                                className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA Section */}
                  <div className="space-y-10">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Call to Action <span className="text-orange-600">Section</span></h2>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Final conversion banner</p>
                    </div>
                    
                    <div className="space-y-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">CTA Title</label>
                        <input 
                          type="text" 
                          value={landingContent.cta.title}
                          onChange={(e) => updateCTA('title', e.target.value)}
                          className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">CTA Subtitle</label>
                        <textarea 
                          value={landingContent.cta.subtitle}
                          onChange={(e) => updateCTA('subtitle', e.target.value)}
                          rows={2}
                          className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Pricing' && pricingSettings && (
                <div className="space-y-16">
                  {/* Delivery Pricing */}
                  <div className="space-y-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Delivery <span className="text-orange-600">Pricing</span></h2>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Standard delivery discount tiers</p>
                      </div>
                      <button 
                        onClick={() => addPricingTier('delivery')}
                        className="flex items-center space-x-2 px-6 py-3 bg-orange-50 text-orange-600 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-orange-600 hover:text-white transition-all group"
                      >
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                        <span>Add Tier</span>
                      </button>
                    </div>
                    
                    <div className="space-y-6">
                      {(pricingSettings.deliveryTiers || []).map((tier, index) => (
                        <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-8 p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 relative group items-end">
                          <button 
                            onClick={() => removePricingTier('delivery', index)}
                            className="absolute -top-3 -right-3 w-10 h-10 flex items-center justify-center bg-white text-gray-400 hover:text-red-500 rounded-xl shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 z-10"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pallets</label>
                            <input 
                              type="number" 
                              value={tier.pallets}
                              onChange={(e) => updatePricingTier('delivery', index, 'pallets', parseInt(e.target.value))}
                              className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pieces</label>
                            <input 
                              type="number" 
                              value={tier.pieces}
                              onChange={(e) => updatePricingTier('delivery', index, 'pieces', parseInt(e.target.value))}
                              className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-3 sm:col-span-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price (BND)</label>
                            <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-orange-600 font-black text-sm">$</span>
                              <input 
                                type="number" 
                                value={tier.price}
                                onChange={(e) => updatePricingTier('delivery', index, 'price', parseFloat(e.target.value))}
                                className="w-full bg-white border-none rounded-2xl pl-10 pr-6 py-4 text-sm font-black text-orange-600 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pickup Pricing */}
                  <div className="space-y-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Pickup <span className="text-orange-600">Pricing</span></h2>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Factory self-pickup discount tiers</p>
                      </div>
                      <button 
                        onClick={() => addPricingTier('pickup')}
                        className="flex items-center space-x-2 px-6 py-3 bg-orange-50 text-orange-600 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-orange-600 hover:text-white transition-all group"
                      >
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                        <span>Add Tier</span>
                      </button>
                    </div>
                    
                    <div className="space-y-6">
                      {(pricingSettings.pickupTiers || []).map((tier, index) => (
                        <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-8 p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 relative group items-end">
                          <button 
                            onClick={() => removePricingTier('pickup', index)}
                            className="absolute -top-3 -right-3 w-10 h-10 flex items-center justify-center bg-white text-gray-400 hover:text-red-500 rounded-xl shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 z-10"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pallets</label>
                            <input 
                              type="number" 
                              value={tier.pallets}
                              onChange={(e) => updatePricingTier('pickup', index, 'pallets', parseInt(e.target.value))}
                              className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pieces</label>
                            <input 
                              type="number" 
                              value={tier.pieces}
                              onChange={(e) => updatePricingTier('pickup', index, 'pieces', parseInt(e.target.value))}
                              className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-3 sm:col-span-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price (BND)</label>
                            <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-orange-600 font-black text-sm">$</span>
                              <input 
                                type="number" 
                                value={tier.price}
                                onChange={(e) => updatePricingTier('pickup', index, 'price', parseFloat(e.target.value))}
                                className="w-full bg-white border-none rounded-2xl pl-10 pr-6 py-4 text-sm font-black text-orange-600 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Security' && securitySettings && (
                <div className="space-y-12">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Security <span className="text-orange-600">Settings</span></h2>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Access control & system protection</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 group hover:bg-white hover:shadow-xl hover:shadow-gray-100 transition-all duration-500">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform">
                          <Lock className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <div className="text-sm font-black text-gray-900 uppercase tracking-tight">Two-Factor Authentication</div>
                          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Extra layer of account security</div>
                        </div>
                      </div>
                      <div 
                        onClick={() => updateSecurityField('twoFactorEnabled', !securitySettings.twoFactorEnabled)}
                        className={cn(
                          "w-16 h-8 rounded-full relative cursor-pointer transition-all duration-500 p-1",
                          securitySettings.twoFactorEnabled ? "bg-orange-600" : "bg-gray-200"
                        )}
                      >
                        <div className={cn(
                          "w-6 h-6 bg-white rounded-full shadow-lg transition-all duration-500 transform",
                          securitySettings.twoFactorEnabled ? "translate-x-8" : "translate-x-0"
                        )}></div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 group hover:bg-white hover:shadow-xl hover:shadow-gray-100 transition-all duration-500">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform">
                          <Clock className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <div className="text-sm font-black text-gray-900 uppercase tracking-tight">Admin Session Timeout</div>
                          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Auto logout after inactivity</div>
                        </div>
                      </div>
                      <select 
                        value={securitySettings.sessionTimeout}
                        onChange={(e) => updateSecurityField('sessionTimeout', e.target.value)}
                        className="bg-white border-none rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest text-gray-900 shadow-sm outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option>30 Minutes</option>
                        <option>1 Hour</option>
                        <option>4 Hours</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Product' && productSettings && (
                <div className="space-y-12">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Product <span className="text-orange-600">Settings</span></h2>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Global product & bundle configurations</p>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Bundle Package Image URL</label>
                      <div className="flex gap-6 items-start">
                        <div className="flex-grow space-y-4">
                          <input 
                            type="text" 
                            value={productSettings.bundleImageUrl}
                            onChange={(e) => updateProductField('bundleImageUrl', e.target.value)}
                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            placeholder="https://images.unsplash.com/..."
                          />
                          <p className="text-[10px] text-gray-400 font-medium px-2 italic">
                            This image is used for all pallet bundles across the customer site.
                          </p>
                        </div>
                        <div className="w-32 h-32 bg-gray-100 rounded-[2rem] flex items-center justify-center overflow-hidden border-4 border-white shadow-xl shadow-gray-200 flex-shrink-0">
                          {productSettings.bundleImageUrl ? (
                            <img 
                              src={productSettings.bundleImageUrl} 
                              alt="Bundle Preview" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-gray-300" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Bank Accounts' && bankSettings && (
                <div className="space-y-12">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Bank <span className="text-orange-600">Accounts</span></h2>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Local Brunei bank details for transfers</p>
                    </div>
                    <button 
                      onClick={addBankAccount}
                      className="flex items-center space-x-2 px-6 py-3 bg-orange-50 text-orange-600 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-orange-600 hover:text-white transition-all group"
                    >
                      <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                      <span>Add Account</span>
                    </button>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">WhatsApp for Payment Confirmation</label>
                      <input 
                        type="text" 
                        value={bankSettings.paymentConfirmationWhatsapp}
                        onChange={(e) => updateBankField('paymentConfirmationWhatsapp', e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                        placeholder="6737221382"
                      />
                      <p className="text-[10px] text-gray-400 font-medium px-2 italic">
                        Customers will be directed to this number to send proof of transfer.
                      </p>
                    </div>

                    <div className="space-y-6">
                      {bankSettings.accounts.map((account, index) => (
                        <div key={index} className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 space-y-6 relative group">
                          <button 
                            onClick={() => removeBankAccount(index)}
                            className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-white text-gray-400 hover:text-red-500 rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Bank Name</label>
                              <select 
                                value={account.bankName}
                                onChange={(e) => updateBankAccount(index, 'bankName', e.target.value)}
                                className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                              >
                                <option value="BIBD">BIBD</option>
                                <option value="Baiduri Bank">Baiduri Bank</option>
                                <option value="SCB Brunei">SCB Brunei</option>
                                <option value="Maybank Brunei">Maybank Brunei</option>
                                <option value="RHB Bank Brunei">RHB Bank Brunei</option>
                                <option value="UOB Brunei">UOB Brunei</option>
                              </select>
                            </div>
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Account Name</label>
                              <input 
                                type="text" 
                                value={account.accountName}
                                onChange={(e) => updateBankAccount(index, 'accountName', e.target.value)}
                                className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                                placeholder="PYP Holdings Sdn Bhd"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Account Number</label>
                              <input 
                                type="text" 
                                value={account.accountNumber}
                                onChange={(e) => updateBankAccount(index, 'accountNumber', e.target.value)}
                                className="w-full bg-white border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-900 tracking-tight focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                                placeholder="00-001-01-0001234"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {success && (
        <motion.div 
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="fixed bottom-12 right-12 bg-gray-900 text-white px-8 py-6 rounded-[2rem] shadow-2xl flex items-center gap-4 z-50 border border-white/10 backdrop-blur-xl"
        >
          <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="block text-sm font-black uppercase tracking-widest">Settings Saved</span>
            <span className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest">System updated successfully</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
