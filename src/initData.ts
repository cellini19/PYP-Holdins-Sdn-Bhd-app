import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { BUNDLE_IMAGE_URL } from './constants';

export async function initializeInventory() {
  try {
    const inventoryRef = doc(db, 'inventory', 'stock');
    const docSnap = await getDoc(inventoryRef);

    if (!docSnap.exists()) {
      console.log('Initializing inventory...');
      await setDoc(inventoryRef, {
        totalPallets: 1000,
        reservedPallets: 0,
        availablePallets: 1000,
        lowStockThreshold: 100
      });
      console.log('Inventory initialized.');
    }
  } catch (error) {
    // Silently fail if permissions are missing (e.g., not logged in yet)
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing inventory:', error);
    }
  }
}

export async function initializeLandingPageContent() {
  try {
    const landingPageRef = doc(db, 'settings', 'landingPage');
    const docSnap = await getDoc(landingPageRef);

    if (!docSnap.exists()) {
      console.log('Initializing landing page content...');
      await setDoc(landingPageRef, {
        hero: {
          title: "Premium Quality Bricks Delivered Free in Brunei",
          subtitle: "PYP Holdings Sdn Bhd provides high-quality construction bricks by the pallet. Order online, track your delivery, and build with confidence.",
          imageUrl: "https://picsum.photos/seed/bricks/1920/1080"
        },
        features: [
          {
            icon: "Truck",
            title: "Free Delivery",
            description: "Enjoy zero delivery charges on all orders across Brunei Darussalam."
          },
          {
            icon: "Clock",
            title: "Real-time Tracking",
            description: "Track your order from the factory to your site with our live status updates."
          },
          {
            icon: "ShieldCheck",
            title: "Quality Guaranteed",
            description: "Our bricks meet industrial standards for strength and durability."
          }
        ],
        cta: {
          title: "Ready to start your project?",
          subtitle: "Join hundreds of satisfied builders and homeowners who trust PYP Holdings for their construction needs."
        }
      });
      console.log('Landing page content initialized.');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing landing page:', error);
    }
  }
}

export async function initializeCompanyInfo() {
  try {
    const companyRef = doc(db, 'settings', 'company');
    const docSnap = await getDoc(companyRef);

    if (!docSnap.exists()) {
      console.log('Initializing company info...');
      await setDoc(companyRef, {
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
      });
      console.log('Company info initialized.');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing company info:', error);
    }
  }
}

export async function initializePricingSettings() {
  try {
    const pricingRef = doc(db, 'settings', 'pricing');
    const docSnap = await getDoc(pricingRef);

    if (!docSnap.exists()) {
      console.log('Initializing pricing settings...');
      await setDoc(pricingRef, {
        deliveryTiers: [
          { pallets: 1, pieces: 673, price: 188.00 },
          { pallets: 2, pieces: 1346, price: 310.00 },
          { pallets: 3, pieces: 2019, price: 435.00 },
          { pallets: 4, pieces: 2692, price: 559.00 },
          { pallets: 5, pieces: 3365, price: 673.00 }
        ],
        pickupTiers: [
          { pallets: 1, pieces: 673, price: 121.14 },
          { pallets: 2, pieces: 1346, price: 242.28 },
          { pallets: 3, pieces: 2019, price: 363.42 },
          { pallets: 4, pieces: 2692, price: 484.56 },
          { pallets: 5, pieces: 3365, price: 605.70 }
        ]
      });
      console.log('Pricing settings initialized.');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing pricing settings:', error);
    }
  }
}

export async function initializeSecuritySettings() {
  try {
    const securityRef = doc(db, 'settings', 'security');
    const docSnap = await getDoc(securityRef);

    if (!docSnap.exists()) {
      console.log('Initializing security settings...');
      await setDoc(securityRef, {
        twoFactorEnabled: false,
        sessionTimeout: "1 Hour"
      });
      console.log('Security settings initialized.');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing security settings:', error);
    }
  }
}

export async function initializeProductSettings() {
  try {
    const productRef = doc(db, 'settings', 'product');
    const docSnap = await getDoc(productRef);

    if (!docSnap.exists()) {
      console.log('Initializing product settings...');
      await setDoc(productRef, {
        bundleImageUrl: BUNDLE_IMAGE_URL
      });
      console.log('Product settings initialized.');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing product settings:', error);
    }
  }
}

export async function initializeBankSettings() {
  try {
    const bankRef = doc(db, 'settings', 'bank');
    const docSnap = await getDoc(bankRef);

    if (!docSnap.exists()) {
      console.log('Initializing bank settings...');
      await setDoc(bankRef, {
        accounts: [
          {
            bankName: "BIBD",
            accountName: "PYP Holdings Sdn Bhd",
            accountNumber: "00-001-01-0001234"
          },
          {
            bankName: "Baiduri Bank",
            accountName: "PYP Holdings Sdn Bhd",
            accountNumber: "01-00-123-456789"
          }
        ],
        paymentConfirmationWhatsapp: "6737221382"
      });
      console.log('Bank settings initialized.');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error('Error initializing bank settings:', error);
    }
  }
}
