import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, TimerOff } from 'lucide-react';
import { GameAssetImage } from './GameAssetImage';
import { playGameOverSound, stopGameOverSound } from '../utils/soundFx';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { voiceControl } from '../utils/voiceControl';

interface GameOverModalProps {
  levelNumber: number;
  levelLabel?: string;
  reason?: 'lives' | 'timeout';
  animalSrc: string;
  animalAlt: string;
  animalFallback: string;
  isSoundMuted?: boolean;
  onRetryLevel: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  levelNumber,
  levelLabel,
  reason = 'lives',
  animalSrc,
  animalAlt,
  animalFallback,
  isSoundMuted = false,
  onRetryLevel,
}) => {
  const isTimeout = reason === 'timeout';
  const titleText = isTimeout ? 'Yah, Waktunya Habis!' : 'Yuk, Coba Lagi!';
  const bodyText = isTimeout
    ? 'Ayo coba lebih cepat lagi!'
    : 'Jangan menyerah, ayo bantu lagi dengan lebih hati-hati!';

  useEffect(() => {
    playGameOverSound();
    return () => {
      stopGameOverSound();
    };
  }, []);

  useEffect(() => {
    return voiceControl.registerPrimaryAction(() => {
      stopGameOverSound();
      onRetryLevel();
    });
  }, [onRetryLevel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-5 bg-emerald-950/50 backdrop-blur-xs overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 23 }}
        className="relative z-10 w-full max-w-md max-h-[94dvh] overflow-x-hidden overflow-y-auto bg-white rounded-3xl border-4 border-rose-300 px-5 pt-6 pb-8 sm:px-7 sm:pt-7 sm:pb-9 text-center shadow-[0_22px_54px_rgba(15,23,42,0.3)]"
      >
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
          <VoiceControlToggleButton size="compact" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-100 text-rose-800 font-display font-bold text-xs sm:text-sm mb-2">
          {isTimeout && <TimerOff className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{levelLabel ?? `Level ${levelNumber}`}</span>
        </span>

        <h2
          id="gameover-title"
          className="font-display text-2xl sm:text-3xl font-bold text-rose-950 [text-wrap:balance] m-0"
        >
          {titleText}
        </h2>

        <div className="relative w-24 h-28 sm:w-28 sm:h-32 mx-auto my-3.5 flex items-center justify-center">
          <GameAssetImage
            src={animalSrc}
            alt={animalAlt}
            fallbackLabel={animalFallback}
            fallbackClassName="bg-rose-100 text-rose-900 border-rose-300"
            className="w-full h-full object-contain"
          />
        </div>

        <p className="text-slate-700 font-bold text-sm sm:text-base leading-relaxed max-w-xs mx-auto m-0">
          {bodyText}
        </p>

        <div className="mt-5 mb-3 flex justify-center">
          <div className="relative inline-flex justify-center">
            <button
              type="button"
              data-voice-primary="true"
              onClick={() => {
                stopGameOverSound();
                onRetryLevel();
              }}
              className="min-h-[50px] px-7 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-lg shadow-[0_5px_0_#d97706] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
            <TapHintCursor />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
