import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Play,
  Sparkles,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { coverPrologMusic } from '../utils/coverPrologMusic';
import {
  ANIMAL_STICKERS,
  hasUnlockedAchievementBadge,
  StickerId,
} from '../data/stickersData';
import { LEVEL_6_ASSETS } from '../data/level6Data';
import { StickerBookModal } from './StickerBookModal';
import { TutorialModal } from './TutorialModal';
import { CoverWindLeavesLayer } from './CoverWindLeavesLayer';
import { CoverSettingsModal, KawaiiGearIcon } from './CoverSettingsModal';
import { TapHintCursor } from './TapHintCursor';
import { PWAInstallButton } from './PWAInstallButton';
import {
  GameSettings,
  getEffectiveNarrationScale,
} from '../utils/gameSettings';
import { playSoftChime } from '../utils/speech';

interface TitleScreenProps {
  onStartPrologue: () => void;
  onStartGroupMode?: () => void;
  unlockedStickerIds: StickerId[];
  flawlessStickerIds?: StickerId[];
  autoOpenStickerBook?: boolean;
  onAutoOpenStickerBookHandled?: () => void;
  onAudioSettingsApplied?: (settings: GameSettings) => void;
}

type CoverSpeakerId = 'zookeeper' | 'guru' | 'murid';

const COVER_CUE_INITIAL_DELAY_MS = 3500;
const COVER_CUE_VISIBLE_MS = 2500;
const COVER_CUE_PAUSE_MS = 1500;
const COVER_CUE_ORDER: CoverSpeakerId[] = ['zookeeper', 'guru', 'murid'];

interface CoverCharacterConfig {
  id: CoverSpeakerId;
  src: string;
  alt: string;
  ariaLabel: string;
  wrapperClassName: string;
  animDuration: string;
  animDelay: string;
  audioSrc: string;
  borderClass: string;
  iconColorClass: string;
  pulseRingClass: string;
}

const COVER_CHARACTERS: CoverCharacterConfig[] = [
  {
    id: 'zookeeper',
    src: '/assets/characters/zookeeper-bahagia.png',
    alt: 'Pak Naedie bahagia',
    ariaLabel: 'Sentuh Pak Naedie untuk mendengar sapaan',
    wrapperClassName: 'cover-char-zookeeper',
    animDuration: '3.0s',
    animDelay: '0.4s',
    audioSrc: '/assets/audio/cover-zookeeper.mp3',
    borderClass: 'border-amber-400',
    iconColorClass: 'text-amber-600',
    pulseRingClass: 'bg-amber-300/45',
  },
  {
    id: 'guru',
    src: '/assets/characters/guru-bahagia.png',
    alt: 'Bu Guru bahagia',
    ariaLabel: 'Sentuh Bu Guru untuk mendengar sapaan',
    wrapperClassName: 'cover-char-guru',
    animDuration: '2.9s',
    animDelay: '0s',
    audioSrc: '/assets/audio/cover-guru.mp3',
    borderClass: 'border-emerald-400',
    iconColorClass: 'text-emerald-600',
    pulseRingClass: 'bg-emerald-300/45',
  },
  {
    id: 'murid',
    src: '/assets/characters/murid-semangat.png',
    alt: 'Murid bersemangat',
    ariaLabel: 'Sentuh Murid untuk mendengar sapaan',
    wrapperClassName: 'cover-char-murid',
    animDuration: '2.8s',
    animDelay: '0.7s',
    audioSrc: '/assets/audio/cover-murid.mp3',
    borderClass: 'border-sky-400',
    iconColorClass: 'text-sky-600',
    pulseRingClass: 'bg-sky-300/45',
  },
];

const COVER_UTILITY_BUTTON_CLASS =
  'cover-utility-btn group relative rounded-full bg-[#FFFDF5]/95 hover:bg-amber-50 hover:-translate-y-0.5 active:translate-y-0.5 border-[2.5px] sm:border-[3px] border-[#4A2210] shadow-[0_3px_0_rgba(74,34,16,0.28),0_6px_14px_rgba(15,23,42,0.16)] sm:shadow-[0_4px_0_rgba(74,34,16,0.28),0_8px_16px_rgba(15,23,42,0.16)] active:shadow-[0_1px_0_rgba(74,34,16,0.3)] flex items-center justify-center transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700';

/**
 * Illustrated Kawaii Chibi Open Book Icon (matching KawaiiGearIcon):
 * Warm cocoa outline (#4A2210), golden-orange cover, soft cream pages & star stamp.
 */
const KawaiiBookIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6 sm:w-7 sm:h-7',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="kawaiiBookCover"
        x1="8"
        y1="14"
        x2="56"
        y2="54"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#FFE566" />
        <stop offset="52%" stopColor="#FFB703" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
      <linearGradient
        id="kawaiiBookPages"
        x1="14"
        y1="14"
        x2="50"
        y2="48"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#FFFDF5" />
        <stop offset="100%" stopColor="#FEF3C7" />
      </linearGradient>
    </defs>

    {/* Outer plump golden-orange book cover */}
    <path
      d="M8.5 18.5C8.5 15.6 10.9 13.5 13.8 14C20.5 15.1 26.8 17.1 32 20.4C37.2 17.1 43.5 15.1 50.2 14C53.1 13.5 55.5 15.6 55.5 18.5V47.2C55.5 49.9 53.4 52 50.8 52.3C44.2 53 38 54.6 32 57.5C26 54.6 19.8 53 13.2 52.3C10.6 52 8.5 49.9 8.5 47.2V18.5Z"
      fill="url(#kawaiiBookCover)"
      stroke="#4A2210"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />

    {/* Inner cream open pages */}
    <path
      d="M14.5 17.5C20.5 18.2 26.5 20.1 32 23.6V50.8C26.5 47.8 20.6 46.2 14.5 45.6V17.5Z"
      fill="url(#kawaiiBookPages)"
      stroke="#4A2210"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M49.5 17.5C43.5 18.2 37.5 20.1 32 23.6V50.8C37.5 47.8 43.4 46.2 49.5 45.6V17.5Z"
      fill="url(#kawaiiBookPages)"
      stroke="#4A2210"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />

    {/* Cute left-page storybook lines */}
    <path
      d="M19 26.5C22.2 27.1 25 28 27.4 29.2M19 33.2C22.2 33.8 25 34.7 27.4 35.9"
      stroke="#D97706"
      strokeWidth="2.6"
      strokeLinecap="round"
    />

    {/* Cute golden sticker star on right page */}
    <path
      d="M41.2 26.2L42.9 29.8L46.8 30.3L43.9 33L44.6 36.9L41.2 35L37.8 36.9L38.5 33L35.6 30.3L39.5 29.8L41.2 26.2Z"
      fill="#FFB703"
      stroke="#4A2210"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Illustrated Kawaii Chibi Question Mark Icon (matching KawaiiGearIcon):
 * Warm cocoa outline (#4A2210), plump golden-orange body & glossy highlight.
 */
const KawaiiQuestionIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6 sm:w-7 sm:h-7',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="kawaiiQuestionFill"
        x1="16"
        y1="8"
        x2="48"
        y2="56"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#FFE566" />
        <stop offset="52%" stopColor="#FFB703" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
    </defs>

    {/* Plump rounded question mark hook */}
    <path
      d="M18.2 23.6C18.2 14.5 24.7 8.4 33.2 8.4C41.8 8.4 47.8 13.7 47.8 21.4C47.8 27.3 44.3 30.8 39.8 33.4C37.2 34.9 36.4 36.1 36.4 38.4V39.2C36.4 41.7 34.4 43.6 31.9 43.6C29.4 43.6 27.5 41.7 27.5 39.2V37.6C27.5 32.1 30.4 29 34.6 26.5C37.3 24.9 38.6 23.6 38.6 21.5C38.6 18.6 36.2 16.7 32.9 16.7C29.5 16.7 27.3 18.8 27 22.4C26.8 24.8 24.9 26.7 22.5 26.7C20 26.7 18.2 25.4 18.2 23.6Z"
      fill="url(#kawaiiQuestionFill)"
      stroke="#4A2210"
      strokeWidth="3.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />

    {/* Soft glossy top highlight */}
    <path
      d="M24.2 15.8C26.5 13.4 29.8 12.2 33.5 12.4"
      stroke="#FFFFFF"
      strokeWidth="2.8"
      strokeLinecap="round"
      opacity="0.82"
    />

    {/* Plump bottom dot */}
    <circle
      cx="32"
      cy="51.6"
      r="5.3"
      fill="url(#kawaiiQuestionFill)"
      stroke="#4A2210"
      strokeWidth="3.4"
    />
    <circle cx="30.2" cy="49.8" r="1.4" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

const KawaiiWavingHandIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6 sm:w-7 sm:h-7',
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Playful Kawaii wave motion arcs */}
    <path
      d="M5.6 12.8C4.6 14.7 4.5 16.8 5.2 18.8"
      stroke="#F59E0B"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M28.6 7.4C30.4 8.8 31.6 10.8 32 13"
      stroke="#F59E0B"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* 5-finger rounded Kawaii chibi waving hand */}
    <path
      d="M9.4 20.6V13.8C9.4 12.7 10.3 11.8 11.4 11.8C12.5 11.8 13.4 12.7 13.4 13.8V17.4V9.8C13.4 8.7 14.3 7.8 15.4 7.8C16.5 7.8 17.4 8.7 17.4 9.8V16.8V8.4C17.4 7.3 18.3 6.4 19.4 6.4C20.5 6.4 21.4 7.3 21.4 8.4V16.8V10.4C21.4 9.3 22.3 8.4 23.4 8.4C24.5 8.4 25.4 9.3 25.4 10.4V18.4L27.1 16.6C27.9 15.8 29.2 15.8 30 16.6C30.8 17.4 30.8 18.7 30 19.5L25.4 25.5C23.9 28 21.2 29.6 18.1 29.6C13.2 29.6 9.4 25.8 9.4 20.6Z"
      fill="#FFD68A"
      stroke="#4A2210"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Soft warm palm blush */}
    <ellipse cx="18.2" cy="23.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.55" />
  </svg>
);

interface CoverSpriteProps {
  src: string;
  alt: string;
  wrapperClassName: string;
  animDuration: string;
  animDelay: string;
  shadowWidthClass?: string;
  flipHorizontal?: boolean;
}

