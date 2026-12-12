import React from 'react';
import { Timer } from 'lucide-react';

interface LevelTimerBarProps {
  remainingMs: number;
  totalSeconds: number;
  isPaused?: boolean;
}

export const getLevelTimeLimitSeconds = (levelNumber: number): number => {
  return levelNumber === 1 ? 120 : 80;
};

export const LevelTimerBar: React.FC<LevelTimerBarProps> = ({
  remainingMs,
  totalSeconds,
  isPaused = false,
}) => {
  const totalMs = Math.max(1000, totalSeconds * 1000);
  const clampedMs = Math.max(0, Math.min(totalMs, remainingMs));
  const percent = (clampedMs / totalMs) * 100;
  const displaySeconds = Math.ceil(clampedMs / 1000);

  const isLow = percent < 20;
  const isMedium = !isLow && percent < 50;

  const containerColors = isLow
    ? 'border-rose-400 bg-rose-50/95'
    : isMedium
      ? 'border-amber-400 bg-amber-50/95'
      : 'border-emerald-300 bg-white/95';

  const textColors = isLow
    ? 'text-rose-700'
    : isMedium
      ? 'text-amber-800'
      : 'text-emerald-800';

  const barColor = isLow
    ? 'bg-rose-500'
    : isMedium
      ? 'bg-amber-400'
      : 'bg-emerald-500';

  return (
    <div
      role="timer"
      aria-label={`Sisa waktu: ${displaySeconds} detik`}
      className={`min-h-[40px] sm:min-h-[44px] px-2 sm:px-3 py-1 rounded-2xl border-2 shadow-xs flex flex-col justify-center gap-1 min-w-[64px] sm:min-w-[138px] md:min-w-[162px] flex-1 max-w-[155px] sm:max-w-[210px] transition-colors duration-300 ${containerColors}`}
    >
      <div className={`flex items-center justify-between gap-1 leading-none ${textColors}`}>
        <span className="inline-flex items-center gap-1 min-w-0">
          <Timer
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
              isLow && displaySeconds > 0 && !isPaused ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline font-display font-bold text-xs">
            Waktu
          </span>
        </span>
        <span className="font-display font-extrabold text-xs sm:text-sm tabular-nums whitespace-nowrap">
          {displaySeconds}s
        </span>
      </div>

      <div
        aria-hidden="true"
        className="w-full h-2 sm:h-2.5 rounded-full bg-slate-200/90 overflow-hidden border border-slate-300/60"
      >
        <div
          style={{ width: `${percent}%` }}
          className={`h-full rounded-full transition-[width,background-color] duration-150 ease-linear ${barColor}`}
        />
      </div>
    </div>
  );
};
