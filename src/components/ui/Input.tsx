import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-slate-200">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full rounded-[12px] border border-slate-700/80 bg-[#060B28]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#28C7FF] focus:outline-none focus:ring-2 focus:ring-[#28C7FF]/30 disabled:opacity-50',
            error && 'border-red-400/70 focus:border-red-400 focus:ring-red-400/30',
            className,
          )}
          {...props}
        />
        {error && (
          <p role="alert" className="text-xs text-[#F87171]">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';
