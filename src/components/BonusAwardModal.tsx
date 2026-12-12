import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Sparkles, Star, Volume2 } from 'lucide-react';
import { LEVEL_BONUS_ASSETS } from '../data/levelBonusData';
import { playSoftChime } from '../utils/speech';
import { victoryMusic } from '../utils/victoryMusic';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import {
  getEffectiveNarrationScale,
  subscribeGameSettings,
} from '../utils/gameSettings';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { voiceControl } from '../utils/voiceControl';

interface BonusAwardModalProps {
  totalScore: number;
  isVoiceMuted: boolean;
  onContinueAdventure: () => void;
  badgeLabel?: string;
  title?: string;
  awardImageSrc?: string;
  awardImageAlt?: string;
  awardAudioSrc?: string;
  replayAriaLabel?: string;
  description?: string;
  continueButtonLabel?: string;
}

const AWARD_CONFETTI = [
  { left: '7%', color: 'bg-amber-400', delay: 0, duration: 3.1 },
  { left: '16%', color: 'bg-emerald-400', delay: 0.3, duration: 3.4 },
  { left: '26%', color: 'bg-sky-400', delay: 0.15, duration: 2.9 },
  { left: '38%', color: 'bg-amber-300', delay: 0.45, duration: 3.2 },
  { left: '52%', color: 'bg-rose-400', delay: 0.1, duration: 3.0 },
  { left: '65%', color: 'bg-emerald-500', delay: 0.35, duration: 3.3 },
  { left: '78%', color: 'bg-amber-400', delay: 0.2, duration: 2.8 },
  { left: '89%', color: 'bg-sky-400', delay: 0.4, duration: 3.2 },
];

const FLOATING_STARS = [
  { left: '10%', top: '16%', size: 'w-5 h-5', delay: 0 },
  { left: '86%', top: '18%', size: 'w-6 h-6', delay: 0.35 },
  { left: '14%', top: '76%', size: 'w-4 h-4', delay: 0.6 },
  { left: '88%', top: '72%', size: 'w-5 h-5', delay: 0.25 },
];

