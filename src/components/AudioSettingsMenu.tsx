import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import { HelpCircle, Settings } from 'lucide-react';
import { GameSettings } from '../utils/gameSettings';
import { playSoftChime } from '../utils/speech';
import { CoverSettingsModal } from './CoverSettingsModal';
import { TutorialModal } from './TutorialModal';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';

interface AudioSettingsMenuProps {
  isVoiceMuted?: boolean;
  isMusicMuted?: boolean;
  musicVolume?: number;
  isAmbientMuted?: boolean;
  ambientVolume?: number;
  onToggleVoice?: () => void;
  onToggleMusic?: () => void;
  onMusicVolumeChange?: (nextVal: number) => void;
  onToggleAmbient?: () => void;
  onAmbientVolumeChange?: (nextVal: number) => void;
  onSettingsApplied?: (settings: GameSettings) => void;
  onOpenChange?: (isOpen: boolean) => void;
}

export const AudioSettingsMenu: React.FC<AudioSettingsMenuProps> = ({
  onSettingsApplied,
  onOpenChange,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const onOpenChangeRef = useRef(onOpenChange);
  const hasMountedRef = useRef(false);
  const isAnyOpenRef = useRef(false);

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const isAnyOverlayOpen = isSettingsOpen || isTutorialOpen;

  // Sinkronkan auto-pause gameplay hanya saat status modal Pengaturan/Tutorial berubah
  useEffect(() => {
    isAnyOpenRef.current = isAnyOverlayOpen;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (!isAnyOverlayOpen) return;
    }
    onOpenChangeRef.current?.(isAnyOverlayOpen);
  }, [isAnyOverlayOpen]);

  // Pastikan status open dibersihkan saat unmount hanya jika modal memang sedang terbuka
  useEffect(() => {
    return () => {
      if (isAnyOpenRef.current) {
        isAnyOpenRef.current = false;
        onOpenChangeRef.current?.(false);
      }
    };
  }, []);

  const handleOpenTutorial = () => {
    playSoftChime('tap');
    setIsSettingsOpen(false);
    setIsTutorialOpen(true);
  };

  const handleCloseTutorial = useCallback(() => {
    setIsTutorialOpen(false);
  }, []);

  const handleOpenSettings = () => {
    playSoftChime('tap');
    setIsTutorialOpen(false);
    setIsSettingsOpen(true);
  };

  const handleCloseSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  return (
    <div className="relative flex items-center gap-1 sm:gap-1.5">
      {/* Microphone Voice Control ON/OFF Switch in Top Header */}
      <VoiceControlToggleButton />

      {/* Tutorial / Guide Button with Auto-Pause Support during Gameplay */}
      <button
        type="button"
        onClick={handleOpenTutorial}
        aria-label="Tutorial dan Panduan Bermain"
        aria-expanded={isTutorialOpen}
        aria-haspopup="dialog"
        title="Tutorial & Panduan Bermain"
        className={`min-h-[40px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] px-2 sm:px-2.5 py-1.5 rounded-2xl border-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 shadow-xs ${
          isTutorialOpen
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-white/95 hover:bg-amber-50 border-amber-300 text-amber-800'
        }`}
      >
        <HelpCircle
          className="w-5 h-5 text-amber-600 stroke-[2.4] shrink-0"
          aria-hidden="true"
        />
      </button>

      <button
        type="button"
        onClick={handleOpenSettings}
        aria-label="Pengaturan"
        aria-expanded={isSettingsOpen}
        aria-haspopup="dialog"
        title="Pengaturan"
        className={`min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 py-1.5 rounded-2xl border-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 shadow-xs ${
          isSettingsOpen
            ? 'bg-sky-100 border-sky-400 text-sky-950'
            : 'bg-white/95 hover:bg-sky-50 border-sky-200 text-sky-900'
        }`}
      >
        <Settings
          className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
            isSettingsOpen ? 'rotate-45' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Single Source of Truth: Gunakan modal Pengaturan & Tutorial yang sama persis dengan Cover Game */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <AnimatePresence>
              {isSettingsOpen && (
                <CoverSettingsModal
                  onClose={handleCloseSettings}
                  onAudioSettingsApplied={onSettingsApplied}
                />
              )}
            </AnimatePresence>
            <AnimatePresence>
              {isTutorialOpen && (
                <TutorialModal onClose={handleCloseTutorial} />
              )}
            </AnimatePresence>
          </>,
          document.body
        )}
    </div>
  );
};
