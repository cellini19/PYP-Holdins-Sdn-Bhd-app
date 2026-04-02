import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { OperationType, handleFirestoreError } from '../lib/utils';
import { CompanyInfo, PricingSettings, LandingPageContent, ProductSettings, BankSettings } from '../types';
import { COMPANY_INFO, PRICING_TABLE, BUNDLE_IMAGE_URL } from '../constants';

interface SettingsContextType {
  companyInfo: CompanyInfo;
  pricingSettings: PricingSettings;
  landingPageContent: LandingPageContent | null;
  productSettings: ProductSettings;
  bankSettings: BankSettings;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    name: COMPANY_INFO.name,
    address: COMPANY_INFO.address,
    factoryOffice: COMPANY_INFO.factoryOffice,
    contactPerson: COMPANY_INFO.contactPerson,
    contactPhone: COMPANY_INFO.contactPhone,
    whatsapp: COMPANY_INFO.whatsapp
  });
  const [pricingSettings, setPricingSettings] = useState<PricingSettings>({
    tiers: PRICING_TABLE
  });
  const [landingPageContent, setLandingPageContent] = useState<LandingPageContent | null>(null);
  const [productSettings, setProductSettings] = useState<ProductSettings>({
    bundleImageUrl: BUNDLE_IMAGE_URL
  });
  const [bankSettings, setBankSettings] = useState<BankSettings>({
    accounts: [],
    paymentConfirmationWhatsapp: '6737221382'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubCompany = onSnapshot(doc(db, 'settings', 'company'), (doc) => {
      if (doc.exists()) {
        setCompanyInfo(doc.data() as CompanyInfo);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/company');
    });

    const unsubPricing = onSnapshot(doc(db, 'settings', 'pricing'), (doc) => {
      if (doc.exists()) {
        setPricingSettings(doc.data() as PricingSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/pricing');
    });

    const unsubProduct = onSnapshot(doc(db, 'settings', 'product'), (doc) => {
      if (doc.exists()) {
        setProductSettings(doc.data() as ProductSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/product');
    });

    const unsubBank = onSnapshot(doc(db, 'settings', 'bank'), (doc) => {
      if (doc.exists()) {
        setBankSettings(doc.data() as BankSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/bank');
    });

    const unsubLanding = onSnapshot(doc(db, 'settings', 'landingPage'), (doc) => {
      if (doc.exists()) {
        setLandingPageContent(doc.data() as LandingPageContent);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/landingPage');
      setLoading(false);
    });

    return () => {
      unsubCompany();
      unsubPricing();
      unsubProduct();
      unsubBank();
      unsubLanding();
    };
  }, []);

  return (
    <SettingsContext.Provider value={{ companyInfo, pricingSettings, landingPageContent, productSettings, bankSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
