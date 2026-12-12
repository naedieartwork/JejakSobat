import React from 'react';

interface HintToolButtonProps {
  hintsRemaining: number;
  maxHints?: number;
  isHintActive?: boolean;
  disabled?: boolean;
  onUseHint: () => void;
}

export const HintToolButton: React.FC<HintToolButtonProps> = ({
  hintsRemaining,
  maxHints = 3,
  isHintActive = false,
  disabled = false,
  onUseHint,
}) => {
  const isOut = hintsRemaining <= 0;
  const isButtonDisabled = disabled || isOut || isHintActive;

  return (
    <button
      type="button"
      disabled={isButtonDisabled}
      onClick={onUseHint}
      aria-label={
        isOut
          ? 'Bantuan petunjuk sudah habis'
          : `Bantuan Petunjuk, tersisa ${hintsRemaining} dari ${maxHints} kali`
      }
      title={
        isOut
          ? `Petunjuk habis (maksimal ${maxHints}× per level)`
          : `Bantuan Petunjuk (${hintsRemaining}/${maxHints} tersisa)`
      }
      className={`group flex flex-col items-center justify-center gap-1 px-2 py-1.5 sm:px-2.5 rounded-2xl backdrop-blur-md focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all duration-150 shrink-0 ${
        isHintActive
          ? 'bg-sky-100/90 shadow-[0_0_18px_rgba(56,189,248,0.6)] scale-[1.03]'
          : isOut
            ? 'bg-white/55 opacity-65 shadow-xs'
            : 'bg-white/75 hover:bg-white/90 shadow-[0_6px_18px_rgba(6,78,59,0.16)] hover:shadow-[0_8px_22px_rgba(14,165,233,0.3)]'
      } ${
        isButtonDisabled
          ? 'cursor-not-allowed'
          : 'cursor-pointer hover:scale-[1.03] active:scale-95'
      }`}
    >
      {/* Top Row: Murid Explorer Avatar + Remaining Hint Counter */}
      <div className="inline-flex items-center justify-center gap-1 sm:gap-1.5">
        <div
          className={`level-avatar-circle w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
            isOut ? 'bg-slate-200' : 'bg-emerald-50 shadow-xs'
          }`}
        >
          <img
            src="/assets/ui/avatar-murid.png"
            alt="Murid Penjelajah"
            referrerPolicy="no-referrer"
            draggable={false}
            className={`w-full h-full object-cover ${
              isOut ? 'grayscale opacity-75' : ''
            }`}
          />
        </div>

        <span
          aria-hidden="true"
          className={`level-avatar-badge w-5 h-5 sm:w-6 sm:h-6 rounded-full font-display font-extrabold text-[11px] sm:text-xs flex items-center justify-center tabular-nums shrink-0 ${
            isOut
              ? 'bg-slate-200 text-slate-600'
              : 'bg-amber-400 text-amber-950'
          }`}
        >
          {hintsRemaining}
        </span>
      </div>

      {/* High-Contrast Bold Uppercase Label Inside Unified Container */}
      <span
        className={`font-display font-bold uppercase tracking-wide text-[9px] sm:text-[10px] leading-none whitespace-nowrap ${
          isOut ? 'text-slate-500' : 'text-slate-800'
        }`}
      >
        PETUNJUK
      </span>
    </button>
  );
};
