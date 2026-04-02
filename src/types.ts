export type UserRole = 'customer' | 'admin' | 'driver';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  location?: {
    lat: number;
    lng: number;
  };
  companyName?: string;
  projectName?: string;
  role: UserRole;
  createdAt: string;
}

export type OrderStatus = 
  | 'Order Received' 
  | 'Order Confirmed' 
  | 'Preparing Order' 
  | 'Ready for Delivery' 
  | 'On Delivery' 
  | 'Delivered' 
  | 'Completed' 
  | 'Delayed' 
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'Bank Transfer';
export type PaymentStatus = 'Pending' | 'Paid' | 'Partially Paid' | 'Verification' | 'Cancelled';

export type DeliveryType = 'Delivery' | 'Pickup';

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  palletQty: number;
  pieces: number;
  totalAmount: number;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  deliveryLocation?: {
    lat: number;
    lng: number;
  };
  deliveryDate: string;
  notes?: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReceiptUrl?: string;
  proofOfDelivery?: {
    photoUrl?: string;
    signatureUrl?: string;
    timestamp: string;
    driverId: string;
    driverName: string;
    notes?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Inventory {
  totalPallets: number;
  reservedPallets: number;
  availablePallets: number;
  lowStockThreshold: number;
}

export interface PricingTier {
  pallets: number;
  pieces: number;
  price: number;
}

export interface LandingPageContent {
  hero: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  features: {
    icon: string;
    title: string;
    description: string;
  }[];
  cta: {
    title: string;
    subtitle: string;
  };
}

export interface CompanyInfo {
  name: string;
  address: string;
  factoryOffice: string;
  contactPerson: string;
  contactPhone: string;
  whatsapp: string;
  factoryLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
}

export interface PricingSettings {
  deliveryTiers: PricingTier[];
  pickupTiers: PricingTier[];
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: string;
}

export interface ProductSettings {
  bundleImageUrl: string;
}

export interface BankAccount {
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface BankSettings {
  accounts: BankAccount[];
  paymentConfirmationWhatsapp: string;
}
