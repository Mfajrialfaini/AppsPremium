import { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Package,
  FolderOpen,
  Users,
  KeyRound,
  UserCog,
  Ticket,
  Gift,
  LifeBuoy,
  RotateCcw,
  BarChart3,
  FileText,
  Settings,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useAuth } from '../stores/auth.store';

// ─────────────────────────────────────────────
// Sidebar Menu Structure
// ─────────────────────────────────────────────

interface MenuItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Commerce',
    items: [
      { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
      { label: 'Payments', to: '/admin/payments', icon: CreditCard },
      { label: 'Refunds', to: '/admin/refunds', icon: RotateCcw },
    ],
  },
  {
    title: 'Products',
    items: [
      { label: 'Products', to: '/admin/products', icon: Package },
      { label: 'Categories', to: '/admin/categories', icon: FolderOpen },
      { label: 'License Keys', to: '/admin/license-keys', icon: KeyRound },
      { label: 'Bundles', to: '/admin/bundles', icon: Gift },
      { label: 'Promo Codes', to: '/admin/promo-codes', icon: Ticket },
    ],
  },
  {
    title: 'Users',
    items: [
      { label: 'Users', to: '/admin/users', icon: UserCog },
      { label: 'Vendors', to: '/admin/vendors', icon: Users },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Support Tickets', to: '/admin/tickets', icon: LifeBuoy },
      { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
      { label: 'Audit Logs', to: '/admin/audit-logs', icon: FileText },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

// ─────────────────────────────────────────────
// Sidebar
// ─────────────────────────────────────────────

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-slate-900 text-white z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-700/50 shrink-0">
          <Link to="/admin" className="flex items-center gap-2.5" onClick={onClose}>
            <img src="/logo.png" alt="FajriStoree" className="w-8 h-8 object-contain" />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white leading-tight">FajriStoree</span>
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Admin Panel</span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin">
          {menuSections.map((section) => (
            <div key={section.title}>
              <h3 className="px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                {section.title}
              </h3>
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/admin'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group',
                          isActive
                            ? 'bg-primary text-white shadow-md shadow-primary/25'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        )
                      }
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Link */}
        <div className="px-3 py-4 border-t border-slate-700/50 shrink-0">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200"
          >
            <Home className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

// ─────────────────────────────────────────────
// Top Bar
// ─────────────────────────────────────────────

function TopBar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-text-dark" />
          </button>

          {/* Search */}
          <div className="hidden sm:flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 w-80 border border-transparent focus-within:border-primary/30 focus-within:bg-white transition-all duration-200">
            <Search className="w-4 h-4 text-text-muted shrink-0" />
            <input
              type="text"
              placeholder="Search orders, products, users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent w-full text-sm text-text-dark placeholder:text-text-muted/60 outline-none"
            />
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <Bell className="w-5 h-5 text-text-muted" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full ring-2 ring-white" />
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-semibold">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-text-dark leading-tight">
                  {user?.name || 'Admin'}
                </p>
                <p className="text-[11px] text-text-muted leading-tight">Administrator</p>
              </div>
              <ChevronDown className={cn('w-4 h-4 text-text-muted transition-transform hidden sm:block', profileOpen && 'rotate-180')} />
            </button>

            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-text-dark hover:bg-gray-50 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-text-muted" />
                    Settings
                  </Link>
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-red-50 transition-colors w-full text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────
// Admin Layout
// ─────────────────────────────────────────────

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