const CoverSprite: React.FC<CoverSpriteProps> = ({
  src,
  alt,
  wrapperClassName,
  animDuration,
  animDelay,
  shadowWidthClass = 'w-3/4',
  flipHorizontal = false,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return null;
  }

  return (
    <div
      className={`cover-sprite pointer-events-none select-none ${wrapperClassName}`}
    >
      <div
        className="w-full h-full flex flex-col items-center justify-end animate-cover-breathe origin-bottom"
        style={{
          animationDuration: animDuration,
          animationDelay: animDelay,
        }}
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          draggable={false}
          className={`w-full h-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(15,23,42,0.16)] ${
            flipHorizontal ? '-scale-x-100' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className={`${shadowWidthClass} h-2.5 sm:h-3 -mt-1.5 rounded-[100%] bg-emerald-950/25 blur-[3px] shrink-0`}
        />
      </div>
    </div>
  );
};

interface InteractiveCoverCharacterProps {
  character: CoverCharacterConfig;
  isSpeaking: boolean;
  isCueActive: boolean;
  onTap: (character: CoverCharacterConfig) => void;
}

const InteractiveCoverCharacter: React.FC<InteractiveCoverCharacterProps> = ({
  character,
  isSpeaking,
  isCueActive,
  onTap,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return null;
  }

  const showBubble = isSpeaking || isCueActive;

  return (
    <button
      type="button"
      onClick={() => onTap(character)}
      aria-label={character.ariaLabel}
      aria-pressed={isSpeaking}
      className={`cover-sprite pointer-events-auto cursor-pointer group appearance-none bg-transparent border-0 p-0 select-none focus-visible:outline-4 focus-visible:outline-amber-300 focus-visible:rounded-3xl ${character.wrapperClassName} ${
        isSpeaking ? '!z-[28]' : isCueActive ? '!z-[27]' : ''
      }`}
    >
      {/* Mini Icon-Only Kawaii Cue / Speaking Bubble above character head */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            key={`mini-bubble-${character.id}`}
            initial={{ opacity: 0, scale: 0.62, y: 10 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: { type: 'spring', stiffness: 420, damping: 20 },
            }}
            exit={{
              opacity: 0,
              scale: 0.72,
              y: 6,
              transition: { duration: 0.18, ease: 'easeIn' },
            }}
            className="pointer-events-auto cursor-pointer absolute bottom-[95%] left-1/2 -translate-x-1/2 mb-1.5 z-30"
          >
            <motion.div
              animate={
                isSpeaking
                  ? { y: [0, -2.5, 0] }
                  : { y: [0, -3.5, 0] }
              }
              transition={{
                duration: isSpeaking ? 1.1 : 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`relative flex items-center justify-center w-[52px] h-[44px] sm:w-[62px] sm:h-[50px] rounded-full bg-[#FFFDF5] border-[2.5px] sm:border-[3px] ${character.borderClass} shadow-[0_6px_16px_rgba(74,34,16,0.18),0_2.5px_0_rgba(74,34,16,0.16)] active:scale-95 transition-transform`}
            >
              {/* Soft Kawaii top highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2.5 top-1 h-2 rounded-full bg-white/80"
              />

              {isSpeaking ? (
                <div className="relative flex items-center justify-center">
                  <motion.span
                    aria-hidden="true"
                    className={`pointer-events-none absolute w-8 h-8 sm:w-9 sm:h-9 rounded-full ${character.pulseRingClass}`}
                    animate={{ scale: [0.82, 1.32, 0.82], opacity: [0.65, 0.1, 0.65] }}
                    transition={{
                      duration: 1.05,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  <motion.div
                    animate={{ scale: [1, 1.16, 1] }}
                    transition={{
                      duration: 0.85,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className={`relative z-10 flex items-center justify-center ${character.iconColorClass}`}
                  >
                    <Volume2
                      className="w-6 h-6 sm:w-7 sm:h-7"
                      strokeWidth={2.6}
                      aria-hidden="true"
                    />
                  </motion.div>
                </div>
              ) : (
                <motion.div
                  animate={{ rotate: [0, 14, -10, 12, -6, 0] }}
                  transition={{
                    duration: 1.25,
                    repeat: Infinity,
                    repeatDelay: 0.35,
                    ease: 'easeInOut',
                  }}
                  className="relative z-10 flex items-center justify-center origin-[65%_80%]"
                >
                  <KawaiiWavingHandIcon className="w-7 h-7 sm:w-8 sm:h-8" />
                </motion.div>
              )}

              {/* Bubble tail pointing toward character head */}
              <span
                aria-hidden="true"
                className={`absolute -bottom-[6.5px] left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-[#FFFDF5] border-r-[2.5px] border-b-[2.5px] sm:border-r-[3px] sm:border-b-[3px] ${character.borderClass}`}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Character Sprite with Hover, Tap, Cue Gentle Bounce & Speaking Bounce */}
      <motion.div
        className="w-full h-full origin-bottom"
        whileHover={{ scale: 1.05, y: -6 }}
        whileTap={{ scale: 0.96, y: 2 }}
        animate={
          isSpeaking
            ? {
                scale: [1, 1.07, 1.03, 1.06, 1.03],
                y: [0, -10, -2, -7, -2],
                transition: {
                  duration: 1.15,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                },
              }
            : isCueActive
            ? {
                scale: [1, 1.055, 0.985, 1.02, 1],
                y: [0, -13, 0, -4, 0],
                transition: {
                  duration: 0.72,
                  ease: 'easeInOut',
                },
              }
            : { scale: 1, y: 0 }
        }
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      >
        <div
          className="w-full h-full flex flex-col items-center justify-end animate-cover-breathe origin-bottom"
          style={{
            animationDuration: character.animDuration,
            animationDelay: character.animDelay,
          }}
        >
          <img
            src={character.src}
            alt={character.alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            draggable={false}
            className={`w-full h-full object-contain object-bottom transition-[filter] duration-200 ${
              isSpeaking
                ? 'drop-shadow-[0_10px_20px_rgba(245,158,11,0.42)]'
                : isCueActive
                ? 'drop-shadow-[0_8px_16px_rgba(251,191,36,0.34)]'
                : 'drop-shadow-[0_6px_12px_rgba(15,23,42,0.16)] group-hover:drop-shadow-[0_10px_18px_rgba(251,191,36,0.4)]'
            }`}
          />
          <div
            aria-hidden="true"
            className="w-3/4 h-2.5 sm:h-3 -mt-1.5 rounded-[100%] bg-emerald-950/25 blur-[3px] shrink-0"
          />
        </div>
      </motion.div>
    </button>
  );
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartPrologue,
  onStartGroupMode,
  unlockedStickerIds,
  flawlessStickerIds = [],
  autoOpenStickerBook = false,
  onAutoOpenStickerBookHandled,
  onAudioSettingsApplied,
}) => {
  const [activeSpeaker, setActiveSpeaker] = useState<CoverSpeakerId | null>(null);
  const [cueSpeaker, setCueSpeaker] = useState<CoverSpeakerId | null>(null);
  const [isStickerBookOpen, setIsStickerBookOpen] = useState(autoOpenStickerBook);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isModeSelectOpen, setIsModeSelectOpen] = useState(false);
  const [activeModeTab, setActiveModeTab] = useState<'solo' | 'group'>('solo');
  const greetingAudioRef = useRef<HTMLAudioElement | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const cueTimerRef = useRef<number | null>(null);
  const nextCueIndexRef = useRef<number>(0);
  const hasStartedCueCycleRef = useRef<boolean>(false);

  useEffect(() => {
    if (autoOpenStickerBook) {
      setIsStickerBookOpen(true);
      onAutoOpenStickerBookHandled?.();
    }
  }, [autoOpenStickerBook, onAutoOpenStickerBookHandled]);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const clearCueTimer = useCallback(() => {
    if (cueTimerRef.current !== null) {
      window.clearTimeout(cueTimerRef.current);
      cueTimerRef.current = null;
    }
  }, []);

  const stopGreeting = useCallback(() => {
    clearFallbackTimer();
    const audio = greetingAudioRef.current;
    if (audio) {
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
    }
    setActiveSpeaker(null);
    coverPrologMusic.setDucked(false);
  }, [clearFallbackTimer]);

  useEffect(() => {
    return () => {
      clearCueTimer();
      stopGreeting();
    };
  }, [clearCueTimer, stopGreeting]);

  // Alternating visual cue cycle: 3.5s initial delay -> 2.5s visible -> 1.5s pause -> next character
  // Pauses cleanly whenever any character narration is playing or a modal is open
  useEffect(() => {
    clearCueTimer();

    if (
      activeSpeaker !== null ||
      isStickerBookOpen ||
      isTutorialOpen ||
      isSettingsOpen ||
      isModeSelectOpen
    ) {
      setCueSpeaker(null);
      return;
    }

    let cancelled = false;

    const scheduleNextCue = (delayMs: number) => {
      cueTimerRef.current = window.setTimeout(() => {
        if (cancelled) return;
        hasStartedCueCycleRef.current = true;
        const targetId = COVER_CUE_ORDER[nextCueIndexRef.current];
        nextCueIndexRef.current =
          (nextCueIndexRef.current + 1) % COVER_CUE_ORDER.length;
        setCueSpeaker(targetId);

        cueTimerRef.current = window.setTimeout(() => {
          if (cancelled) return;
          setCueSpeaker(null);
          scheduleNextCue(COVER_CUE_PAUSE_MS);
        }, COVER_CUE_VISIBLE_MS);
      }, delayMs);
    };

    const initialWait = hasStartedCueCycleRef.current
      ? COVER_CUE_PAUSE_MS
      : COVER_CUE_INITIAL_DELAY_MS;
    scheduleNextCue(initialWait);

    return () => {
      cancelled = true;
      clearCueTimer();
    };
  }, [
    activeSpeaker,
    isStickerBookOpen,
    isTutorialOpen,
    isSettingsOpen,
    isModeSelectOpen,
    clearCueTimer,
  ]);

  const handleTapCharacter = useCallback(
    (character: CoverCharacterConfig) => {
      // Stop any ongoing greeting cleanly so voices never overlap
      stopGreeting();
      clearCueTimer();
      setCueSpeaker(null);
      hasStartedCueCycleRef.current = true;

      // Advance the alternating cue cursor to the character after the tapped one
      const tappedIndex = COVER_CUE_ORDER.indexOf(character.id);
      if (tappedIndex >= 0) {
        nextCueIndexRef.current = (tappedIndex + 1) % COVER_CUE_ORDER.length;
      }

      const audio = greetingAudioRef.current;
      const narrationScale = getEffectiveNarrationScale();
      setActiveSpeaker(character.id);

      if (!audio || narrationScale <= 0) {
        fallbackTimerRef.current = window.setTimeout(() => {
          setActiveSpeaker(null);
        }, 3000);
        return;
      }

      audio.src = character.audioSrc;
      audio.volume = narrationScale;
      audio.currentTime = 0;

      audio.onplay = () => {
        coverPrologMusic.setDucked(true);
      };

      audio.onended = () => {
        clearFallbackTimer();
        setActiveSpeaker(null);
        coverPrologMusic.setDucked(false);
      };

      audio.onerror = () => {
        coverPrologMusic.setDucked(false);
        clearFallbackTimer();
        fallbackTimerRef.current = window.setTimeout(() => {
          setActiveSpeaker(null);
        }, 2800);
      };

      coverPrologMusic.setDucked(true);
      void audio.play().catch(() => {
        coverPrologMusic.setDucked(false);
        clearFallbackTimer();
        fallbackTimerRef.current = window.setTimeout(() => {
          setActiveSpeaker(null);
        }, 2800);
      });
    },
    [stopGreeting, clearCueTimer, clearFallbackTimer]
  );

  // Keyboard easter-egg triggers: Num 5 (ZooKeeper), Num 7 (Ibu Guru), Num 9 (Murid)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModeSelectOpen && e.key === 'Escape') {
        e.preventDefault();
        playSoftChime('tap');
        setIsModeSelectOpen(false);
        return;
      }
      if (
        isStickerBookOpen ||
        isTutorialOpen ||
        isSettingsOpen ||
        isModeSelectOpen
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      let characterId: CoverSpeakerId | null = null;
      if (e.code === 'Numpad5' || e.code === 'Digit5' || e.key === '5') {
        characterId = 'zookeeper';
      } else if (e.code === 'Numpad7' || e.code === 'Digit7' || e.key === '7') {
        characterId = 'guru';
      } else if (e.code === 'Numpad9' || e.code === 'Digit9' || e.key === '9') {
        characterId = 'murid';
      }

      if (!characterId) return;
      const matched = COVER_CHARACTERS.find((c) => c.id === characterId);
      if (matched) {
        e.preventDefault();
        handleTapCharacter(matched);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isStickerBookOpen,
    isTutorialOpen,
    isSettingsOpen,
    isModeSelectOpen,
    handleTapCharacter,
  ]);

  const handleClickStart = useCallback(() => {
    clearCueTimer();
    stopGreeting();
    playSoftChime('tap');
    setActiveModeTab('solo');
    setIsModeSelectOpen(true);
  }, [clearCueTimer, stopGreeting]);

  const handleCloseModeSelect = useCallback(() => {
    playSoftChime('tap');
    setIsModeSelectOpen(false);
  }, []);

  const handleSelectSoloMode = useCallback(() => {
    clearCueTimer();
    stopGreeting();
    playSoftChime('tap');
    setIsModeSelectOpen(false);
    onStartPrologue();
  }, [clearCueTimer, stopGreeting, onStartPrologue]);

  const handleSelectGroupMode = useCallback(() => {
    clearCueTimer();
    stopGreeting();
    playSoftChime('tap');
    setIsModeSelectOpen(false);
    onStartGroupMode?.();
  }, [clearCueTimer, stopGreeting, onStartGroupMode]);

  const handleOpenStickerBook = useCallback(() => {
    clearCueTimer();
    stopGreeting();
    playSoftChime('tap');
    setIsStickerBookOpen(true);
  }, [clearCueTimer, stopGreeting]);

  const handleOpenTutorial = useCallback(() => {
    clearCueTimer();
    stopGreeting();
    playSoftChime('tap');
    setIsTutorialOpen(true);
  }, [clearCueTimer, stopGreeting]);

  const handleOpenSettings = useCallback(() => {
    clearCueTimer();
    stopGreeting();
    playSoftChime('tap');
    setIsSettingsOpen(true);
  }, [clearCueTimer, stopGreeting]);

  const unlockedCount = unlockedStickerIds.length;
  const totalStickers = ANIMAL_STICKERS.length;
  const isAchievementBadgeUnlocked =
    hasUnlockedAchievementBadge(flawlessStickerIds);

  return (
    <main
      aria-label="Sampul Utama Jejak Sobat Kecil - Hexago Park"
      className="cover-stage relative h-dvh max-h-dvh w-full overflow-hidden select-none"
    >
      {/* Hidden Audio Element for Cover Character Greetings */}
      <audio ref={greetingAudioRef} preload="auto" />

      {/* Ambient Drifting Leaves & Soft Breeze Ribbons */}
      <CoverWindLeavesLayer />

      {/* Top-Left Utility Buttons: Vertical on portrait, Horizontal on desktop & landscape */}
      <div className="cover-utility-stack">
        {/* 1. Koleksi Buku (Buku Stiker) */}
        <button
          type="button"
          onClick={handleOpenStickerBook}
          aria-label={`Buka Koleksi Buku Stiker, ${unlockedCount} dari ${totalStickers} stiker terkumpul${
            isAchievementBadgeUnlocked ? ', Badge Prestasi terbuka' : ''
          }`}
          aria-haspopup="dialog"
          aria-expanded={isStickerBookOpen}
          title={`Koleksi Buku (${unlockedCount}/${totalStickers})${
            isAchievementBadgeUnlocked ? ' · Badge Prestasi Terbuka!' : ''
          }`}
          className={COVER_UTILITY_BUTTON_CLASS}
        >
          <KawaiiBookIcon className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6" />
          <span
            aria-hidden="true"
            className={`absolute -top-1.5 -right-2 min-w-[24px] h-[18px] px-1 rounded-full border-[1.5px] border-[#4A2210] text-[10px] font-display font-extrabold leading-none flex items-center justify-center shadow-xs tabular-nums ${
              unlockedCount === totalStickers
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-400 text-[#4A2210]'
            }`}
          >
            {unlockedCount}/{totalStickers}
          </span>
          {isAchievementBadgeUnlocked && (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1.5 w-[18px] h-[18px] rounded-full bg-amber-400 border-[1.5px] border-[#4A2210] text-[#4A2210] flex items-center justify-center shadow-xs"
            >
              <Award className="w-2.5 h-2.5 stroke-[2.8]" />
            </span>
          )}
        </button>

        {/* 2. Tutorial / Panduan Bermain */}
        <button
          type="button"
          onClick={handleOpenTutorial}
          aria-label="Buka Tutorial dan Panduan Bermain"
          aria-haspopup="dialog"
          aria-expanded={isTutorialOpen}
          title="Tutorial & Panduan Bermain"
          className={COVER_UTILITY_BUTTON_CLASS}
        >
          <KawaiiQuestionIcon className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:rotate-6" />
        </button>

        {/* 3. Pengaturan */}
        <button
          type="button"
          onClick={handleOpenSettings}
          aria-label="Buka Pengaturan"
          aria-haspopup="dialog"
          aria-expanded={isSettingsOpen}
          title="Pengaturan"
          className={COVER_UTILITY_BUTTON_CLASS}
        >
          <KawaiiGearIcon className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-300 ease-out group-hover:rotate-45" />
        </button>
      </div>

      {/* Top-Right PWA Install Button (only visible when browser offers install) */}
      <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-40">
        <PWAInstallButton variant="compact" />
      </div>

      {/* 0. Label Usia Sasaran: animasi masuk slide-down lembut + gaya teks ber-outline tegas */}
      <div className="cover-age-label pointer-events-none select-none flex items-center justify-center">
        <span className="sr-only">untuk Usia 4-6 Tahun</span>
        <motion.div
          initial={{ opacity: 0, y: -38, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 200,
            damping: 18,
            mass: 0.9,
            delay: 0.12,
          }}
          className="w-full"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 360 54"
            className="w-full h-auto overflow-visible drop-shadow-[0_3px_0_rgba(74,34,16,0.34)]"
          >
            <defs>
              <linearGradient id="coverAgeTextGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#fffbeb" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            {/* Soft white sky-contrast halo */}
            <text
              x="180"
              y="36"
              textAnchor="middle"
              fill="none"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="12"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '27px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              untuk Usia 4-6 Tahun
            </text>
            {/* Crisp signboard-style cocoa outline + warm cream-gold fill */}
            <text
              x="180"
              y="36"
              textAnchor="middle"
              fill="url(#coverAgeTextGrad)"
              stroke="#4a2210"
              strokeWidth="7.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '27px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              untuk Usia 4-6 Tahun
            </text>
          </svg>
        </motion.div>
      </div>

      {/* 1. Papan Nama Judul: Portrait (turun lembut slide-down lalu menggantung berayun) */}
      <div className="cover-sign-portrait pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: -56 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: 'spring',
            stiffness: 185,
            damping: 16,
            mass: 1,
            delay: 0.04,
          }}
          className="w-full"
        >
          <img
            src="/assets/ui/papan-nama-portrait.png"
            alt="Taman Bermain Kreatif Hexago Park"
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-auto max-h-[19.5dvh] object-contain animate-board-swing origin-top drop-shadow-[0_10px_18px_rgba(62,31,13,0.28)]"
          />
        </motion.div>
      </div>

      {/* 1b. Papan Nama Judul: Desktop & Landscape (berdiri dengan tiang di rumput tengah) */}
      <div className="cover-sign-landscape pointer-events-none">
        <img
          src="/assets/ui/papan-nama-landscape.png"
          alt="Taman Bermain Kreatif Hexago Park"
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-auto max-h-[50dvh] object-contain object-top animate-pop-in drop-shadow-[0_12px_22px_rgba(62,31,13,0.26)]"
        />
      </div>

      {/* 1c. Judul Resmi Permainan: "JEJAK SOBAT KECIL" (2 baris pada mobile portrait, 1 baris pada desktop/landscape) */}
      <div className="cover-game-title pointer-events-none select-none flex items-center justify-center">
        <h1 className="sr-only">JEJAK SOBAT KECIL — Taman Bermain Kreatif Hexago Park</h1>
        <motion.div
          initial={{ opacity: 0, y: -14, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 230,
            damping: 18,
            mass: 0.85,
            delay: 0.16,
          }}
          className="w-full flex justify-center"
        >
          {/* Portrait Mobile Variant: 2 Baris — JEJAK (besar dominan) / SOBAT KECIL (lebih kecil) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 380 116"
            className="cover-game-title-portrait w-full h-auto max-h-[14.2dvh] overflow-visible drop-shadow-[0_5px_0_rgba(74,34,16,0.36)] drop-shadow-[0_10px_16px_rgba(15,23,42,0.18)]"
          >
            <defs>
              <linearGradient id="coverGameTitleGradPortrait" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff7b8" />
                <stop offset="48%" stopColor="#ffd83b" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Baris 1: JEJAK (ukuran besar mendominasi) */}
            <text
              x="190"
              y="58"
              textAnchor="middle"
              fill="none"
              stroke="rgba(255,255,255,0.86)"
              strokeWidth="21"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '70px',
                fontWeight: 700,
                letterSpacing: '0.03em',
              }}
            >
              JEJAK
            </text>
            <text
              x="190"
              y="58"
              textAnchor="middle"
              fill="url(#coverGameTitleGradPortrait)"
              stroke="#4a2210"
              strokeWidth="12.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '70px',
                fontWeight: 700,
                letterSpacing: '0.03em',
              }}
            >
              JEJAK
            </text>

            {/* Baris 2: SOBAT KECIL (ukuran lebih kecil) */}
            <text
              x="190"
              y="104"
              textAnchor="middle"
              fill="none"
              stroke="rgba(255,255,255,0.86)"
              strokeWidth="15.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '39px',
                fontWeight: 700,
                letterSpacing: '0.03em',
              }}
            >
              SOBAT KECIL
            </text>
            <text
              x="190"
              y="104"
              textAnchor="middle"
              fill="url(#coverGameTitleGradPortrait)"
              stroke="#4a2210"
              strokeWidth="9.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '39px',
                fontWeight: 700,
                letterSpacing: '0.03em',
              }}
            >
              SOBAT KECIL
            </text>
          </svg>

          {/* Desktop & Landscape Variant: 1 Baris Rapi & Dominan */}
          <svg
            aria-hidden="true"
            viewBox="0 0 540 76"
            className="cover-game-title-landscape w-full h-auto overflow-visible drop-shadow-[0_5px_0_rgba(74,34,16,0.36)] drop-shadow-[0_10px_16px_rgba(15,23,42,0.18)]"
          >
            <defs>
              <linearGradient id="coverGameTitleGradLandscape" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff7b8" />
                <stop offset="48%" stopColor="#ffd83b" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Soft warm-white outer sky-contrast halo */}
            <text
              x="270"
              y="55"
              textAnchor="middle"
              fill="none"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="18"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '50px',
                fontWeight: 700,
                letterSpacing: '0.025em',
              }}
            >
              JEJAK SOBAT KECIL
            </text>
            {/* Rounded Kawaii Chibi cocoa-brown outline + sunny golden fill */}
            <text
              x="270"
              y="55"
              textAnchor="middle"
              fill="url(#coverGameTitleGradLandscape)"
              stroke="#4a2210"
              strokeWidth="11"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '50px',
                fontWeight: 700,
                letterSpacing: '0.025em',
              }}
            >
              JEJAK SOBAT KECIL
            </text>
          </svg>
        </motion.div>
      </div>

      {/* 2. Lapisan Belakang (z-10): Jerapah & Gajah */}
      <CoverSprite
        src={LEVEL_6_ASSETS.jerapahStandar}
        alt="Bayi jerapah tersenyum di taman"
        wrapperClassName="cover-animal-jerapah"
        animDuration="3.4s"
        animDelay="0.2s"
        shadowWidthClass="w-3/5"
      />
      <CoverSprite
        src="/assets/animals/gajah-standar.png"
        alt="Gajah cilik ramah di taman"
        wrapperClassName="cover-animal-gajah"
        animDuration="3.6s"
        animDelay="0.9s"
        shadowWidthClass="w-3/4"
        flipHorizontal
      />

      {/* 3. Lapisan Tengah (z-20): Zoo Keeper, Bu Guru, Murid (Interaktif Tap-to-Speak) */}
      {COVER_CHARACTERS.map((character) => (
        <InteractiveCoverCharacter
          key={character.id}
          character={character}
          isSpeaking={activeSpeaker === character.id}
          isCueActive={cueSpeaker === character.id}
          onTap={handleTapCharacter}
        />
      ))}

      {/* 4. Lapisan Depan (z-25): Rusa, Kucing, Kelinci (pointer-events-none agar sentuhan karakter di belakang tetap akurat) */}
      <CoverSprite
        src="/assets/animals/rusa-standar.png"
        alt="Rusa cilik di depan kiri"
        wrapperClassName="cover-animal-rusa"
        animDuration="2.7s"
        animDelay="0.5s"
      />
      <CoverSprite
        src="/assets/animals/kucing-standar.png"
        alt="Kucing oranye lucu di depan kiri"
        wrapperClassName="cover-animal-kucing"
        animDuration="2.5s"
        animDelay="1.1s"
      />
      <CoverSprite
        src="/assets/animals/kelinci-standar.png"
        alt="Kelinci putih lucu di depan kanan"
        wrapperClassName="cover-animal-kelinci"
        animDuration="2.6s"
        animDelay="0.3s"
      />

      {/* 5. Tombol Aksi Utama (z-30 paling depan) - Glass Frooze + Kilatan Cahaya Perlahan */}
      <div className="cover-cta-container flex flex-col items-center">
        <div className="relative inline-flex items-center justify-center">
          <button
            type="button"
            onClick={handleClickStart}
            aria-haspopup="dialog"
            aria-expanded={isModeSelectOpen}
            className="cover-cta-btn group relative isolate overflow-hidden min-h-[44px] sm:min-h-[50px] px-5 sm:px-7 py-2 sm:py-2.5 rounded-full bg-gradient-to-b from-red-500/80 via-rose-500/74 to-red-600/84 hover:from-red-400/86 hover:via-rose-500/82 hover:to-red-500/90 backdrop-blur-md backdrop-saturate-150 border-[2.5px] border-white/75 ring-2 ring-[#4a2210]/35 text-white font-display font-bold text-sm sm:text-base md:text-lg tracking-wide shadow-[inset_0_2px_2px_rgba(255,255,255,0.68),inset_0_-4px_10px_rgba(127,29,29,0.34),0_5px_0_rgba(74,34,16,0.72),0_12px_22px_rgba(74,34,16,0.34)] active:translate-y-0.5 active:shadow-[inset_0_2px_2px_rgba(255,255,255,0.55),0_2px_0_rgba(74,34,16,0.75)] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-300 focus-visible:outline-offset-2 whitespace-nowrap"
          >
            {/* Lapisan kilau kaca buram (glass frost top sheen) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-1 h-[44%] rounded-full bg-gradient-to-b from-white/45 via-white/15 to-transparent"
            />

            {/* Animasi kilatan cahaya perlahan melintas tombol */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent blur-[1px] animate-cta-sheen"
            />

            <Play
              className="relative z-10 w-4 h-4 sm:w-5 sm:h-5 fill-white shrink-0 drop-shadow-[0_1.5px_2px_rgba(127,29,29,0.75)] transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            />
            <span className="relative z-10 drop-shadow-[0_2px_3px_rgba(127,29,29,0.75)]">
              MULAI PETUALANGAN
            </span>
          </button>
          <TapHintCursor />
        </div>

        {/* Label Bimbingan Orang Tua/Guru (Desktop & Ponsel Landscape: tepat di bawah tombol Mulai Petualangan) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.35, ease: 'easeOut' }}
          className="cover-guidance-landscape pointer-events-none select-none items-center justify-center"
        >
          <span className="sr-only">
            Bimbingan Orang Tua/Guru (Direkomendasikan)
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 560 44"
            className="w-full h-auto overflow-visible drop-shadow-[0_3px_0_rgba(74,34,16,0.34)]"
          >
            <defs>
              <linearGradient
                id="coverGuidanceGradLandscape"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#fffbeb" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            <text
              x="280"
              y="30"
              textAnchor="middle"
              fill="none"
              stroke="rgba(255,255,255,0.76)"
              strokeWidth="10.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '21.5px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              Bimbingan Orang Tua/Guru (Direkomendasikan)
            </text>
            <text
              x="280"
              y="30"
              textAnchor="middle"
              fill="url(#coverGuidanceGradLandscape)"
              stroke="#4a2210"
              strokeWidth="6.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '21.5px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              Bimbingan Orang Tua/Guru (Direkomendasikan)
            </text>
          </svg>
        </motion.div>
      </div>

      {/* Label Bimbingan Orang Tua/Guru (Ponsel Portrait: di bagian bawah tengah halaman cover) */}
      <div className="cover-guidance-portrait pointer-events-none select-none items-center justify-center">
        <span className="sr-only">
          Bimbingan Orang Tua/Guru (Direkomendasikan)
        </span>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.35, ease: 'easeOut' }}
          className="w-full"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 560 44"
            className="w-full h-auto overflow-visible drop-shadow-[0_3px_0_rgba(74,34,16,0.36)]"
          >
            <defs>
              <linearGradient
                id="coverGuidanceGradPortrait"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#fffbeb" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            <text
              x="280"
              y="30"
              textAnchor="middle"
              fill="none"
              stroke="rgba(255,255,255,0.78)"
              strokeWidth="10.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '21.5px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              Bimbingan Orang Tua/Guru (Direkomendasikan)
            </text>
            <text
              x="280"
              y="30"
              textAnchor="middle"
              fill="url(#coverGuidanceGradPortrait)"
              stroke="#4a2210"
              strokeWidth="6.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '21.5px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              Bimbingan Orang Tua/Guru (Direkomendasikan)
            </text>
          </svg>
        </motion.div>
      </div>

      {/* Jendela Pilihan Mode Bermain (Sistem 2 Tab: "1 Pemain" vs "Estafet TIM") */}
      <AnimatePresence>
        {isModeSelectOpen && (
          <motion.div
            key="play-mode-select-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModeSelect}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="play-mode-modal-title"
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 330, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-[#FFFDF5] rounded-[28px] border-4 border-[#4A2210] shadow-[0_10px_0_rgba(74,34,16,0.35),0_26px_54px_rgba(15,23,42,0.45)] p-4 sm:p-6 overflow-hidden"
            >
              {/* Soft decorative header glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-36 bg-gradient-to-b from-amber-300/45 to-transparent rounded-full blur-2xl"
              />

              {/* Tombol Tutup (X) di pojok kanan atas */}
              <button
                type="button"
                onClick={handleCloseModeSelect}
                aria-label="Tutup jendela pilihan mode bermain"
                title="Kembali ke Sampul"
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-rose-500 hover:bg-rose-400 active:translate-y-0.5 text-white border-[2.5px] border-[#4A2210] shadow-[0_3px_0_#4A2210] flex items-center justify-center transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3]" aria-hidden="true" />
              </button>

              {/* Header Judul Modal */}
              <div className="relative z-10 text-center px-8 sm:px-6 mb-3.5 sm:mb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/90 border-2 border-amber-400 text-amber-950 font-display font-extrabold text-[11px] sm:text-xs mb-1.5 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>HEXAGO PARK · JEJAK SOBAT KECIL</span>
                </div>
                <h2
                  id="play-mode-modal-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#4A2210] tracking-tight m-0"
                >
                  Pilih Mode Bermain
                </h2>
                <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1 mb-0 leading-snug max-w-md mx-auto">
                  Pilih dulu ya mau petualangan sendiri atau bersama-sama dengan teman?!
                </p>
              </div>

              {/* Sistem 2 Tab: Tab Kiri ("1 Pemain" - Aksen Hijau) & Tab Kanan ("Estafet TIM" - Aksen Oranye) dengan Shared LayoutId Pill */}
              <div
                role="tablist"
                aria-label="Kategori Mode Bermain"
                className="relative z-10 grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-amber-100/80 border-2 border-amber-300/90 mb-3.5 sm:mb-4"
              >
                <button
                  type="button"
                  role="tab"
                  id="play-mode-tab-solo"
                  aria-selected={activeModeTab === 'solo'}
                  aria-controls="play-mode-panel-solo"
                  onClick={() => {
                    if (activeModeTab !== 'solo') {
                      playSoftChime('tap');
                      setActiveModeTab('solo');
                    }
                  }}
                  className={`relative isolate min-h-[42px] sm:min-h-[46px] px-3 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                    activeModeTab === 'solo'
                      ? 'text-white'
                      : 'bg-white/75 hover:bg-white text-emerald-950/80'
                  }`}
                >
                  {activeModeTab === 'solo' && (
                    <motion.span
                      layoutId="play-mode-active-tab-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                        mass: 0.85,
                      }}
                      className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-600 border-2 border-[#4A2210] shadow-[0_3px_0_#4A2210]"
                    />
                  )}
                  <User className="relative z-10 w-4 h-4 stroke-[2.6] shrink-0" aria-hidden="true" />
                  <span className="relative z-10">1 Pemain</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  id="play-mode-tab-group"
                  aria-selected={activeModeTab === 'group'}
                  aria-controls="play-mode-panel-group"
                  onClick={() => {
                    if (activeModeTab !== 'group') {
                      playSoftChime('tap');
                      setActiveModeTab('group');
                    }
                  }}
                  className={`relative isolate min-h-[42px] sm:min-h-[46px] px-3 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    activeModeTab === 'group'
                      ? 'text-white'
                      : 'bg-white/75 hover:bg-white text-amber-950/80'
                  }`}
                >
                  {activeModeTab === 'group' && (
                    <motion.span
                      layoutId="play-mode-active-tab-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                        mass: 0.85,
                      }}
                      className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-gradient-to-b from-amber-500 to-orange-600 border-2 border-[#4A2210] shadow-[0_3px_0_#4A2210]"
                    />
                  )}
                  <Users className="relative z-10 w-4 h-4 stroke-[2.6] shrink-0" aria-hidden="true" />
                  <span className="relative z-10">Estafet TIM</span>
                </button>
              </div>

              {/* Kartu Aktif Sesuai Tab */}
              <div className="relative z-10">
                <AnimatePresence mode="wait" initial={false}>
                  {activeModeTab === 'solo' ? (
                    <motion.div
                      key="tab-panel-solo"
                      role="tabpanel"
                      id="play-mode-panel-solo"
                      aria-labelledby="play-mode-tab-solo"
                      initial={{ opacity: 0, x: -16, scale: 0.985 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 16, scale: 0.985 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                        mass: 0.8,
                      }}
                      className="rounded-3xl bg-gradient-to-b from-emerald-50 via-teal-50/90 to-emerald-100 border-[3px] border-emerald-500 p-3.5 sm:p-5 shadow-[0_5px_0_#047857] flex flex-col gap-3.5 sm:gap-4"
                    >
                      {/* Bagian Atas: Layout 2 Kolom Sejajar Kiri-Kanan */}
                      <div className="flex flex-row items-center gap-3 sm:gap-4">
                        {/* Kolom Kiri: 2 Karakter (Murid & Bu Guru) */}
                        <div className="w-[44%] sm:w-[45%] h-28 sm:h-32 shrink-0 rounded-2xl bg-white/95 border-2 border-emerald-200 px-2 pt-2 pb-1 flex items-end justify-center gap-1 overflow-hidden shadow-inner">
                          <img
                            src="/assets/characters/murid-semangat.png"
                            alt="Murid"
                            draggable={false}
                            className="h-[88%] w-auto max-w-[48%] object-contain object-bottom drop-shadow-xs"
                          />
                          <img
                            src="/assets/characters/guru-bahagia.png"
                            alt="Bu Guru"
                            draggable={false}
                            className="h-[96%] w-auto max-w-[50%] object-contain object-bottom drop-shadow-xs"
                          />
                        </div>

                        {/* Kolom Kanan: Judul & Deskripsi rata kiri bertumpuk vertikal */}
                        <div className="flex-1 min-w-0 text-left flex flex-col justify-center">
                          <span className="inline-flex self-start items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-display font-extrabold text-[10px] sm:text-xs uppercase tracking-wide mb-1.5 shadow-2xs">
                            <User className="w-3 h-3 stroke-[2.6]" aria-hidden="true" />
                            <span>1 Pemain</span>
                          </span>
                          <h3 className="font-display text-lg sm:text-2xl font-extrabold text-emerald-950 leading-tight m-0">
                            Petualang Solo
                          </h3>
                          <p className="text-xs sm:text-sm font-bold text-emerald-900/85 mt-1 mb-0 leading-snug">
                            Bermain sendiri menjelajah seluruh Level
                          </p>
                        </div>
                      </div>

                      {/* Bagian Bawah: Tombol Aksi Utama Penuh (Full-Width) */}
                      <button
                        type="button"
                        data-voice-primary="true"
                        onClick={handleSelectSoloMode}
                        className="w-full min-h-[46px] sm:min-h-[52px] py-2.5 px-5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-600 active:translate-y-0.5 text-white font-display font-extrabold text-sm sm:text-lg flex items-center justify-center gap-2 border-2 border-white shadow-[0_4px_0_#065f46] active:shadow-[0_1px_0_#065f46] transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
                      >
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white shrink-0" aria-hidden="true" />
                        <span>Mulai Solo</span>
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tab-panel-group"
                      role="tabpanel"
                      id="play-mode-panel-group"
                      aria-labelledby="play-mode-tab-group"
                      initial={{ opacity: 0, x: 16, scale: 0.985 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -16, scale: 0.985 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                        mass: 0.8,
                      }}
                      className="rounded-3xl bg-gradient-to-b from-amber-50 via-orange-50/90 to-amber-100 border-[3px] border-amber-500 p-3.5 sm:p-5 shadow-[0_5px_0_#C2410C] flex flex-col gap-3.5 sm:gap-4"
                    >
                      {/* Bagian Atas: Layout 2 Kolom Sejajar Kiri-Kanan */}
                      <div className="flex flex-row items-center gap-3 sm:gap-4">
                        {/* Kolom Kiri: 3 Karakter (Zookeeper, Bu Guru, dan Murid) */}
                        <div className="w-[44%] sm:w-[45%] h-28 sm:h-32 shrink-0 rounded-2xl bg-white/95 border-2 border-amber-200 px-1.5 pt-2 pb-1 flex items-end justify-center -space-x-2 sm:-space-x-1.5 overflow-hidden shadow-inner">
                          <img
                            src="/assets/characters/zookeeper-bahagia.png"
                            alt="Zookeeper"
                            draggable={false}
                            className="relative z-10 h-[92%] w-auto max-w-[38%] object-contain object-bottom drop-shadow-xs"
                          />
                          <img
                            src="/assets/characters/guru-bahagia.png"
                            alt="Bu Guru"
                            draggable={false}
                            className="relative z-20 h-[95%] w-auto max-w-[38%] object-contain object-bottom drop-shadow-xs"
                          />
                          <img
                            src="/assets/characters/murid-semangat.png"
                            alt="Murid"
                            draggable={false}
                            className="relative z-30 h-[85%] w-auto max-w-[36%] object-contain object-bottom drop-shadow-xs"
                          />
                        </div>

                        {/* Kolom Kanan: Judul & Deskripsi rata kiri bertumpuk vertikal */}
                        <div className="flex-1 min-w-0 text-left flex flex-col justify-center">
                          <span className="inline-flex self-start items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-500 text-white font-display font-extrabold text-[10px] sm:text-xs uppercase tracking-wide mb-1.5 shadow-2xs">
                            <Users className="w-3 h-3 stroke-[2.6]" aria-hidden="true" />
                            <span>Estafet TIM</span>
                          </span>
                          <h3 className="font-display text-lg sm:text-2xl font-extrabold text-amber-950 leading-tight m-0">
                            Kelompok Petualang
                          </h3>
                          <p className="text-xs sm:text-sm font-bold text-amber-900/85 mt-1 mb-0 leading-snug">
                            Bermain estafet 2, 4, atau 6 tim
                          </p>
                        </div>
                      </div>

                      {/* Bagian Bawah: Tombol Aksi Utama Penuh (Full-Width) */}
                      <button
                        type="button"
                        data-voice-primary="true"
                        onClick={handleSelectGroupMode}
                        className="w-full min-h-[46px] sm:min-h-[52px] py-2.5 px-5 rounded-2xl bg-gradient-to-b from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 active:translate-y-0.5 text-white font-display font-extrabold text-sm sm:text-lg flex items-center justify-center gap-2 border-2 border-white shadow-[0_4px_0_#9a3412] active:shadow-[0_1px_0_#9a3412] transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-500"
                      >
                        <Users className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                        <span>Mulai Kelompok</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticker Book Album Modal */}
      <AnimatePresence>
        {isStickerBookOpen && (
          <StickerBookModal
            unlockedStickerIds={unlockedStickerIds}
            flawlessStickerIds={flawlessStickerIds}
            onClose={() => setIsStickerBookOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Visual Tutorial & Guide Modal */}
      <AnimatePresence>
        {isTutorialOpen && (
          <TutorialModal onClose={() => setIsTutorialOpen(false)} />
        )}
      </AnimatePresence>

      {/* Kawaii Chibi Main Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <CoverSettingsModal
            onClose={() => setIsSettingsOpen(false)}
            onAudioSettingsApplied={onAudioSettingsApplied}
          />
        )}
      </AnimatePresence>
    </main>
  );
};
