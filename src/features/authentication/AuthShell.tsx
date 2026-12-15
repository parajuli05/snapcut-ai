import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-6">
        <BrandLogo variant="icon-with-text" to="/" />
      </div>

      <div className="glass-card w-full max-w-md p-6 sm:p-8 shadow-card">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
        </div>
        {children}
        {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
      </div>

      <p className="mt-6 text-xs text-slate-500">
        <Link to="/" className="hover:text-slate-300">
          &larr; Back to SnapCut AI Home
        </Link>
      </p>
    </div>
  );
}
