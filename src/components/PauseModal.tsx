import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { GameAssetImage } from './GameAssetImage';

interface PauseModalProps {
  levelNumber: number;
  levelLabel?: string;
  characterSrc: string;
  characterAlt: string;
  characterFallback: string;
  onResume: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  levelNumber,
  levelLabel,
  characterSrc,
  characterAlt,
  characterFallback,
  onResume,
}) => {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-5 bg-emerald-950/42 backdrop-blur-lg overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 52, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 36, scale: 0.95 }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 24,
          mass: 0.9,
        }}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] bg-white/78 backdrop-blur-2xl border-2 border-white/85 ring-4 ring-sky-200/70 px-5 py-6 sm:px-7 sm:py-7 text-center shadow-[0_24px_60px_rgba(15,23,42,0.26),inset_0_1px_1px_rgba(255,255,255,0.95)]"
      >
        {/* Soft glassmorphism sheen & pastel ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/60 via-sky-50/25 to-emerald-50/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-14 w-44 h-44 rounded-full bg-sky-300/25 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-14 w-44 h-44 rounded-full bg-emerald-300/25 blur-2xl"
        />

        <div className="relative z-10">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06, ease: 'easeOut' }}
            className="inline-flex items-center px-3.5 py-1 rounded-full bg-sky-100/85 backdrop-blur-sm border border-white/80 text-sky-900 font-display font-bold text-xs sm:text-sm mb-2 shadow-2xs"
          >
            {levelLabel ?? `Level ${levelNumber}`}
          </motion.span>

          <motion.h2
            id="pause-modal-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.1, ease: 'easeOut' }}
            className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 [text-wrap:balance] m-0"
          >
            Istirahat Dulu
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.36, delay: 0.14, ease: 'easeOut' }}
            className="w-28 h-32 sm:w-32 sm:h-36 mx-auto my-4 flex items-center justify-center"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-full h-full flex items-center justify-center"
            >
              <GameAssetImage
                src={characterSrc}
                alt={characterAlt}
                fallbackLabel={characterFallback}
                fallbackClassName="bg-amber-100 text-amber-900 border-amber-300"
                className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.16)]"
              />
            </motion.div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.18, ease: 'easeOut' }}
            className="text-slate-700 font-bold text-base sm:text-lg leading-relaxed max-w-xs mx-auto m-0"
          >
            Tunggu ya, istirahat sebentar
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.22, ease: 'easeOut' }}
            className="mt-6 flex justify-center"
          >
            <button
              type="button"
              onClick={onResume}
              className="min-h-[52px] px-6 sm:px-7 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-base sm:text-lg shadow-[0_5px_0_#047857,0_10px_24px_rgba(16,185,129,0.28)] flex items-center justify-center gap-2 cursor-pointer transition-colors focus-visible:outline-4 focus-visible:outline-amber-400 whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-white shrink-0" aria-hidden="true" />
              <span>Lanjutkan Petualangan</span>
            </button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};
