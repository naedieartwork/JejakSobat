import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, RefreshCw, Volume2, X } from 'lucide-react';
import {
  ANIMAL_LABELS,
  FUN_FACT_SPEAKERS,
  FunFactAnimal,
  FunFactSpeaker,
} from '../data/funFactsData';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import { bgMusic } from '../utils/bgMusic';

interface FunFactModalProps {
  speaker: FunFactSpeaker;
  animal: FunFactAnimal;
  factText: string;
  factIndex: number;
  totalFacts: number;
  isVoiceMuted: boolean;
  audioSrc?: string;
  onNextFact: () => void;
  onClose: () => void;
}

export const FunFactModal: React.FC<FunFactModalProps> = ({
  speaker,
  animal,
  factText,
  factIndex,
  totalFacts,
  isVoiceMuted,
  audioSrc,
  onNextFact,
  onClose,
}) => {
  const meta = FUN_FACT_SPEAKERS[speaker];
  const animalLabel = ANIMAL_LABELS[animal];
  const [audioUnavailable, setAudioUnavailable] = useState(false);

  const hasLocalAudio = Boolean(audioSrc) && !audioUnavailable;

  const handleClose = useCallback(() => {
    stopLocalVoice();
    bgMusic.setDucked(false);
    onClose();
  }, [onClose]);

  const handleNextFact = useCallback(() => {
    stopLocalVoice();
    bgMusic.setDucked(false);
    onNextFact();
  }, [onNextFact]);

  const triggerNarration = useCallback(() => {
    if (!audioSrc || isVoiceMuted) {
      stopLocalVoice();
      bgMusic.setDucked(false);
      return;
    }

    playLocalVoice(audioSrc, {
      isMuted: isVoiceMuted,
      onStart: () => bgMusic.setDucked(true),
      onEnd: () => bgMusic.setDucked(false),
      onError: () => {
        setAudioUnavailable(true);
        bgMusic.setDucked(false);
      },
    });
  }, [audioSrc, isVoiceMuted]);

  useEffect(() => {
    setAudioUnavailable(false);
  }, [audioSrc]);

  useEffect(() => {
    if (audioSrc && !isVoiceMuted) {
      triggerNarration();
    } else {
      stopLocalVoice();
      bgMusic.setDucked(false);
    }

    return () => {
      stopLocalVoice();
      bgMusic.setDucked(false);
    };
  }, [audioSrc, factText, speaker, isVoiceMuted, triggerNarration]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="funfact-speaker-title"
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-5 bg-emerald-950/45 backdrop-blur-xs"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 12 }}
        transition={{ type: 'spring', stiffness: 330, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md bg-white rounded-3xl border-4 ${meta.accentBorder} px-4 pt-5 pb-5 sm:px-6 sm:pt-6 sm:pb-6 shadow-[0_20px_50px_rgba(15,23,42,0.28)]`}
      >
        {/* Top-Right Close Button (✕) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup Fun Fact"
          className="absolute top-3 right-3 min-w-[40px] min-h-[40px] rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700"
        >
          <X className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
        </button>

        {/* Speaker Header */}
        <div className="flex items-center gap-3.5 pr-10">
          <div
            className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden border-3 ${meta.accentBorder} ${meta.accentBg} shrink-0 shadow-sm`}
          >
            <img
              src={meta.avatarSrc}
              alt={meta.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col items-start gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                id="funfact-speaker-title"
                className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full font-display font-bold text-xs sm:text-sm ${meta.accentBadge}`}
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{meta.name}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px] sm:text-xs">
                {animalLabel}
              </span>
            </div>
            <span className="text-xs font-extrabold text-slate-500">
              {meta.roleTitle} • Info {factIndex + 1}/{totalFacts}
            </span>
          </div>
        </div>

        {/* Fun Fact Card Body */}
        <div
          className={`mt-4 rounded-2xl border-2 ${meta.accentBorder} ${meta.accentBg} px-4 py-3.5 sm:px-5 sm:py-4`}
        >
          <p className="text-slate-800 font-bold text-base sm:text-lg leading-relaxed m-0">
            {factText}
          </p>
        </div>

        {/* Bottom Actions: Single Horizontal Row (hide audio button if no local file exists) */}
        <div className="mt-4 flex flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
          {hasLocalAudio && (
            <button
              type="button"
              disabled={isVoiceMuted}
              onClick={triggerNarration}
              className="min-h-[42px] px-2.5 sm:px-3.5 py-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-sky-900 font-bold text-[11px] sm:text-xs inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Volume2
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
                aria-hidden="true"
              />
              <span>Dengar Suara</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNextFact}
            className="min-h-[42px] px-3 sm:px-4 py-2 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-colors"
          >
            <RefreshCw
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
              aria-hidden="true"
            />
            <span>Info Lain</span>
          </button>

          <button
            type="button"
            onClick={handleClose}
            className={`min-h-[42px] px-4 sm:px-6 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center whitespace-nowrap shrink-0 active:translate-y-0.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all ${meta.buttonBg}`}
          >
            <span>Paham</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
