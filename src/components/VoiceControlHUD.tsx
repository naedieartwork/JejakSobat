import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MicOff, X } from 'lucide-react';
import {
  voiceControl,
  VoiceControlSnapshot,
} from '../utils/voiceControl';

export const VoiceControlHUD: React.FC = () => {
  const [snapshot, setSnapshot] = useState<VoiceControlSnapshot>(() =>
    voiceControl.getSnapshot()
  );

  useEffect(() => {
    return voiceControl.subscribe(setSnapshot);
  }, []);

  const { activeBadge, activeToast } = snapshot;

  return (
    <>
      {/* 1. Recognized Voice Command Badge in Corner ("🎙️ Atas!", "🎙️ Bawah!", "🎙️ Kanan!", "🎙️ Kiri!", "🎙️ Oke!") */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[120] flex flex-col items-end"
      >
        <AnimatePresence mode="wait">
          {activeBadge && (
            <motion.div
              key={`voice-badge-${activeBadge.id}`}
              initial={{ opacity: 0, scale: 0.72, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 10 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 text-white border-3 border-white shadow-[0_6px_0_#065f46,0_14px_28px_rgba(6,78,59,0.38)] font-display font-extrabold text-base sm:text-xl tracking-wide flex items-center gap-2"
            >
              <span>{activeBadge.label}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Offline / Unsupported / Permission Denied Toast Notification */}
      <div
        aria-live="assertive"
        className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-[130] w-full max-w-md px-3 flex justify-center"
      >
        <AnimatePresence>
          {activeToast && (
            <motion.div
              key={`voice-toast-${activeToast.id}`}
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 340, damping: 24 }}
              className="pointer-events-auto w-full bg-amber-50 border-3 border-amber-400 text-amber-950 rounded-2xl px-4 py-3 shadow-[0_12px_30px_rgba(15,23,42,0.25)] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-200 border border-amber-400 text-amber-900 flex items-center justify-center shrink-0">
                  <MicOff className="w-5 h-5 stroke-[2.4]" aria-hidden="true" />
                </div>
                <p className="font-body font-extrabold text-xs sm:text-sm text-amber-950 leading-snug m-0">
                  {activeToast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => voiceControl.dismissToast()}
                aria-label="Tutup pemberitahuan"
                className="w-7 h-7 rounded-lg bg-amber-200/70 hover:bg-amber-300/80 text-amber-900 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
