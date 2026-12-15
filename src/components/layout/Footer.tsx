import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#04081D]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo variant="icon-with-text" />
            <p className="text-sm text-slate-400">
              One-click AI background removal with transparent PNG output and 24-hour privacy-first
              temporary storage.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Product</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/features" className="hover:text-[#28C7FF]">Features</Link></li>
              <li><Link to="/pricing" className="hover:text-[#28C7FF]">Pricing</Link></li>
              <li><Link to="/app/remove-background" className="hover:text-[#28C7FF]">Remove Background</Link></li>
              <li><Link to="/blog" className="hover:text-[#28C7FF]">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Developers</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/api" className="hover:text-[#28C7FF]">Developer API</Link></li>
              <li><Link to="/api/docs" className="hover:text-[#28C7FF]">API Documentation</Link></li>
              <li><Link to="/app/api-keys" className="hover:text-[#28C7FF]">API Keys</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Company & Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-[#28C7FF]">About</Link></li>
              <li><Link to="/contact" className="hover:text-[#28C7FF]">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-[#28C7FF]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#28C7FF]">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SnapCut AI. All rights reserved.</p>
          <p>Images are automatically deleted from temporary storage within 24 hours.</p>
        </div>
      </div>
    </footer>
  );
}
