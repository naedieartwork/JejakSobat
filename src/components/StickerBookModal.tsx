import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  ANIMAL_STICKERS,
  AnimalSticker,
  hasUnlockedAchievementBadge,
  StickerId,
} from '../data/stickersData';
import { GameAssetImage } from './GameAssetImage';
import { playAppleCollectSound } from '../utils/soundFx';
import { playSoftChime } from '../utils/speech';

interface StickerBookModalProps {
  unlockedStickerIds: StickerId[];
  flawlessStickerIds?: StickerId[];
  onClose: () => void;
}

const AchievementBadgeEmblem: React.FC<{ unlocked: boolean }> = ({
  unlocked,
}) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    aria-hidden="true"
    className={`w-20 h-20 sm:w-24 sm:h-24 shrink-0 transition-all duration-300 ${
      unlocked
        ? 'drop-shadow-[0_6px_14px_rgba(217,119,6,0.38)]'
        : 'grayscale opacity-50'
    }`}
  >
    {/* Ribbon tails */}
    <path
      d="M32 66L23 89L37 83L44 92L48 70Z"
      fill={unlocked ? '#EF4444' : '#94A3B8'}
      stroke={unlocked ? '#7F1D1D' : '#475569'}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M64 66L73 89L59 83L52 92L48 70Z"
      fill={unlocked ? '#DC2626' : '#64748B'}
      stroke={unlocked ? '#7F1D1D' : '#475569'}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Emerald laurel leaves framing the crest */}
    <path
      d="M19 52C14 43 15 31 23 23C24 30 22 39 24 47"
      fill={unlocked ? '#34D399' : '#CBD5E1'}
      stroke={unlocked ? '#065F46' : '#64748B'}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M77 52C82 43 81 31 73 23C72 30 74 39 72 47"
      fill={unlocked ? '#34D399' : '#CBD5E1'}
      stroke={unlocked ? '#065F46' : '#64748B'}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Outer scalloped golden shield / medal rim */}
    <path
      d="M48 9L67 16C70.5 17.3 73 20.6 73 24.4V44.5C73 58.6 62.7 70.6 48 75.5C33.3 70.6 23 58.6 23 44.5V24.4C23 20.6 25.5 17.3 29 16L48 9Z"
      fill={unlocked ? '#FBBF24' : '#E2E8F0'}
      stroke={unlocked ? '#78350F' : '#475569'}
      strokeWidth="3"
      strokeLinejoin="round"
    />

    {/* Inner glowing shield body */}
    <path
      d="M48 15.5L63.2 21.1C65.5 22 67 24.2 67 26.6V44C67 54.8 59.1 64.2 48 68.4C36.9 64.2 29 54.8 29 44V26.6C29 24.2 30.5 22 32.8 21.1L48 15.5Z"
      fill={unlocked ? '#FEF3C7' : '#F1F5F9'}
      stroke={unlocked ? '#F59E0B' : '#94A3B8'}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />

    {/* Center radiant star */}
    <path
      d="M48 24.5L52.8 34.4L63.7 35.9L55.8 43.6L57.7 54.5L48 49.3L38.3 54.5L40.2 43.6L32.3 35.9L43.2 34.4L48 24.5Z"
      fill={unlocked ? '#F59E0B' : '#CBD5E1'}
      stroke={unlocked ? '#92400E' : '#64748B'}
      strokeWidth="2.3"
      strokeLinejoin="round"
    />

    {/* Cute shine highlight inside star */}
    {unlocked && (
      <path
        d="M48 29.8L50.5 35.2L46.2 36.6L48 29.8Z"
        fill="#FEF08A"
      />
    )}

    {/* Tiny sparkles on top when unlocked */}
    {unlocked && (
      <>
        <circle cx="20" cy="16" r="2.6" fill="#F59E0B" />
        <circle cx="77" cy="15" r="2.2" fill="#FBBF24" />
        <circle cx="48" cy="4.2" r="2.2" fill="#F59E0B" />
      </>
    )}
  </svg>
);

