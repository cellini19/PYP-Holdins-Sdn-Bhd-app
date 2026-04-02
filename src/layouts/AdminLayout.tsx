import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  Package, 
  Truck, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  CreditCard,
  BarChart3
} from 'lucide-react';
import { cn } from '../lib/utils';
import { initializeInventory } from '../initData';

export default function AdminLayout() {
  const { signOut } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    initializeInventory();
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Inventory', path: '/admin/inventory', icon: Package },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-gray-50/50">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-gray-900 text-white shadow-2xl shadow-gray-900/50 relative z-50">
        <div className="p-8 flex items-center space-x-3 group">
          <div className="w-10 h-10 bg-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-900/20 group-hover:rotate-6 transition-transform">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter uppercase italic">PYP<span className="text-orange-600">ADMIN</span></span>
        </div>

        <div className="px-6 mb-8">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold text-gray-300">All Systems Operational</span>
            </div>
          </div>
        </div>

        <nav className="flex-grow px-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden",
                  isActive 
                    ? "bg-orange-600 text-white shadow-xl shadow-orange-900/20" 
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-gray-500")} />
                <span className="font-black text-xs uppercase tracking-widest">{item.name}</span>
                {isActive && (
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/20"></div>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-white/5 rounded-3xl p-6 border border-white/5">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-900/20">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-black truncate text-white uppercase tracking-tight">Admin User</p>
                <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Master Access</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center justify-center space-x-3 w-full px-5 py-4 bg-white/5 hover:bg-red-500/10 hover:text-red-500 text-gray-400 rounded-2xl transition-all duration-300 font-black text-[10px] uppercase tracking-widest border border-white/5 hover:border-red-500/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar for Mobile */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-72 bg-gray-900 text-white z-50 transition-all duration-500 ease-in-out lg:hidden shadow-2xl shadow-gray-900/50",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-8 flex justify-between items-center">
            <Link to="/admin" className="text-2xl font-black tracking-tighter uppercase italic">PYP<span className="text-orange-600">ADMIN</span></Link>
            <button 
              onClick={() => setIsSidebarOpen(false)} 
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <nav className="px-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={cn(
                    "flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all duration-300",
                    isActive 
                      ? "bg-orange-600 text-white shadow-xl shadow-orange-900/20" 
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  )}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-black text-xs uppercase tracking-widest">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-6 mt-auto">
            <button
              onClick={handleSignOut}
              className="flex items-center justify-center space-x-3 w-full px-5 py-4 bg-white/5 hover:bg-red-500/10 hover:text-red-500 text-gray-400 rounded-2xl transition-all duration-300 font-black text-[10px] uppercase tracking-widest border border-white/5 hover:border-red-500/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col min-w-0">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-20 flex items-center justify-between px-6 lg:px-12 sticky top-0 z-30">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-black text-gray-900 tracking-tight uppercase">
              {navItems.find(item => item.path === location.pathname)?.name || 'Admin Panel'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Administrator</span>
              <span className="text-xs font-bold text-gray-500">Master Access</span>
            </div>
            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center font-black text-orange-600 shadow-inner border border-gray-100">
              A
            </div>
          </div>
        </header>
        <main className="flex-grow p-6 lg:p-12 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
