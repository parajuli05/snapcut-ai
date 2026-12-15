import { cn } from '@/utils/cn';

type BadgeVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

const STYLES: Record<BadgeVariant, string> = {
  info: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  warning: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  danger: 'bg-red-500/15 text-red-300 border-red-400/30',
  neutral: 'bg-slate-800 text-slate-300 border-slate-700',
};

export function Badge({
  children,
  variant = 'neutral',
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
