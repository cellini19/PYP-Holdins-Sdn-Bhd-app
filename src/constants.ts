import { PricingTier } from './types';

export const COMPANY_INFO = {
  name: "PYP Holdings Sdn Bhd",
  address: "Unit 2, Ground Floor, Block A Scout Complex, Lot 11620 Kg Mata-Mata Jalan Gadong, Brunei Darussalam",
  factoryOffice: "3230871",
  contactPerson: "Lily",
  contactPhone: "8712375",
  whatsapp: "6738712375",
  factoryLocation: {
    lat: 4.6700,
    lng: 114.4700,
    address: "Spg. 217. Lot 3623. Kg. Sungai liang. Jalan Labi. Belait District. Negara Brunei Darussalam. KC1135"
  }
};

export const PRICING_TABLE: PricingTier[] = [
  { pallets: 1, pieces: 673, price: 188.00 },
  { pallets: 2, pieces: 1346, price: 310.00 },
  { pallets: 3, pieces: 2019, price: 435.00 },
  { pallets: 4, pieces: 2692, price: 559.00 },
  { pallets: 5, pieces: 3365, price: 673.00 }
];

export const PICKUP_PRICING_TABLE: PricingTier[] = [
  { pallets: 1, pieces: 673, price: 121.14 },
  { pallets: 2, pieces: 1346, price: 242.28 },
  { pallets: 3, pieces: 2019, price: 363.42 },
  { pallets: 4, pieces: 2692, price: 484.56 },
  { pallets: 5, pieces: 3365, price: 605.70 }
];

export const ORDER_STATUSES = [
  "Order Received",
  "Order Confirmed",
  "Preparing Order",
  "Ready for Delivery",
  "On Delivery",
  "Delivered",
  "Completed",
  "Delayed",
  "Cancelled"
];

export const PAYMENT_METHODS = ["COD", "Bank Transfer"];
export const PAYMENT_STATUSES = ["Pending", "Paid", "Partially Paid", "Verification", "Cancelled"];

export const BUNDLE_IMAGE_URL = "https://images.unsplash.com/photo-1590069230005-db13ac70b402?q=80&w=1000&auto=format&fit=crop";
