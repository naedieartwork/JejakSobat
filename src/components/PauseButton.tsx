import React from 'react';
import { Pause } from 'lucide-react';

interface PauseButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isPaused?: boolean;
  size?: 'compact' | 'standard';
}

export const PauseButton: React.FC<PauseButtonProps> = ({
  onClick,
  disabled = false,
  isPaused = false,
  size = 'compact',
}) => {
  const sizeClasses =
    size === 'compact'
      ? 'w-[34px] h-[34px] min-[390px]:w-[36px] min-[390px]:h-[36px] sm:w-[40px] sm:h-[40px]'
      : 'min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Jeda Permainan"
      aria-pressed={isPaused}
      title="Jeda Permainan"
      className={`${sizeClasses} rounded-full bg-white/95 hover:bg-sky-50 active:scale-95 border-2 border-sky-200 hover:border-sky-300 text-sky-900 flex items-center justify-center shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-4 focus-visible:outline-emerald-700 shrink-0`}
    >
      <Pause className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.6]" aria-hidden="true" />
    </button>
  );
};
