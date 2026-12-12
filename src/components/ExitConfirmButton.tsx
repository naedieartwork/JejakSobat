import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Play, X } from 'lucide-react';
import { bgMusic } from '../utils/bgMusic';
import { briefingMusic } from '../utils/briefingMusic';
import { victoryMusic } from '../utils/victoryMusic';
import { ambientAudio } from '../utils/ambientAudio';
import { stopLocalVoice } from '../utils/localVoice';
import {
  stopGameOverSound,
  stopHintGuideVoice,
  stopObstacleHitSound,
  stopObstacleWarningVoice,
  stopStepSound,
} from '../utils/soundFx';
import { playSoftChime } from '../utils/speech';

interface ExitConfirmButtonProps {
  onConfirmExit: () => void;
  onOpenChange?: (isOpen: boolean) => void;
  ariaLabel?: string;
  title?: string;
  heading?: string;
  message?: string;
  cancelLabel?: string;
  confirmLabel?: string;
}

/**
 * Stops every gameplay BGM, ambient loop, SFX, and narration track cleanly
 * (each helper pauses and resets currentTime = 0) so no audio leaks or stacks.
 */
export function stopAllGameplayAudioCleanly(): void {
  bgMusic.stop();
  briefingMusic.stop();
  victoryMusic.stop();
  ambientAudio.stop();
  stopLocalVoice();
  stopStepSound();
  stopObstacleHitSound();
  stopObstacleWarningVoice();
  stopHintGuideVoice();
  stopGameOverSound();
}

export const ExitConfirmButton: React.FC<ExitConfirmButtonProps> = ({
  onConfirmExit,
  onOpenChange,
  ariaLabel = 'Keluar ke Halaman Utama',
  title = 'Keluar ke Halaman Utama',
  heading = 'Yakin Mau Keluar?',
  message = 'Petualangan atau giliran saat ini akan dihentikan.',
  cancelLabel = 'Lanjut Bermain',
  confirmLabel = 'Keluar',
}) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const onOpenChangeRef = useRef(onOpenChange);
  const isOpenRef = useRef(false);

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const setDialogOpen = useCallback((nextOpen: boolean) => {
    if (isOpenRef.current === nextOpen) return;
    isOpenRef.current = nextOpen;
    setIsConfirmOpen(nextOpen);
    onOpenChangeRef.current?.(nextOpen);
  }, []);

  // Only clear parent overlay state on unmount if this dialog was actively open
  useEffect(() => {
    return () => {
      if (isOpenRef.current) {
        isOpenRef.current = false;
        onOpenChangeRef.current?.(false);
      }
    };
  }, []);

  const handleOpenConfirm = () => {
    playSoftChime('tap');
    setDialogOpen(true);
  };

  const handleCancelExit = useCallback(() => {
    playSoftChime('tap');
    setDialogOpen(false);
  }, [setDialogOpen]);

  const handleConfirmExit = useCallback(() => {
    stopAllGameplayAudioCleanly();
    isOpenRef.current = false;
    setIsConfirmOpen(false);
    onConfirmExit();
  }, [onConfirmExit]);

  // Escape key safely cancels and returns to gameplay
  useEffect(() => {
    if (!isConfirmOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleCancelExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isConfirmOpen, handleCancelExit]);

  return (
    <>
      <button
        type="button"
        onClick={handleOpenConfirm}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={isConfirmOpen}
        title={title}
        className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] px-2 sm:px-2.5 py-1.5 rounded-2xl bg-white/95 hover:bg-rose-50 border-2 border-rose-200 hover:border-rose-300 text-rose-700 flex items-center justify-center shadow-xs transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 shrink-0"
      >
        <X className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isConfirmOpen && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="exit-confirm-title"
                aria-describedby="exit-confirm-desc"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    handleCancelExit();
                  }
                }}
                className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-emerald-950/50 backdrop-blur-md overflow-hidden"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 12 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="relative w-full max-w-sm rounded-3xl bg-[#FFFDF7] border-4 border-amber-300 px-5 py-6 sm:px-6 sm:py-7 text-center shadow-[0_24px_60px_rgba(15,23,42,0.34)]"
                >
                  {/* Friendly Exit Badge Icon */}
                  <div className="mx-auto mb-3.5 w-16 h-16 rounded-2xl bg-rose-50 border-2 border-rose-200 flex items-center justify-center shadow-xs">
                    <LogOut
                      className="w-8 h-8 text-rose-600 stroke-[2.4]"
                      aria-hidden="true"
                    />
                  </div>

                  <h2
                    id="exit-confirm-title"
                    className="font-display text-2xl sm:text-[1.65rem] font-extrabold text-emerald-950 [text-wrap:balance] m-0 leading-tight"
                  >
                    {heading}
                  </h2>

                  <p
                    id="exit-confirm-desc"
                    className="mt-2 text-sm sm:text-base font-bold text-slate-600 leading-relaxed m-0"
                  >
                    {message}
                  </p>

                  {/* Action Buttons: Safe Primary Action ("Lanjut Bermain") + Exit ("Keluar") */}
                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      autoFocus
                      onClick={handleCancelExit}
                      className="w-full min-h-[50px] px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-extrabold text-base sm:text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
                    >
                      <Play
                        className="w-5 h-5 fill-white shrink-0"
                        aria-hidden="true"
                      />
                      <span>{cancelLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmExit}
                      className="w-full min-h-[46px] px-5 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 active:translate-y-0.5 border-2 border-rose-300 text-rose-700 font-display font-extrabold text-base flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700"
                    >
                      <LogOut className="w-4 h-4 stroke-[2.5] shrink-0" aria-hidden="true" />
                      <span>{confirmLabel}</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
