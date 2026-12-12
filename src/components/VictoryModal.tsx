import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { LEVEL_1_ASSETS } from '../data/level1Data';
import { AnimalSticker } from '../data/stickersData';
import { GameAssetImage } from './GameAssetImage';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import { victoryMusic } from '../utils/victoryMusic';
import {
  getEffectiveNarrationScale,
  subscribeGameSettings,
} from '../utils/gameSettings';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { voiceControl } from '../utils/voiceControl';

const DEFAULT_VICTORY_NARRATION_SRC =
  '/assets/aistudio/narasi-menang_e68e4b86.mp3';

interface VictoryModalProps {
  isVoiceMuted: boolean;
  onPlayAgain: () => void;
  levelNumber?: number;
  levelBadgeLabel?: string;
  victoryTitle?: string;
  showExtraStars?: boolean;
  happyAnimalSrc?: string;
  happyAnimalAlt?: string;
  happyAnimalFallback?: string;
  victoryAudioSrc?: string;
  totalScore?: number;
  messageContent?: React.ReactNode;
  onNextLevel?: () => void;
  nextLevelLabel?: string;
  comingSoonLabel?: string;
  comingSoonNotice?: string;
  earnedSticker?: AnimalSticker;
  isNewSticker?: boolean;
  isFlawlessRun?: boolean;
  isAchievementBadgeNewlyUnlocked?: boolean;
  onViewStickerBook?: () => void;
  primaryActionLabel?: string;
  primaryActionIcon?: React.ReactNode;
  onPrimaryAction?: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', color: 'bg-amber-400', delay: 0, duration: 2.8 },
  { left: '16%', color: 'bg-emerald-400', delay: 0.25, duration: 3.1 },
  { left: '24%', color: 'bg-rose-400', delay: 0.1, duration: 2.6 },
  { left: '34%', color: 'bg-sky-400', delay: 0.4, duration: 3.0 },
  { left: '44%', color: 'bg-orange-400', delay: 0.15, duration: 2.9 },
  { left: '54%', color: 'bg-amber-300', delay: 0.35, duration: 2.7 },
  { left: '64%', color: 'bg-emerald-500', delay: 0.05, duration: 3.2 },
  { left: '74%', color: 'bg-rose-500', delay: 0.3, duration: 2.8 },
  { left: '84%', color: 'bg-sky-500', delay: 0.2, duration: 3.1 },
  { left: '92%', color: 'bg-amber-400', delay: 0.45, duration: 2.6 },
];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isVoiceMuted,
  onPlayAgain,
  levelNumber = 1,
  levelBadgeLabel,
  victoryTitle = 'Hore! Petualangan Berhasil!',
  showExtraStars = false,
  happyAnimalSrc = LEVEL_1_ASSETS.rusaBahagia,
  happyAnimalAlt = 'Rusa Kecil Bahagia',
  happyAnimalFallback = 'Rusa Bahagia',
  victoryAudioSrc = DEFAULT_VICTORY_NARRATION_SRC,
  totalScore,
  messageContent,
  onNextLevel,
  nextLevelLabel = 'Lanjut ke Level 2',
  comingSoonLabel = 'Level 2 (Segera Hadir)',
  comingSoonNotice = 'Petualangan Level selanjutnya bersama satwa lucu lainnya sedang disiapkan!',
  earnedSticker,
  isNewSticker = true,
  isFlawlessRun = false,
  isAchievementBadgeNewlyUnlocked = false,
  onViewStickerBook,
  primaryActionLabel,
  primaryActionIcon,
  onPrimaryAction,
}) => {
  const [showComingSoonNotice, setShowComingSoonNotice] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [isNarrationSettingMuted, setIsNarrationSettingMuted] = useState(
    () => getEffectiveNarrationScale() <= 0
  );

  const effectiveVictoryAudioSrc = victoryAudioSrc?.trim() ?? '';
  const isNarrationMuted = isVoiceMuted || isNarrationSettingMuted;
  const hasLocalVictoryNarration =
    Boolean(effectiveVictoryAudioSrc) && !audioUnavailable;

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

  useEffect(() => {
    setAudioUnavailable(false);
  }, [effectiveVictoryAudioSrc]);

  const stopVictoryNarration = useCallback(() => {
    stopLocalVoice();
    setIsAudioPlaying(false);
    victoryMusic.setDucked(false);
  }, []);

  const playVictoryNarration = useCallback(() => {
    if (!effectiveVictoryAudioSrc || isNarrationMuted) {
      stopVictoryNarration();
      return;
    }

    playLocalVoice(effectiveVictoryAudioSrc, {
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
  }, [effectiveVictoryAudioSrc, isNarrationMuted, stopVictoryNarration]);

  useEffect(() => {
    victoryMusic.start();
  }, []);

  useEffect(() => {
    if (effectiveVictoryAudioSrc && !isNarrationMuted) {
      const audioTimer = window.setTimeout(() => {
        playVictoryNarration();
      }, 200);

      return () => {
        window.clearTimeout(audioTimer);
        stopVictoryNarration();
      };
    }

    stopVictoryNarration();
    return () => {
      stopVictoryNarration();
    };
  }, [
    effectiveVictoryAudioSrc,
    isNarrationMuted,
    playVictoryNarration,
    stopVictoryNarration,
  ]);

  const handleReplayNarration = () => {
    if (!hasLocalVictoryNarration || isNarrationMuted) return;
    playVictoryNarration();
  };

  useEffect(() => {
    return voiceControl.registerPrimaryAction(() => {
      stopVictoryNarration();
      victoryMusic.stop();
      if (onNextLevel) {
        onNextLevel();
      } else if (onPrimaryAction) {
        onPrimaryAction();
      } else {
        onPlayAgain();
      }
    });
  }, [onNextLevel, onPrimaryAction, onPlayAgain, stopVictoryNarration]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-emerald-950/45 backdrop-blur-xs overflow-hidden"
    >
      {/* Confetti Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {CONFETTI_PIECES.map((piece, idx) => (
          <motion.div
            key={idx}
            initial={{ y: -30, opacity: 0, rotate: 0 }}
            animate={{
              y: ['0vh', '105vh'],
              opacity: [0, 1, 1, 0],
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
      </div>

      {/* Celebration Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="relative z-10 w-full max-w-lg max-h-[94dvh] overflow-x-hidden overflow-y-auto bg-white rounded-3xl border-4 border-amber-300 px-5 pt-5 pb-8 sm:px-7 sm:pt-6 sm:pb-9 text-center shadow-[0_20px_50px_rgba(15,23,42,0.28)]"
      >
        {/* Top-Right Microphone Toggle + Speaker / Replay Victory Narration Button */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5">
          <VoiceControlToggleButton size="compact" />
          {hasLocalVictoryNarration && (
            <button
              type="button"
              onClick={handleReplayNarration}
              disabled={isNarrationMuted}
              aria-label={
                isNarrationMuted
                  ? 'Suara narasi sedang dimatikan'
                  : 'Putar ulang ucapan selamat kemenangan'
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

        {/* Title */}
        <div className="inline-flex items-center gap-1.5 text-amber-600 font-display font-bold text-sm sm:text-base mb-1">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{levelBadgeLabel ?? `Level ${levelNumber} Selesai!`}</span>
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        </div>

        <h2
          id="victory-title"
          className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 [text-wrap:balance]"
        >
          {victoryTitle}
        </h2>

        {/* Characters & Happy Animal Showcase */}
        <div className="relative flex items-end justify-center gap-2 sm:gap-4 my-3 sm:my-4">
          {showExtraStars && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {[
                { x: -120, y: -36, delay: 0, size: 'w-5 h-5' },
                { x: 118, y: -32, delay: 0.25, size: 'w-5 h-5' },
                { x: -56, y: -56, delay: 0.45, size: 'w-4 h-4' },
                { x: 58, y: -54, delay: 0.15, size: 'w-4 h-4' },
              ].map((star, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0.5, opacity: 0.35 }}
                  animate={{
                    scale: [0.8, 1.28, 0.85],
                    opacity: [0.65, 1, 0.65],
                    rotate: [0, 18, -14, 0],
                  }}
                  transition={{
                    duration: 1.8,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ transform: `translate(${star.x}px, ${star.y}px)` }}
                  className="absolute"
                >
                  <Star
                    className={`${star.size} fill-amber-300 text-amber-500 drop-shadow-[0_2px_4px_rgba(245,158,11,0.45)]`}
                  />
                </motion.div>
              ))}
            </div>
          )}

          <div className="w-20 sm:w-24 aspect-[3/4] flex items-end justify-center">
            <GameAssetImage
              src={LEVEL_1_ASSETS.guruSemangat}
              alt="Bu Guru Semangat"
              fallbackLabel="Bu Guru"
              fallbackClassName="bg-amber-100 text-amber-900 border-amber-300"
            />
          </div>

          <div className="w-24 sm:w-28 aspect-[3/4] flex items-end justify-center animate-gentle-bounce">
            <GameAssetImage
              src={happyAnimalSrc}
              alt={happyAnimalAlt}
              fallbackLabel={happyAnimalFallback}
              fallbackClassName="bg-orange-100 text-orange-900 border-orange-300"
            />
          </div>

          <div className="w-20 sm:w-24 aspect-[3/4] flex items-end justify-center">
            <GameAssetImage
              src={LEVEL_1_ASSETS.zookeeperSemangat}
              alt="Pak Naedie Semangat"
              fallbackLabel="Pak Naedie"
              fallbackClassName="bg-emerald-100 text-emerald-900 border-emerald-300"
            />
          </div>
        </div>

        {/* Message */}
        <p className="text-slate-700 font-bold text-sm sm:text-base leading-relaxed max-w-md mx-auto">
          {messageContent ?? (
            <>
              Hore! <span className="text-orange-600 font-extrabold">Rusa kecil</span> sudah mengumpulkan semua <span className="text-red-600 font-extrabold">apel</span> dan tiba di <span className="text-emerald-700 font-extrabold">Hutan Pohon Cemara</span> dengan selamat!
            </>
          )}
        </p>

        {/* Final Total Score Summary */}
        {typeof totalScore === 'number' && (
          <div className="mt-3 inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-300 border-2 border-amber-500 px-4 py-1.5 text-amber-950 font-display font-extrabold text-base sm:text-lg shadow-[0_3px_0_#d97706] tabular-nums">
            <Star
              className="w-5 h-5 fill-amber-500 text-amber-800 shrink-0"
              aria-hidden="true"
            />
            <span>Total Skor: {totalScore}</span>
          </div>
        )}

        {/* Sticker Reward Banner */}
        {earnedSticker && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              delay: 0.22,
              type: 'spring',
              stiffness: 320,
              damping: 22,
            }}
            className={`mt-3.5 mx-auto max-w-sm rounded-2xl border-2 ${earnedSticker.cardBorderClass} ${earnedSticker.cardBgClass} px-3.5 py-2.5 flex items-center gap-3 text-left shadow-sm`}
          >
            <div className="w-14 h-14 shrink-0 rounded-xl bg-white border-2 border-white ring-2 ring-amber-300 p-1 flex items-center justify-center shadow-xs">
              <GameAssetImage
                src={earnedSticker.imageSrc}
                alt={`Stiker ${earnedSticker.name}`}
                fallbackLabel={earnedSticker.fallbackLabel}
                fallbackClassName="bg-amber-100 text-amber-900 border-amber-300"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700">
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isNewSticker
                    ? 'Stiker Baru Masuk Buku Stiker!'
                    : 'Stiker Tersimpan di Buku Stiker!'}
                </span>
              </div>
              <div className="font-display font-bold text-base sm:text-lg text-emerald-950 leading-tight truncate">
                Stiker {earnedSticker.name}
              </div>
              {isFlawlessRun && (
                <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-300/90 border border-amber-500 text-amber-950 text-[10px] sm:text-[11px] font-extrabold leading-none">
                  <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Hebat! Tanpa Terkena Rintangan</span>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Newly Unlocked Badge Prestasi Banner */}
        {isAchievementBadgeNewlyUnlocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              delay: 0.34,
              type: 'spring',
              stiffness: 320,
              damping: 20,
            }}
            className="mt-2.5 mx-auto max-w-sm rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-100 via-yellow-50 to-emerald-50 px-3.5 py-2.5 flex items-center gap-2.5 text-left shadow-[0_6px_18px_rgba(217,119,6,0.2)]"
          >
            <span
              aria-hidden="true"
              className="w-10 h-10 shrink-0 rounded-xl bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow-xs"
            >
              <Award className="w-6 h-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Badge Prestasi Terbuka!</span>
              </div>
              <p className="m-0 text-xs font-bold text-emerald-950 leading-snug">
                Penjelajah Super Hati-Hati kini ada di Buku Stikermu!
              </p>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 sm:mt-5 mb-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
          <div className="relative inline-flex justify-center">
            <button
              type="button"
              onClick={() => {
                stopVictoryNarration();
                if (onPrimaryAction) {
                  onPrimaryAction();
                } else {
                  victoryMusic.stop();
                  onPlayAgain();
                }
              }}
              className="w-full sm:w-auto min-h-[50px] px-6 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-lg shadow-[0_4px_0_#d97706] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
            >
              {primaryActionIcon ?? (
                <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span>{primaryActionLabel ?? 'Main Lagi'}</span>
            </button>
            {!onNextLevel && Boolean(onPrimaryAction) && <TapHintCursor />}
          </div>

          {onNextLevel ? (
            <div className="relative inline-flex justify-center">
              <button
                type="button"
                data-voice-primary="true"
                onClick={() => {
                  stopVictoryNarration();
                  victoryMusic.stop();
                  onNextLevel();
                }}
                className="w-full sm:w-auto min-h-[50px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
              >
                <span>{nextLevelLabel}</span>
                <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              </button>
              <TapHintCursor />
            </div>
          ) : onViewStickerBook ? (
            <div className="relative inline-flex justify-center">
              <button
                type="button"
                onClick={() => {
                  stopVictoryNarration();
                  victoryMusic.stop();
                  onViewStickerBook();
                }}
                className="w-full sm:w-auto min-h-[50px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
              >
                <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Lihat Buku Stiker</span>
              </button>
              {!onPrimaryAction && <TapHintCursor />}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowComingSoonNotice((prev) => !prev)}
              className="min-h-[50px] px-5 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
            >
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{comingSoonLabel}</span>
            </button>
          )}
        </div>

        {!onNextLevel && onViewStickerBook && comingSoonNotice && (
          <p className="mt-3 text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2">
            {comingSoonNotice}
          </p>
        )}

        {!onNextLevel && !onViewStickerBook && showComingSoonNotice && (
          <p className="mt-3 text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2">
            {comingSoonNotice}
          </p>
        )}
      </motion.div>
    </div>
  );
};

