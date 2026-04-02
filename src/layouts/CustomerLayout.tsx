import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { Menu, X, User, ShoppingCart, LogOut, Phone, MessageCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function CustomerLayout() {
  const { user, profile, signOut } = useAuth();
  const { companyInfo } = useSettings();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center flex-shrink-0">
              <span className="text-2xl font-black tracking-tighter text-orange-600">PYP<span className="text-gray-900">BRICK</span></span>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-grow max-w-md mx-8">
              <div className="relative w-full">
                <input 
                  type="text" 
                  placeholder="Search for bricks, pallets..." 
                  className="w-full bg-gray-100 border-none rounded-full py-2 pl-10 pr-4 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm"
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors">Home</Link>
              <Link to="/about" className="text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors">About</Link>
              <Link to="/order" className="text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors">Shop</Link>
              
              <div className="h-6 w-px bg-gray-200 mx-2"></div>

              {user ? (
                <div className="flex items-center space-x-5">
                  <Link to="/my-orders" className="relative text-gray-700 hover:text-orange-600 transition-colors">
                    <ShoppingCart className="w-6 h-6" />
                    <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">0</span>
                  </Link>
                  <Link to="/profile" className="text-gray-700 hover:text-orange-600 transition-colors">
                    <User className="w-6 h-6" />
                  </Link>
                  <button onClick={handleSignOut} className="text-gray-400 hover:text-red-600 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors">
                    Login
                  </Link>
                  <Link to="/signup" className="bg-orange-600 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-orange-700 transition-all shadow-sm hover:shadow-md">
                    Sign Up
                  </Link>
                </div>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-700">
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link to="/" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md" onClick={() => setIsMenuOpen(false)}>Home</Link>
              <Link to="/about" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md" onClick={() => setIsMenuOpen(false)}>About</Link>
              <Link to="/order" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md" onClick={() => setIsMenuOpen(false)}>Order Bricks</Link>
              {user && <Link to="/my-orders" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md" onClick={() => setIsMenuOpen(false)}>My Orders</Link>}
              {user ? (
                <>
                  <Link to="/profile" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md" onClick={() => setIsMenuOpen(false)}>Profile</Link>
                  <button onClick={handleSignOut} className="w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100 rounded-md">Logout</button>
                </>
              ) : (
                <Link to="/login" className="block px-3 py-2 text-orange-600 font-bold" onClick={() => setIsMenuOpen(false)}>Login</Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">{companyInfo.name}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {companyInfo.address}
              </p>
              <div className="mt-4 space-y-2">
                <p className="flex items-center text-gray-400 text-sm">
                  <Phone className="w-4 h-4 mr-2" />
                  Office: {companyInfo.factoryOffice}
                </p>
                <p className="flex items-center text-gray-400 text-sm">
                  <User className="w-4 h-4 mr-2" />
                  Contact: {companyInfo.contactPerson} ({companyInfo.contactPhone})
                </p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
                <li><Link to="/admin/login" className="hover:text-white">Admin Login</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Customer Support</h3>
              <div className="flex flex-col space-y-4">
                <a 
                  href={`https://wa.me/${companyInfo.whatsapp}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  WhatsApp Support
                </a>
                <a 
                  href={`tel:${companyInfo.factoryOffice}`}
                  className="flex items-center justify-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Phone className="w-5 h-5 mr-2" />
                  Call Office
                </a>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} {companyInfo.name}. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
