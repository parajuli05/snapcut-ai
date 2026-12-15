import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  History,
  Download,
  CreditCard,
  Coins,
  KeyRound,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Shield,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { supabase } from '@/services/supabase/client';
import { useAuthStore } from '@/stores/authStore';

const SIDEBAR_ITEMS = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/remove-background', label: 'Remove Background', icon: Sparkles },
  { to: '/app/history', label: 'Upload History', icon: History },
  { to: '/app/downloads', label: 'Downloads', icon: Download },
  { to: '/app/billing', label: 'Billing', icon: CreditCard },
  { to: '/app/credits', label: 'Credits', icon: Coins },
  { to: '/app/api-keys', label: 'API Keys', icon: KeyRound },
  { to: '/app/settings', label: 'Account Settings', icon: Settings },
  { to: '/contact', label: 'Help and Support', icon: HelpCircle },
];

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase?.auth.signOut();
    clearAuth();
    navigate('/login');
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <BrandLogo variant="icon-with-text" to="/app" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard Navigation" className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-500/15 text-[#28C7FF] border border-sky-400/30'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="mt-4 flex items-center gap-3 rounded-[12px] border border-purple-400/30 bg-purple-500/10 px-3 py-2.5 text-sm font-medium text-purple-200 hover:bg-purple-500/20"
            >
              <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="border-t border-slate-800 pt-4">
        <div className="mb-3 px-3">
          <p className="truncate text-sm font-medium text-white">
            {profile?.full_name || 'SnapCut User'}
          </p>
          <p className="truncate text-xs text-slate-400">{profile?.email || user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#020617]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#050A24] lg:block">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 border-r border-slate-800 bg-[#050A24]">
            {navContent}
          </aside>
        </div>
      )}

      {/* Workspace Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-slate-800/80 bg-[#04081D]/90 px-4 lg:hidden">
          <BrandLogo variant="icon-with-text" to="/app" />
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
