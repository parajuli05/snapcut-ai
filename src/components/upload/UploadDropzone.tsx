import { useRef, useState, type DragEvent } from 'react';
import { UploadCloud, FileImage, AlertCircle, XCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PROCESSING_STEPS } from '@/constants';
import { formatBytes } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import type { UploadPipelineState } from '@/features/image-processing/useBackgroundRemoval';

export function UploadDropzone({
  state,
  isBusy,
  canCancel,
  onFileSelected,
  onCancel,
  onReset,
}: {
  state: UploadPipelineState;
  isBusy: boolean;
  canCancel: boolean;
  onFileSelected: (file: File) => void;
  onCancel: () => void;
  onReset: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (isBusy) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onFileSelected(dropped);
  };

  const activeStepIdx = PROCESSING_STEPS.findIndex((s) => s.key === state.status);

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          'glass-card relative flex min-h-[300px] flex-col items-center justify-center border-2 border-dashed p-8 text-center transition-all',
          dragActive
            ? 'border-[#28C7FF] bg-sky-500/10 shadow-glow'
            : 'border-sky-400/25 hover:border-sky-400/50',
          isBusy && 'pointer-events-none opacity-90',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Choose image file to remove background"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelected(file);
            e.target.value = '';
          }}
        />

        {state.status === 'idle' || state.status === 'failed' ? (
          <>
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0EA5FF]/20 to-[#A45DFF]/20 border border-sky-400/30 text-[#28C7FF]">
              <UploadCloud className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-white">
              Drag &amp; drop your image here
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Supports JPG, JPEG, PNG, and WEBP up to 10 MB and 5000&times;5000 pixels. Output is a
              transparent PNG.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button type="button" onClick={() => inputRef.current?.click()}>
                Browse Files
              </Button>
            </div>
          </>
        ) : (
          <div className="w-full max-w-md space-y-5">
            <div className="flex items-center justify-center gap-3">
              {state.status === 'completed' ? (
                <CheckCircle2 className="h-8 w-8 text-[#34D399]" />
              ) : (
                <Loader2 className="h-8 w-8 animate-spin text-[#28C7FF]" />
              )}
              <span className="text-lg font-semibold text-white">
                {PROCESSING_STEPS.find((s) => s.key === state.status)?.label || 'Processing...'}
              </span>
            </div>

            {state.validatedMeta && (
              <div className="flex items-center justify-center gap-3 rounded-[12px] border border-slate-800 bg-[#060B28] px-4 py-2.5 text-xs text-slate-300">
                <FileImage className="h-4 w-4 text-[#28C7FF]" />
                <span className="truncate max-w-[180px]">{state.validatedMeta.file.name}</span>
                <span>&bull;</span>
                <span>
                  {state.validatedMeta.width}&times;{state.validatedMeta.height}
                </span>
                <span>&bull;</span>
                <span>{formatBytes(state.validatedMeta.sizeBytes)}</span>
              </div>
            )}

            {state.status === 'uploading' && (
              <div className="space-y-1.5">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full gradient-cta transition-all duration-150"
                    style={{ width: `${state.progress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400">Uploading directly: {state.progress}%</p>
              </div>
            )}

            <ol className="grid grid-cols-2 gap-2 text-left text-xs sm:grid-cols-3">
              {PROCESSING_STEPS.map((step, idx) => {
                const done = idx < activeStepIdx || state.status === 'completed';
                const current = idx === activeStepIdx && state.status !== 'completed';
                return (
                  <li
                    key={step.key}
                    className={cn(
                      'rounded-lg border px-2.5 py-1.5',
                      done
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                        : current
                          ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                          : 'border-slate-800 bg-slate-900/40 text-slate-500',
                    )}
                  >
                    {step.label}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      {canCancel && (
        <div className="flex justify-center">
          <Button type="button" variant="danger" size="sm" onClick={onCancel}>
            <XCircle className="h-4 w-4" />
            Cancel Upload
          </Button>
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-[14px] border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]" />
            <div>
              <p className="font-semibold">Unable to process image</p>
              <p className="mt-0.5 text-red-200/90">{state.error}</p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onReset}>
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
