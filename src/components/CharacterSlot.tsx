import React, { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { CHARACTERS, getCharacterAssetPath } from '../data/prologueData';
import { CharacterExpression, CharacterId } from '../types/prologue';

interface CharacterSlotProps {
  characterId: CharacterId;
  expression: CharacterExpression;
  customSrc?: string;
  imageScaleClassName?: string;
  fixedHeightClassName?: string;
  isSpeaking?: boolean;
  isDimmed?: boolean;
  sizeClassName?: string;
}

const EXPRESSION_LABELS: Record<CharacterExpression, string> = {
  standar: 'Menyimak',
  bahagia: 'Bahagia',
  kaget: 'Kaget',
  semangat: 'Semangat',
};

export const CharacterSlot: React.FC<CharacterSlotProps> = ({
  characterId,
  expression,
  customSrc,
  imageScaleClassName = '',
  fixedHeightClassName = 'h-[230px] sm:h-[260px]',
  isSpeaking = false,
  isDimmed = false,
  sizeClassName = 'w-full',
}) => {
  const character = CHARACTERS[characterId];
  const src = customSrc || getCharacterAssetPath(characterId, expression);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const wrapperMotionClass = isSpeaking
    ? 'opacity-100 z-20 animate-gentle-bounce'
    : isDimmed
      ? 'opacity-85 z-10'
      : 'opacity-100 z-10';

  return (
    <div
      className={`flex flex-col items-center justify-end select-none transition-all duration-300 ease-out origin-bottom ${sizeClassName} ${wrapperMotionClass}`}
    >
      {/* Fixed-height character container so all sprites share the exact same floor baseline & vertical height */}
      <div
        className={`relative w-full ${fixedHeightClassName} flex items-end justify-center`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={`${character.displayName} (${EXPRESSION_LABELS[expression]})`}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(15,23,42,0.12)] ${imageScaleClassName}`}
            draggable={false}
          />
        ) : (
          /* Simple visual fallback when PNG asset is not yet placed in public/assets/characters/ */
          <div
            className={`h-full aspect-[3/4] rounded-3xl border-2 border-dashed ${character.fallbackBg} ${character.fallbackBorder} ${character.fallbackText} flex flex-col items-center justify-center p-2.5 text-center shadow-sm`}
            role="img"
            aria-label={`${character.displayName} - ${EXPRESSION_LABELS[expression]}`}
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/80 flex items-center justify-center mb-2 shadow-xs">
              <UserRound className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={2.2} />
            </div>
            <span className="font-display font-bold text-sm sm:text-base leading-tight">
              {character.displayName}
            </span>
            <span className="text-[11px] sm:text-xs font-bold opacity-80 mt-0.5">
              {EXPRESSION_LABELS[expression]}
            </span>
          </div>
        )}
      </div>

      {/* Soft oval shadow beneath the feet */}
      <div
        aria-hidden="true"
        className={`w-36 sm:w-44 max-w-[75%] h-3.5 sm:h-4 -mt-1.5 rounded-[100%] bg-emerald-950/20 blur-[3px] transition-transform duration-300 ${
          isSpeaking ? 'scale-95 opacity-25' : 'scale-100 opacity-100'
        }`}
      />
    </div>
  );
};
