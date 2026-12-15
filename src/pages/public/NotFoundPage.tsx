import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <BrandLogo variant="icon-only" to="/" />
      <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-[#28C7FF]">404</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The page you requested could not be located. Return to SnapCut AI to remove backgrounds in
        one click.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
        <Link to="/app/remove-background">
          <Button variant="secondary">Open Workspace</Button>
        </Link>
      </div>
    </div>
  );
}
