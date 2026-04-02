import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { initializeInventory, initializeLandingPageContent, initializeCompanyInfo, initializePricingSettings, initializeSecuritySettings, initializeProductSettings, initializeBankSettings } from './initData';
import Home from './pages/customer/Home';
import Login from './pages/customer/Login';
import Signup from './pages/customer/Signup';
import OrderBricks from './pages/customer/OrderBricks';
import MyOrders from './pages/customer/MyOrders';
import TrackOrder from './pages/customer/TrackOrder';
import Profile from './pages/customer/Profile';
import AboutUs from './pages/customer/AboutUs';
import ContactUs from './pages/customer/ContactUs';
import FAQ from './pages/customer/FAQ';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminInventory from './pages/admin/AdminInventory';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';
import DriverDashboard from './pages/driver/DriverDashboard';
import DriverProfile from './pages/driver/DriverProfile';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import DriverLayout from './layouts/DriverLayout';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: 'customer' | 'admin' | 'driver' }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to={role === 'admin' ? "/admin/login" : "/login"} />;
  if (role && profile?.role !== role) return <Navigate to="/" />;

  return <>{children}</>;
}

export default function App() {
  useEffect(() => {
    initializeInventory();
    initializeLandingPageContent();
    initializeCompanyInfo();
    initializePricingSettings();
    initializeSecuritySettings();
    initializeProductSettings();
    initializeBankSettings();
  }, []);

  return (
    <AuthProvider>
      <SettingsProvider>
        <Router>
          <Routes>
          {/* Customer Routes */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/order" element={<ProtectedRoute role="customer"><OrderBricks /></ProtectedRoute>} />
            <Route path="/my-orders" element={<ProtectedRoute role="customer"><MyOrders /></ProtectedRoute>} />
            <Route path="/track/:orderId" element={<ProtectedRoute role="customer"><TrackOrder /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute role="customer"><Profile /></ProtectedRoute>} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/inventory" element={<AdminInventory />} />
            <Route path="/admin/customers" element={<AdminCustomers />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>

          {/* Driver Routes */}
          <Route element={<ProtectedRoute role="driver"><DriverLayout /></ProtectedRoute>}>
            <Route path="/driver" element={<DriverDashboard />} />
            <Route path="/driver/profile" element={<DriverProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
      </SettingsProvider>
    </AuthProvider>
  );
}
