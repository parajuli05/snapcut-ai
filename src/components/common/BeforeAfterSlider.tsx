import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original',
  afterLabel = 'Transparent PNG',
  aspectClass = 'aspect-[4/3]',
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectClass?: string;
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className={`relative w-full overflow-hidden rounded-[14px] border border-sky-400/20 checkerboard-bg select-none ${aspectClass}`}>
      {/* After (Transparent PNG over checkerboard) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />

      {/* Before (Original clipped by slider position) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="h-full w-full object-contain"
          draggable={false}
        />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-slate-200 border border-slate-700">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-sky-500/20 px-2.5 py-1 text-xs font-medium text-sky-200 border border-sky-400/40">
        {afterLabel}
      </span>

      {/* Divider Line & Handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#28C7FF] shadow-[0_0_12px_#28C7FF]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#28C7FF] bg-[#060B28] text-white shadow-glow">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      {/* Accessible Range Input Overlay */}
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label="Before and after comparison slider"
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
