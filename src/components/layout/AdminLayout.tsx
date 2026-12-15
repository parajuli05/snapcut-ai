import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  BarChart3,
  Receipt,
  FileWarning,
  Sliders,
  ArrowLeft,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/payments', label: 'Payments', icon: Receipt },
  { to: '/admin/logs', label: 'Workflow Logs', icon: FileWarning },
  { to: '/admin/settings', label: 'Settings', icon: Sliders },
];

export function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-[#020617]">
      <aside className="hidden w-64 shrink-0 border-r border-purple-500/20 bg-[#060B28] md:flex md:flex-col md:justify-between p-4">
        <div>
          <div className="mb-6 px-2">
            <BrandLogo variant="icon-with-text" to="/admin" />
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-purple-300">
              Admin Console
            </p>
          </div>

          <nav aria-label="Admin Navigation" className="space-y-1">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-purple-500/20 text-purple-200 border border-purple-400/30'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <Link
          to="/app"
          className="flex items-center gap-2 rounded-[12px] border border-slate-800 px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to User App</span>
        </Link>
      </aside>

      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 md:hidden">
          <BrandLogo variant="icon-with-text" to="/admin" />
          <div className="flex flex-wrap gap-2">
            {ADMIN_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-1 text-xs font-medium ${
                    isActive ? 'bg-purple-500/30 text-white' : 'bg-slate-800 text-slate-300'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
