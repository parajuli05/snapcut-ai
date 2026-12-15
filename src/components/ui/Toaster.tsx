import { X, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';
import { useToastStore, type ToastVariant } from '@/stores/toastStore';

const ICONS: Record<ToastVariant, typeof Info> = {
  default: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};

const BORDER: Record<ToastVariant, string> = {
  default: 'border-sky-500/40',
  info: 'border-sky-500/40',
  success: 'border-emerald-400/40',
  warning: 'border-amber-400/40',
  error: 'border-red-400/40',
};

export function Toaster() {
  const { toasts, dismissToast } = useToastStore();

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.variant];
        return (
          <div
            key={t.id}
            role="status"
            className={`glass-card flex items-start gap-3 border p-4 shadow-card ${BORDER[t.variant]}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
            <div className="flex-1 text-sm">
              <p className="font-semibold text-white">{t.title}</p>
              {t.description && <p className="mt-0.5 text-slate-300">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
