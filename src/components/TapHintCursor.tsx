import React from 'react';

export const HAND_CURSOR_ASSET_SRC =
  '/assets/aistudio/hand-cursor_7f001ccf.png';

interface TapHintCursorProps {
  /** Optional extra positioning/sizing override classes */
  className?: string;
}

/**
 * Floating Kawaii hand tap-hint cursor with synchronized press motion and
 * luminous touch ripple ring at the index fingertip.
 * Strictly pointer-events-none so child taps pass straight through to the button.
 */
export const TapHintCursor: React.FC<TapHintCursorProps> = ({
  className = '',
}) => {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -bottom-6 -right-3.5 sm:-bottom-7 sm:-right-4 z-30 w-12 h-12 sm:w-[54px] sm:h-[54px] ${className}`}
    >
      {/* Expanding touch ripple rings centered right at the index fingertip press point */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] left-[3px] w-7 h-7 sm:w-8 sm:h-8 rounded-full border-[3px] border-amber-200 bg-white/35 shadow-[0_0_12px_rgba(254,240,138,0.9)] animate-tap-hint-ripple"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] left-[3px] w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white/90 animate-tap-hint-ripple-delayed"
      />

      {/* Kawaii Chibi Hand Cursor Graphic */}
      <img
        src={HAND_CURSOR_ASSET_SRC}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        className="pointer-events-none select-none relative z-10 w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(74,34,16,0.34)] animate-tap-hint-hand"
      />
    </span>
  );
};