export const BonusAwardModal: React.FC<BonusAwardModalProps> = ({
  totalScore,
  isVoiceMuted,
  onContinueAdventure,
  badgeLabel = 'PENGHARGAAN RESMI',
  title = 'SELAMAT, PAHLAWAN KEBERSIHAN!',
  awardImageSrc = LEVEL_BONUS_ASSETS.pahlawanKebersihanAward,
  awardImageAlt = 'Murid mengenakan selempang lencana dan medali bersama Piagam Pahlawan Kebersihan',
  awardAudioSrc = LEVEL_BONUS_ASSETS.pahlawanKebersihanAudio,
  replayAriaLabel = 'Putar ulang ucapan selamat Pahlawan Kebersihan',
  description = 'Hebat! Kamu telah berhasil membersihkan taman dan membuang sampah pada tempatnya. Terus jaga kebersihan lingkungan di mana pun kamu berada ya!',
  continueButtonLabel = 'Lanjutkan Petualangan',
}) => {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [isNarrationSettingMuted, setIsNarrationSettingMuted] = useState(
    () => getEffectiveNarrationScale() <= 0
  );

  const isNarrationMuted = isVoiceMuted || isNarrationSettingMuted;

  useEffect(() => {
    setAudioUnavailable(false);
  }, [awardAudioSrc]);

  useEffect(() => {
    return subscribeGameSettings((settings) => {
      const nextMuted = settings.narrationMuted || settings.narrationVolume <= 0;
      setIsNarrationSettingMuted(nextMuted);
      if (nextMuted) {
        setIsAudioPlaying(false);
        victoryMusic.setDucked(false);
      }
    });
  }, []);

  const stopAwardNarration = useCallback(() => {
    stopLocalVoice();
    setIsAudioPlaying(false);
    victoryMusic.setDucked(false);
  }, []);

  const playAwardNarration = useCallback(() => {
    if (!awardAudioSrc || isNarrationMuted) {
      stopAwardNarration();
      return;
    }

    playLocalVoice(awardAudioSrc, {
      isMuted: isNarrationMuted,
      onStart: () => {
        setIsAudioPlaying(true);
        victoryMusic.setDucked(true);
      },
      onEnd: () => {
        setIsAudioPlaying(false);
        victoryMusic.setDucked(false);
      },
      onError: () => {
        setIsAudioPlaying(false);
        setAudioUnavailable(true);
        victoryMusic.setDucked(false);
      },
    });
  }, [awardAudioSrc, isNarrationMuted, stopAwardNarration]);

  useEffect(() => {
    victoryMusic.start();
  }, []);

  // Auto-play local congratulatory narration when Award Modal opens (100% local audio)
  useEffect(() => {
    if (awardAudioSrc && !isNarrationMuted) {
      const startTimer = window.setTimeout(() => {
        playAwardNarration();
      }, 180);

      return () => {
        window.clearTimeout(startTimer);
        stopAwardNarration();
      };
    }

    stopAwardNarration();
    return () => {
      stopAwardNarration();
    };
  }, [awardAudioSrc, isNarrationMuted, playAwardNarration, stopAwardNarration]);

  const handleReplayClick = () => {
    if (audioUnavailable || isNarrationMuted) return;
    playAwardNarration();
  };

  const handleContinueClick = useCallback(() => {
    stopAwardNarration();
    victoryMusic.stop();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    onContinueAdventure();
  }, [isVoiceMuted, onContinueAdventure, stopAwardNarration]);

  useEffect(() => {
    return voiceControl.registerPrimaryAction(handleContinueClick);
  }, [handleContinueClick]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bonus-award-title"
      aria-describedby="bonus-award-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-emerald-950/55 backdrop-blur-xs overflow-hidden"
    >
      {/* Gentle Confetti & Soft Twinkling Stars Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {AWARD_CONFETTI.map((piece, idx) => (
          <motion.div
            key={idx}
            initial={{ y: -24, opacity: 0, rotate: 0 }}
            animate={{
              y: ['0vh', '104vh'],
              opacity: [0, 0.9, 0.9, 0],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: piece.duration,
              delay: piece.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: piece.left }}
            className={`absolute top-0 w-3 h-4 sm:w-3.5 sm:h-5 rounded-sm ${piece.color} shadow-xs`}
          />
        ))}

        {FLOATING_STARS.map((star, idx) => (
          <motion.div
            key={idx}
            animate={{
              scale: [0.8, 1.25, 0.85],
              opacity: [0.45, 0.95, 0.45],
              rotate: [0, 16, -12, 0],
            }}
            transition={{
              duration: 2.4,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ left: star.left, top: star.top }}
            className="absolute"
          >
            <Star
              className={`${star.size} fill-amber-300 text-amber-400 drop-shadow-[0_2px_6px_rgba(245,158,11,0.45)]`}
            />
          </motion.div>
        ))}
      </div>

      {/* Award Dialog Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 23 }}
        className="relative z-10 w-full max-w-xl max-h-[94dvh] overflow-x-hidden overflow-y-auto bg-white rounded-[28px] border-4 border-amber-300 px-5 pt-5 pb-8 sm:px-7 sm:pt-6 sm:pb-9 text-center shadow-[0_24px_60px_rgba(6,78,59,0.34)] flex flex-col items-center gap-3 sm:gap-3.5"
      >
        {/* Top-Right Microphone Toggle + Speaker / Replay Narration Button */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5">
          <VoiceControlToggleButton size="compact" />
          {!audioUnavailable && (
            <button
              type="button"
              onClick={handleReplayClick}
              disabled={isNarrationMuted}
              aria-label={
                isNarrationMuted
                  ? 'Suara narasi sedang dimatikan'
                  : replayAriaLabel
              }
              title={
                isNarrationMuted
                  ? 'Suara narasi dimatikan'
                  : 'Putar ulang ucapan selamat'
              }
              className={`min-w-[44px] min-h-[44px] rounded-2xl border-2 flex items-center justify-center shadow-sm transition-all active:scale-95 focus-visible:outline-4 focus-visible:outline-emerald-700 ${
                isNarrationMuted
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : isAudioPlaying
                    ? 'bg-sky-500 border-sky-600 text-white ring-4 ring-sky-200 cursor-pointer'
                    : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800 cursor-pointer'
              }`}
            >
              <Volume2
                className={`w-5 h-5 stroke-[2.5] ${
                  isAudioPlaying ? 'scale-110' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {/* Top Celebratory Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-display font-bold text-xs sm:text-sm shadow-2xs">
          <Award className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
          <span>{badgeLabel}</span>
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
        </div>

        {/* Kid-Friendly Bold Award Title */}
        <h2
          id="bonus-award-title"
          className="font-display text-xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight [text-wrap:balance] m-0"
        >
          {title}
        </h2>

        {/* Main Official Certificate & Sash Illustration with Festive Pop-In */}
        <motion.div
          initial={{ opacity: 0, scale: 0.78, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.1 }}
          className="relative w-full max-w-[290px] sm:max-w-[340px] rounded-2xl bg-gradient-to-b from-amber-50/75 via-white to-emerald-50/60 border-2 border-amber-200/80 p-2.5 sm:p-3 flex items-center justify-center shadow-inner"
        >
          <img
            src={awardImageSrc}
            alt={awardImageAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full max-h-[28dvh] sm:max-h-[32dvh] object-contain select-none drop-shadow-[0_4px_10px_rgba(15,23,42,0.12)]"
          />
        </motion.div>

        {/* Accumulated Total Score Badge */}
        <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-300 border-2 border-amber-500 px-4 py-1.5 text-amber-950 font-display font-extrabold text-base sm:text-lg shadow-[0_3px_0_#d97706] tabular-nums">
          <Star
            className="w-5 h-5 fill-amber-500 text-amber-800 shrink-0"
            aria-hidden="true"
          />
          <span>Total Skor: {totalScore}</span>
        </div>

        {/* Appreciation Narrative */}
        <p
          id="bonus-award-desc"
          className="font-body font-bold text-sm sm:text-base text-slate-700 leading-relaxed max-w-md m-0 [text-wrap:balance]"
        >
          {description}
        </p>

        {/* Bottom Primary CTA: Continue Adventure */}
        <div className="relative inline-flex w-full sm:w-auto justify-center shrink-0 mt-1 mb-3">
          <button
            type="button"
            data-voice-primary="true"
            onClick={handleContinueClick}
            className="w-full sm:w-auto min-h-[52px] sm:min-h-[56px] px-8 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-lg sm:text-xl shadow-[0_5px_0_#047857,0_10px_20px_rgba(4,120,87,0.24)] active:shadow-[0_2px_0_#047857] flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400 transition-all whitespace-nowrap shrink-0"
          >
            <span>{continueButtonLabel}</span>
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
          </button>
          <TapHintCursor />
        </div>
      </motion.div>
    </div>
  );
};
