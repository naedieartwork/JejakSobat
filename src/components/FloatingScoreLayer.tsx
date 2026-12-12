import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, X } from 'lucide-react';
import { GridCoord } from '../data/level1Data';
import {
  voiceControl,
  VoiceControlSnapshot,
} from '../utils/voiceControl';

export interface FloatingScoreItem {
  id: number;
  coord: GridCoord;
  points?: number;
  label?: string;
}

interface FloatingScoreLayerProps {
  items: FloatingScoreItem[];
  gridSize: number;
}

export const FloatingScoreLayer: React.FC<FloatingScoreLayerProps> = ({
  items,
  gridSize,
}) => {
  const cellSizePercent = 100 / gridSize;
  const [voiceSnap, setVoiceSnap] = useState<VoiceControlSnapshot>(() =>
    voiceControl.getSnapshot()
  );

  useEffect(() => {
    return voiceControl.subscribe(setVoiceSnap);
  }, []);

  const showVoiceTip =
    voiceSnap.showMazeVoiceTip && voiceSnap.isAllowedByControlMode;

  return (
    <div className="pointer-events-none absolute inset-2 sm:inset-2.5 z-50 overflow-visible">
      {/* One-Time 'Tips Suara' Guide at Top-Left Corner of the Maze Board */}
      <AnimatePresence>
        {showVoiceTip && (
          <motion.div
            key="maze-voice-tip-banner"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, scale: 0.82, x: -10, y: -8 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="pointer-events-auto absolute top-0.5 left-0.5 sm:top-1 sm:left-1 z-50 max-w-[92%] sm:max-w-xs bg-[#FFFDF5]/96 backdrop-blur-md border-[2.5px] border-[#4A2210] rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-[0_4px_0_rgba(74,34,16,0.28),0_12px_24px_rgba(6,78,59,0.28)] flex items-center gap-2 sm:gap-2.5"
          >
            {/* Small Animated Microphone Icon */}
            <button
              type="button"
              onClick={() => {
                if (!voiceSnap.isEnabled) {
                  voiceControl.enable();
                }
              }}
              title={
                voiceSnap.isEnabled
                  ? 'Mikrofon Aktif Mendengarkan'
                  : 'Ketuk untuk mengaktifkan Mikrofon'
              }
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-[#4A2210] text-white flex items-center justify-center shrink-0 shadow-[0_2px_0_#4A2210] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-xl bg-emerald-400 animate-ping opacity-40"
                style={{ animationDuration: '1.6s' }}
              />
              <motion.div
                animate={{ scale: [1, 1.16, 1], rotate: [0, -6, 6, 0] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative z-10 flex items-center justify-center"
              >
                <Mic className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.6]" aria-hidden="true" />
              </motion.div>
            </button>

            {/* Short Voice Guide Text for Children */}
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-1.5">
                <span className="inline-block px-1.5 py-0.2 rounded-md bg-amber-300 border border-[#4A2210]/40 font-display font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wide text-[#4A2210] leading-tight">
                  Tips Suara
                </span>
                {/* Mini animated sound bars */}
                <span
                  aria-hidden="true"
                  className="inline-flex items-end gap-0.5 h-2.5"
                >
                  <motion.span
                    animate={{ height: ['35%', '100%', '45%'] }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                    className="w-0.5 bg-emerald-600 rounded-full"
                  />
                  <motion.span
                    animate={{ height: ['90%', '40%', '100%'] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    className="w-0.5 bg-emerald-500 rounded-full"
                  />
                  <motion.span
                    animate={{ height: ['45%', '95%', '35%'] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="w-0.5 bg-emerald-600 rounded-full"
                  />
                </span>
              </div>
              <p className="font-display font-extrabold text-[11px] sm:text-xs text-[#4A2210] leading-snug mt-0.5 mb-0">
                Katakan:{' '}
                <span className="text-emerald-700">
                  Atas, Bawah, Kiri, atau Kanan!
                </span>
              </p>
            </div>

            {/* Dismiss Button */}
            <button
              type="button"
              onClick={() => voiceControl.dismissMazeVoiceTip()}
              aria-label="Tutup Tips Suara"
              className="w-6 h-6 rounded-lg bg-amber-100 hover:bg-amber-200 border border-[#4A2210]/30 text-[#4A2210] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5 stroke-[2.6]" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating +10 / -2 Score Popups */}
      <AnimatePresence>
        {items.map((item) => {
          const pts = item.points ?? 10;
          const isNegative = pts < 0;
          const displayText =
            item.label ?? (isNegative ? `${pts}` : `+${pts}`);

          return (
            <motion.div
              key={item.id}
              aria-hidden="true"
              initial={{ opacity: 0, y: 6, scale: 0.65 }}
              animate={{
                opacity: [0, 1, 1, 0],
                y: [6, -14, -32, -46],
                scale: [0.65, 1.18, 1.04, 0.92],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.0,
                times: [0, 0.18, 0.68, 1],
                ease: 'easeOut',
              }}
              style={{
                left: `${item.coord.col * cellSizePercent}%`,
                top: `${item.coord.row * cellSizePercent}%`,
                width: `${cellSizePercent}%`,
                height: `${cellSizePercent}%`,
              }}
              className="absolute flex items-center justify-center"
            >
              <span
                className={`font-display font-extrabold text-xl sm:text-2xl md:text-3xl select-none tracking-tight ${
                  isNegative ? 'text-rose-300' : 'text-yellow-300'
                }`}
                style={{
                  WebkitTextStroke: isNegative ? '2px #881337' : '2px #451a03',
                  paintOrder: 'stroke fill',
                  textShadow: isNegative
                    ? '0 2px 0 #881337, 0 4px 10px rgba(136, 19, 55, 0.45)'
                    : '0 2px 0 #451a03, 0 4px 10px rgba(69, 26, 3, 0.45)',
                }}
              >
                {displayText}
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
