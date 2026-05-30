import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, ReceiptText, FileSignature, Target,
  HardHat, Clock, Landmark, Wallet, Users, Building2, CreditCard,
  Settings, Bell, LogOut, Menu, X, Moon, Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Logo } from '../components/ui.jsx';

const ADMIN_NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/quotes', label: 'Quotes', icon: FileText },
  { to: '/app/invoices', label: 'Invoices', icon: ReceiptText },
  { to: '/app/proposals', label: 'Proposals', icon: Target },
  { to: '/app/contracts', label: 'Contracts', icon: FileSignature },
  { to: '/app/sites', label: 'Sites', icon: HardHat },
  { to: '/app/time', label: 'Time', icon: Clock },
  { to: '/app/tax', label: 'Tax', icon: Landmark },
  { to: '/app/cashflow', label: 'Cash flow', icon: Wallet },
  { to: '/app/clients', label: 'Clients', icon: Users },
];

const SUPER_NAV = [
  { to: '/super-admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/super-admin/companies', label: 'Companies', icon: Building2 },
  { to: '/super-admin/admins', label: 'Admins', icon: Users },
  { to: '/super-admin/plans', label: 'Plans', icon: CreditCard },
];

export default function DashboardLayout({ variant = 'admin' }) {
  const { user, company, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const nav = variant === 'super' ? SUPER_NAV : ADMIN_NAV;
  const settingsPath = variant === 'super' ? '/super-admin/settings' : '/app/settings';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-paper dark:bg-ink">
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#e2e6df] bg-white px-4 py-5 transition-transform dark:border-white/10 dark:bg-white/[0.03] lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-1">
          <Logo to={variant === 'super' ? '/super-admin' : '/app'} />
          <button className="text-ink-3 lg:hidden" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {variant === 'super' && (
          <span className="mb-4 inline-flex w-fit items-center rounded-full bg-amber-light px-2.5 py-0.5 text-xs font-bold text-amber">
            Super Admin
          </span>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-tint text-brand-dark dark:bg-brand/15 dark:text-brand'
                    : 'text-ink-2 hover:bg-brand-tint2 dark:text-paper/70 dark:hover:bg-white/5'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 border-t border-[#e2e6df] pt-3 dark:border-white/10">
          <NavLink
            to={settingsPath}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-2 hover:bg-brand-tint2 dark:text-paper/70 dark:hover:bg-white/5"
          >
            <Settings size={18} />
            Settings
          </NavLink>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger hover:bg-danger/10"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e2e6df] bg-paper/90 px-4 backdrop-blur dark:border-white/10 dark:bg-ink/90 lg:px-8">
          <div className="flex items-center gap-3">
            <button className="text-ink-2 lg:hidden" onClick={() => setOpen(true)}>
              <Menu size={22} />
            </button>
            <p className="hidden text-sm text-ink-3 sm:block">
              {company?.companyName || (variant === 'super' ? 'Platform console' : 'Your workspace')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn-ghost px-2.5" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="btn-ghost px-2.5" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <div className="flex items-center gap-2 rounded-xl border border-[#e2e6df] px-3 py-1.5 dark:border-white/10">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                {(user?.fullname || '?').charAt(0).toUpperCase()}
              </span>
              <span className="hidden text-sm font-medium sm:block">{user?.fullname}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
