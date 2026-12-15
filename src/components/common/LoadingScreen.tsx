import { Loader2 } from 'lucide-react';
import { APP_CONSTANTS } from '@/constants';

export function LoadingScreen({ message = 'Loading SnapCut AI...' }: { message?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#020617] px-4 text-center">
      <img
        src={APP_CONSTANTS.LOGO_ICON_PATH}
        alt="SnapCut AI"
        className="h-16 w-16 rounded-2xl object-contain shadow-glow"
      />
      <div className="mt-5 flex items-center gap-2 text-sm text-slate-300">
        <Loader2 className="h-4 w-4 animate-spin text-[#28C7FF]" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
}
