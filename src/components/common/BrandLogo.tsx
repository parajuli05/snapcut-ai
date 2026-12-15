import { Link } from 'react-router-dom';
import { APP_CONSTANTS } from '@/constants';
import { cn } from '@/utils/cn';

export function BrandLogo({
  variant = 'icon-with-text',
  to = '/',
  className,
}: {
  variant?: 'icon-with-text' | 'landscape' | 'icon-only';
  to?: string;
  className?: string;
}) {
  const content =
    variant === 'landscape' ? (
      <img
        src={APP_CONSTANTS.LOGO_LANDSCAPE_PATH}
        alt="SnapCut AI — Remove Backgrounds in One Click"
        className="h-12 w-auto object-contain"
      />
    ) : variant === 'icon-only' ? (
      <img
        src={APP_CONSTANTS.LOGO_ICON_PATH}
        alt="SnapCut AI"
        className="h-10 w-10 rounded-[10px] object-contain"
      />
    ) : (
      <div className="flex items-center gap-2.5">
        <img
          src={APP_CONSTANTS.LOGO_ICON_PATH}
          alt="SnapCut AI logo"
          className="h-9 w-9 shrink-0 rounded-[10px] object-contain"
        />
        <span className="text-lg font-bold tracking-tight text-white">
          SnapCut <span className="gradient-text">AI</span>
        </span>
      </div>
    );

  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28C7FF] rounded-lg',
        className,
      )}
    >
      {content}
    </Link>
  );
}