export const StickerBookModal: React.FC<StickerBookModalProps> = ({
  unlockedStickerIds,
  flawlessStickerIds = [],
  onClose,
}) => {
  const [bouncingStickerId, setBouncingStickerId] = useState<StickerId | null>(
    null
  );
  const [isBadgeBouncing, setIsBadgeBouncing] = useState(false);

  const unlockedCount = unlockedStickerIds.length;
  const totalStickers = ANIMAL_STICKERS.length;
  const isAlbumComplete = unlockedCount === totalStickers;

  const flawlessSet = new Set<StickerId>(flawlessStickerIds);
  const flawlessCount = ANIMAL_STICKERS.filter((s) =>
    flawlessSet.has(s.id)
  ).length;
  const isAchievementBadgeUnlocked =
    hasUnlockedAchievementBadge(flawlessStickerIds);
  const flawlessPercent = Math.round((flawlessCount / totalStickers) * 100);

  const handleTapSticker = (sticker: AnimalSticker, isUnlocked: boolean) => {
    if (!isUnlocked) {
      playSoftChime('tap');
      return;
    }
    playAppleCollectSound();
    setBouncingStickerId(sticker.id);
    window.setTimeout(() => {
      setBouncingStickerId((prev) => (prev === sticker.id ? null : prev));
    }, 650);
  };

  const handleTapAchievementBadge = () => {
    if (!isAchievementBadgeUnlocked) {
      playSoftChime('tap');
      return;
    }
    playAppleCollectSound();
    setIsBadgeBouncing(true);
    window.setTimeout(() => {
      setIsBadgeBouncing(false);
    }, 750);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sticker-book-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-emerald-950/55 backdrop-blur-md overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="relative z-10 w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-[#FFFDF7] rounded-3xl border-4 border-amber-300 px-4 py-5 sm:px-7 sm:py-6 shadow-[0_24px_60px_rgba(15,23,42,0.34)]"
      >
        {/* Top Close Button */}
        <button
          type="button"
          onClick={() => {
            playSoftChime('tap');
            onClose();
          }}
          aria-label="Tutup Buku Stiker"
          title="Tutup Buku Stiker"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 min-h-[44px] min-w-[44px] rounded-2xl bg-white hover:bg-rose-50 border-2 border-amber-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 flex items-center justify-center shadow-xs transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700"
        >
          <X className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
        </button>

        {/* Book Header */}
        <div className="text-center pr-10 sm:pr-0">
          <div className="inline-flex items-center justify-center gap-2 text-amber-700 font-display font-bold text-sm sm:text-base mb-1">
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Koleksi Hadiah</span>
          </div>

          <h2
            id="sticker-book-title"
            className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 [text-wrap:balance] m-0"
          >
            Buku Stiker Satwa
          </h2>

          <p className="mt-1.5 text-slate-600 font-bold text-xs sm:text-sm max-w-md mx-auto">
            {isAlbumComplete
              ? 'Hebat sekali! Semua stiker satwa sudah lengkap terkumpul!'
              : `Selesaikan setiap level untuk mengumpulkan semua stiker (${unlockedCount} dari ${totalStickers} terkumpul).`}
          </p>
        </div>

        {/* Badge Prestasi Showcase (All 9 Levels Without Hitting Any Obstacle) */}
        <motion.button
          type="button"
          onClick={handleTapAchievementBadge}
          whileHover={isAchievementBadgeUnlocked ? { y: -2, scale: 1.01 } : undefined}
          whileTap={{ scale: 0.985 }}
          animate={
            isBadgeBouncing
              ? {
                  rotate: [0, -2.5, 2.5, -1.5, 1.5, 0],
                  scale: [1, 1.03, 1.01, 1.025, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 0.6 }}
          aria-label={
            isAchievementBadgeUnlocked
              ? 'Badge Prestasi Penjelajah Super Hati-Hati sudah terbuka! Semua 9 level selesai tanpa terkena rintangan.'
              : `Badge Prestasi Penjelajah Super Hati-Hati masih terkunci, progres ${flawlessCount} dari ${totalStickers} level tanpa terkena rintangan.`
          }
          className={`mt-4 w-full relative overflow-hidden rounded-3xl p-4 sm:p-5 text-left transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 ${
            isAchievementBadgeUnlocked
              ? 'bg-gradient-to-br from-amber-100 via-yellow-50 to-emerald-50 border-3 border-amber-400 shadow-[0_12px_28px_rgba(217,119,6,0.22)]'
              : 'bg-amber-50/65 border-3 border-dashed border-amber-300/90 shadow-inner'
          }`}
        >
          {isAchievementBadgeUnlocked && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 w-28 h-28 rounded-full bg-amber-300/35 blur-2xl"
            />
          )}

          <div className="relative flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4">
            {/* Emblem Slot */}
            <div className="relative shrink-0">
              <AchievementBadgeEmblem unlocked={isAchievementBadgeUnlocked} />
              {!isAchievementBadgeUnlocked ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-0 w-8 h-8 rounded-full bg-white border-2 border-amber-300 text-amber-700 flex items-center justify-center shadow-xs"
                >
                  <Lock className="w-4 h-4" />
                </span>
              ) : (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.18, 1], rotate: [0, 12, -12, 0] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                </motion.span>
              )}
            </div>

            {/* Badge Title, Appreciation Message & Progress */}
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-1">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide ${
                    isAchievementBadgeUnlocked
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'bg-amber-200/80 text-amber-900'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Badge Prestasi</span>
                </span>

                {isAchievementBadgeUnlocked ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-extrabold shadow-2xs">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>TERBUKA · 9/9</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 border border-amber-200 text-amber-900 text-[11px] font-extrabold tabular-nums">
                    <span>
                      {flawlessCount}/{totalStickers} Level
                    </span>
                  </span>
                )}
              </div>

              <h3 className="font-display font-extrabold text-lg sm:text-xl text-emerald-950 leading-tight m-0">
                Penjelajah Super Hati-Hati
              </h3>

              <p className="mt-1 text-xs sm:text-sm font-bold text-slate-700 leading-snug m-0">
                {isAchievementBadgeUnlocked
                  ? 'Luar biasa, Sobat Kecil! Kamu berhasil menyelesaikan semua 9 level tanpa terkena rintangan sama sekali!'
                  : 'Selesaikan semua 9 level tanpa terkena rintangan sama sekali untuk membuka Badge Prestasi spesial ini.'}
              </p>

              {/* Progress Bar & 9 Level Indicators */}
              <div className="mt-2.5">
                <div
                  className="h-2.5 w-full rounded-full bg-white/90 border border-amber-200 overflow-hidden shadow-inner"
                  role="progressbar"
                  aria-valuenow={flawlessCount}
                  aria-valuemin={0}
                  aria-valuemax={totalStickers}
                  aria-label="Progres level tanpa terkena rintangan"
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${flawlessPercent}%` }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      isAchievementBadgeUnlocked
                        ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-500'
                        : 'bg-gradient-to-r from-amber-400 to-orange-400'
                    }`}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-1">
                  {ANIMAL_STICKERS.map((sticker) => {
                    const doneFlawless = flawlessSet.has(sticker.id);
                    return (
                      <span
                        key={sticker.id}
                        title={
                          doneFlawless
                            ? `Level ${sticker.levelNumber} (${sticker.name}): Selesai tanpa terkena rintangan`
                            : `Level ${sticker.levelNumber} (${sticker.name}): Belum selesai tanpa rintangan`
                        }
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full border text-[10px] font-display font-extrabold tabular-nums transition-colors ${
                          doneFlawless
                            ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-2xs'
                            : 'bg-white/85 border-amber-200 text-slate-400'
                        }`}
                      >
                        {doneFlawless ? (
                          <Star
                            className="w-3.5 h-3.5 fill-amber-950 text-amber-950"
                            aria-hidden="true"
                          />
                        ) : (
                          sticker.levelNumber
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.button>

        {/* Sticker Album Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {ANIMAL_STICKERS.map((sticker) => {
            const isUnlocked = unlockedStickerIds.includes(sticker.id);
            const isFlawless = flawlessSet.has(sticker.id);
            const isBouncing = bouncingStickerId === sticker.id;

            return (
              <motion.button
                key={sticker.id}
                type="button"
                onClick={() => handleTapSticker(sticker, isUnlocked)}
                whileHover={isUnlocked ? { y: -3, scale: 1.02 } : undefined}
                whileTap={{ scale: 0.97 }}
                animate={
                  isBouncing
                    ? {
                        rotate: [0, -6, 6, -4, 4, 0],
                        scale: [1, 1.08, 1.03, 1.06, 1],
                      }
                    : { rotate: 0, scale: 1 }
                }
                transition={{ duration: 0.5 }}
                className={`relative flex sm:flex-col items-center sm:text-center gap-3.5 sm:gap-2.5 rounded-3xl p-3.5 sm:p-4 transition-colors text-left cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 ${
                  isUnlocked
                    ? `${sticker.cardBgClass} border-3 ${sticker.cardBorderClass} shadow-[0_8px_20px_rgba(217,119,6,0.14)]`
                    : 'bg-slate-100/80 border-3 border-dashed border-slate-300 shadow-inner'
                }`}
              >
                {/* Glossy Die-Cut Sticker Artwork Slot */}
                <div
                  className={`relative w-20 h-20 sm:w-28 sm:h-28 shrink-0 rounded-2xl flex items-center justify-center p-2 ${
                    isUnlocked
                      ? 'bg-white border-3 border-white ring-2 ring-amber-300 shadow-[0_6px_16px_rgba(15,23,42,0.14)]'
                      : 'bg-slate-200/75 border-2 border-slate-300/80'
                  }`}
                >
                  <GameAssetImage
                    src={sticker.imageSrc}
                    alt={isUnlocked ? sticker.name : `Stiker ${sticker.name} terkunci`}
                    fallbackLabel={sticker.fallbackLabel}
                    fallbackClassName="bg-amber-100 text-amber-900 border-amber-300"
                    className={`w-full h-full object-contain transition-all duration-300 ${
                      isUnlocked
                        ? 'drop-shadow-[0_4px_8px_rgba(15,23,42,0.15)]'
                        : 'grayscale contrast-50 opacity-25'
                    }`}
                  />

                  {isUnlocked ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 stroke-[2.75]" />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="w-9 h-9 rounded-full bg-white/90 border-2 border-slate-300 text-slate-500 flex items-center justify-center shadow-xs">
                        <Lock className="w-4 h-4" />
                      </span>
                    </span>
                  )}
                </div>

                {/* Sticker Label & Description */}
                <div className="flex-1 min-w-0 sm:w-full">
                  <div className="flex flex-wrap items-center sm:justify-center gap-1.5 mb-0.5">
                    <span className="text-[11px] font-extrabold text-emerald-800/85">
                      {sticker.levelTitle}
                    </span>
                    {isUnlocked && isFlawless && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-300/90 border border-amber-500 text-amber-950 text-[10px] font-extrabold leading-none">
                        <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Tanpa Rintangan</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-lg sm:text-xl text-emerald-950 m-0 leading-tight">
                    {isUnlocked ? sticker.name : 'Stiker Terkunci'}
                  </h3>

                  <p className="mt-1 text-xs font-bold text-slate-600 leading-snug m-0">
                    {isUnlocked
                      ? sticker.description
                      : `Selesaikan Level ${sticker.levelNumber} untuk membuka stiker ini.`}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Album Complete Celebration Strip */}
        {isAlbumComplete && (
          <div className="mt-4 rounded-2xl bg-amber-100/90 border-2 border-amber-300 px-4 py-2.5 text-center text-amber-950 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <span>Koleksi Stiker Taman Satwa Lengkap!</span>
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
          </div>
        )}

        {/* Footer Action */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => {
              playSoftChime('tap');
              onClose();
            }}
            className="min-h-[48px] px-7 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-base sm:text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400 whitespace-nowrap"
          >
            <span>Tutup Buku Stiker</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
