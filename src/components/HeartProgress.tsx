/*
Noir Romance / Glassmorphism
- Heart-shaped quiz progress indicator
*/

import { cn } from "@/lib/utils";

export function HeartProgress({ progress, className }: { progress: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, progress));

  return (
    <div className={cn("relative mx-auto w-[140px] h-[130px] sm:w-[160px] sm:h-[148px]", className)}>
      <svg viewBox="0 0 100 92" className="h-full w-full drop-shadow-[0_8px_24px_oklch(0.72_0.19_12/35%)]">
        <defs>
          <clipPath id="heart-clip">
            <path d="M50 88 C20 62 2 44 2 26 C2 12 14 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C86 2 98 12 98 26 C98 44 80 62 50 88 Z" />
          </clipPath>
        </defs>
        <path
          d="M50 88 C20 62 2 44 2 26 C2 12 14 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C86 2 98 12 98 26 C98 44 80 62 50 88 Z"
          fill="oklch(0.2 0.03 350 / 55%)"
          stroke="oklch(0.72 0.19 12 / 45%)"
          strokeWidth="2"
        />
        <rect
          x="0"
          y={92 - (92 * pct) / 100}
          width="100"
          height={(92 * pct) / 100}
          fill="url(#heart-fill)"
          clipPath="url(#heart-clip)"
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="heart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.78 0.2 12)" />
            <stop offset="100%" stopColor="oklch(0.62 0.22 350)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-[15px] sm:text-[17px] font-extrabold text-white">
        {Math.round(pct)}%
      </div>
    </div>
  );
}
