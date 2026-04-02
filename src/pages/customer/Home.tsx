import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../lib/utils';
import { useSettings } from '../../context/SettingsContext';
import { BUNDLE_IMAGE_URL } from '../../constants';
import { 
  Truck, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  ArrowRight, 
  Package,
  Phone,
  MessageCircle,
  LucideIcon,
  ShoppingCart
} from 'lucide-react';
import { motion } from 'motion/react';

const ICON_MAP: Record<string, LucideIcon> = {
  Truck,
  ShieldCheck,
  Clock,
  MapPin,
  Package,
  Phone,
  MessageCircle
};

export default function Home() {
  const { landingPageContent: content, pricingSettings, companyInfo, productSettings, loading } = useSettings();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // Fallback to initial content if not loaded
  const hero = content?.hero || {
    title: "Premium Quality Bricks Delivered Free in Brunei",
    subtitle: "PYP Holdings Sdn Bhd provides high-quality construction bricks by the pallet. Order online, track your delivery, and build with confidence.",
    imageUrl: "https://picsum.photos/seed/bricks/1920/1080"
  };

  const features = content?.features || [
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
  ];

  const cta = content?.cta || {
    title: "Ready to start your project?",
    subtitle: "Join hundreds of satisfied builders and homeowners who trust PYP Holdings for their construction needs."
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white pt-10 pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-4 py-1.5 bg-orange-100 text-orange-600 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                Direct from Factory
              </span>
              <h1 className="text-5xl md:text-7xl font-black tracking-tight text-gray-900 mb-8 leading-[1.1]">
                {hero.title.split(' ').map((word, i) => (
                  <span key={i} className={i === 0 || i === 1 ? 'text-orange-600' : ''}>{word} </span>
                ))}
              </h1>
              <p className="text-lg text-gray-500 mb-10 leading-relaxed max-w-lg">
                {hero.subtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link 
                  to="/order" 
                  className="bg-gray-900 text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-orange-600 transition-all shadow-xl hover:shadow-orange-200 flex items-center group"
                >
                  Shop Now
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to="/about" 
                  className="bg-white text-gray-900 border-2 border-gray-100 px-10 py-4 rounded-full font-bold text-lg hover:border-orange-600 hover:text-orange-600 transition-all"
                >
                  Our Story
                </Link>
              </div>
              
              <div className="mt-12 flex items-center space-x-8">
                <div>
                  <div className="text-2xl font-bold text-gray-900">10k+</div>
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-widest">Orders</div>
                </div>
                <div className="h-8 w-px bg-gray-200"></div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">24h</div>
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-widest">Delivery</div>
                </div>
                <div className="h-8 w-px bg-gray-200"></div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">4.9/5</div>
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-widest">Rating</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-orange-100 rounded-[3rem] -rotate-3 -z-10"></div>
              <img 
                src={hero.imageUrl} 
                alt="Premium Bricks" 
                className="w-full h-[500px] object-cover rounded-[2.5rem] shadow-2xl"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-gray-50 flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">Certified Quality</div>
                  <div className="text-xs text-gray-400">Industrial Standard</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = ICON_MAP[feature.icon] || Package;
              return (
                <div key={index} className="flex items-center space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-orange-600">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">{feature.title}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Guaranteed</div>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-orange-600">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">24/7 Support</div>
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Available</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-orange-600 font-bold text-sm uppercase tracking-widest mb-2 block">Our Collection</span>
              <h2 className="text-4xl font-black text-gray-900">Featured Pallets</h2>
            </div>
            <Link to="/order" className="text-gray-900 font-bold flex items-center hover:text-orange-600 transition-colors">
              View All Products <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {(pricingSettings?.deliveryTiers || []).slice(0, 4).map((tier, index) => (
              <motion.div 
                key={tier.pallets}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-orange-100 transition-all duration-500"
              >
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={productSettings.bundleImageUrl} 
                    alt={`${tier.pallets} Pallets`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-gray-900 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
                      Best Seller
                    </span>
                  </div>
                  <button className="absolute bottom-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg transform translate-y-12 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-orange-600 hover:text-white">
                    <ShoppingCart className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{tier.pallets} Pallet{tier.pallets > 1 ? 's' : ''} Bundle</h3>
                    <div className="text-orange-600 font-black">{formatCurrency(tier.price)}</div>
                  </div>
                  <p className="text-sm text-gray-400 mb-6">{tier.pieces.toLocaleString()} High-Quality Bricks</p>
                  <Link 
                    to="/order" 
                    className="block w-full py-3 bg-gray-50 text-gray-900 rounded-xl text-sm font-bold text-center hover:bg-gray-900 hover:text-white transition-all"
                  >
                    Add to Cart
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us Section - Bento Grid Style */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-orange-600 rounded-[2.5rem] p-12 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-4xl font-black mb-6 leading-tight">Built for Professionals,<br />Priced for Everyone.</h2>
                <p className="text-orange-100 mb-10 max-w-md">
                  We've streamlined our production to offer the best rates in Brunei without compromising on the structural integrity of your build.
                </p>
                <Link to="/about" className="inline-flex items-center font-bold hover:underline">
                  Learn about our process <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </div>
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-orange-500 rounded-full opacity-50 blur-3xl"></div>
            </div>
            <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 flex flex-col justify-between">
              <div className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center mb-8">
                <Truck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Fast & Free Shipping</h3>
                <p className="text-gray-500 text-sm">
                  Every order includes complimentary delivery to any site in Brunei. No hidden fees.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-900 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-black text-white mb-8">{cta.title}</h2>
              <p className="text-gray-400 text-lg mb-12 max-w-2xl mx-auto">
                {cta.subtitle}
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link 
                  to="/signup" 
                  className="bg-orange-600 text-white px-12 py-5 rounded-full font-bold text-lg hover:bg-orange-700 transition-all shadow-xl shadow-orange-900/20"
                >
                  Get Started Now
                </Link>
                <a 
                  href={`https://wa.me/${companyInfo.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 backdrop-blur-md text-white px-12 py-5 rounded-full font-bold text-lg hover:bg-white/20 transition-all border border-white/10 flex items-center justify-center"
                >
                  <MessageCircle className="w-6 h-6 mr-2" />
                  Contact Sales
                </a>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
