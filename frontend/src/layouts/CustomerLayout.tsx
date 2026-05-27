import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  KeyRound,
  Heart,
  LifeBuoy,
  Settings,
} from 'lucide-react';
import { cn } from '../utils/cn';

// ─────────────────────────────────────────────
// Sidebar Navigation Items
// ─────────────────────────────────────────────

const sidebarLinks = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Orders', to: '/orders', icon: ShoppingBag },
  { label: 'My Licenses', to: '/licenses', icon: KeyRound },
  { label: 'Wishlist', to: '/wishlist', icon: Heart },
  { label: 'Support Tickets', to: '/tickets', icon: LifeBuoy },
  { label: 'Profile Settings', to: '/profile', icon: Settings },
];

// Bottom nav items (subset for mobile)
const bottomNavItems = sidebarLinks.slice(0, 5);

// ─────────────────────────────────────────────
// Layout
// ─────────────────────────────────────────────

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted px-3 mb-3">
                  Account
                </h2>
                <nav className="space-y-1">
                  {sidebarLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                          isActive
                            ? 'bg-primary/5 text-primary'
                            : 'text-text-muted hover:text-text-dark hover:bg-gray-50'
                        )
                      }
                    >
                      <link.icon className="w-4.5 h-4.5" />
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0 pb-20 lg:pb-0">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40 shadow-lg">
        <div className="flex items-center justify-around px-2 py-2">
          {bottomNavItems.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-200 min-w-[56px]',
                  isActive
                    ? 'text-primary'
                    : 'text-text-muted'
                )
              }
            >
              <link.icon className="w-5 h-5" />
              <span className="truncate">{link.label.replace('My ', '')}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
