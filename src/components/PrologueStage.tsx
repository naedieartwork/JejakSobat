import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  FastForward,
  Music,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CHARACTERS,
  CHARACTER_ORDER,
  DIZZY_ANIMALS_SHOWCASE,
  PROLOGUE_SLIDES,
} from '../data/prologueData';
import { CharacterSlot } from './CharacterSlot';
import { DialogueText } from './DialogueText';
import { GameAssetImage } from './GameAssetImage';
import { playSoftChime } from '../utils/speech';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import { coverPrologMusic } from '../utils/coverPrologMusic';
import { getEffectiveNarrationScale } from '../utils/gameSettings';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { voiceControl } from '../utils/voiceControl';

const POST_AUDIO_ADVANCE_MS = 800; // 0.8s gentle pause after narration finishes
const FINAL_SLIDE_ADVANCE_MS = 1000; // 1.0s gentle pause after final slide narration
const AUDIO_FALLBACK_ADVANCE_MS = 4500; // 4.5s fallback if audio fails/missing/muted
const DEFAULT_INTERLUDE_ADVANCE_MS = 3500; // 3.5s silent dizzy-animals park interlude

interface PrologueStageProps {
  isMusicMuted: boolean;
  musicVolume: number;
  onToggleMusicMute: () => void;
  onMusicVolumeChange: (nextVal: number) => void;
  onComplete: (skipped: boolean) => void;
}

export const PrologueStage: React.FC<PrologueStageProps> = ({
  isMusicMuted,
  musicVolume,
  onToggleMusicMute,
  onMusicVolumeChange,
  onComplete,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isVoiceMuted, setIsVoiceMuted] = useState(
    () => getEffectiveNarrationScale() <= 0
  );
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [showMobileVolume, setShowMobileVolume] = useState(false);

  const [audioDurationSec, setAudioDurationSec] = useState<number | null>(null);
  const [replayCount, setReplayCount] = useState(0);
  const [textReady, setTextReady] = useState(false);

  const autoAdvanceTimerRef = useRef<number | null>(null);
  const slideSessionRef = useRef(0);
  const hasCompletedRef = useRef(false);

  const currentSlide = PROLOGUE_SLIDES[slideIndex];
  const totalSlides = PROLOGUE_SLIDES.length;
  const isInterludeSlide = currentSlide.kind === 'dizzy-animals';

  const primarySpeakerId = currentSlide.activeSpeakers[0] ?? 'guru';
  const speakerMeta = CHARACTERS[primarySpeakerId];
  const isGroupSpeaking = currentSlide.activeSpeakers.length > 1;

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const stopNarrationAndTimers = useCallback(() => {
    slideSessionRef.current += 1;
    clearAutoAdvanceTimer();
    stopLocalVoice();
    setIsSpeakingAudio(false);
    coverPrologMusic.setDucked(false);
  }, [clearAutoAdvanceTimer]);

  const finishPrologue = useCallback(
    (skipped: boolean) => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      stopNarrationAndTimers();
      onComplete(skipped);
    },
    [onComplete, stopNarrationAndTimers]
  );

  const scheduleAutoAdvance = useCallback(
    (delayMs: number, sessionId: number, currentIdx: number, isFinal: boolean) => {
      clearAutoAdvanceTimer();
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        if (sessionId !== slideSessionRef.current) return;

        if (isFinal || currentIdx >= totalSlides - 1) {
          if (!isVoiceMuted) {
            playSoftChime('celebrate');
          }
          finishPrologue(false);
        } else {
          setSlideIndex(currentIdx + 1);
        }
      }, delayMs);
    },
    [clearAutoAdvanceTimer, finishPrologue, isVoiceMuted, totalSlides]
  );

  // Clean up local voice, timers, and music ducking on unmount
  useEffect(() => {
    return () => {
      stopNarrationAndTimers();
    };
  }, [stopNarrationAndTimers]);

  const startSlidePlayback = useCallback(
    (sessionId: number) => {
      clearAutoAdvanceTimer();

      const slide = PROLOGUE_SLIDES[slideIndex];
      const isFinal = Boolean(slide.isFinalSlide);

      // 1. Silent interlude slide (dizzy animals in park): hold 3.5s then auto-advance
      if (slide.kind === 'dizzy-animals') {
        setTextReady(true);
        setIsSpeakingAudio(false);
        coverPrologMusic.setDucked(false);
        scheduleAutoAdvance(
          slide.autoAdvanceDurationMs ?? DEFAULT_INTERLUDE_ADVANCE_MS,
          sessionId,
          slideIndex,
          isFinal
        );
        return;
      }

      // 2. Dialogue slide without audio or with narration muted: use 4.5s fallback timer
      const narrationMuted = isVoiceMuted || getEffectiveNarrationScale() <= 0;
      if (!slide.audioSrc || narrationMuted) {
        setTextReady(true);
        setIsSpeakingAudio(false);
        coverPrologMusic.setDucked(false);
        scheduleAutoAdvance(
          AUDIO_FALLBACK_ADVANCE_MS,
          sessionId,
          slideIndex,
          isFinal
        );
        return;
      }

      // 3. Dialogue slide with local MP3 narration: auto-play & auto-advance on ended
      playLocalVoice(slide.audioSrc, {
        isMuted: false,
        onMetadataLoaded: (duration) => {
          if (sessionId !== slideSessionRef.current) return;
          setAudioDurationSec(duration);
          setTextReady(true);
        },
        onStart: () => {
          if (sessionId !== slideSessionRef.current) return;
          setIsSpeakingAudio(true);
          setTextReady(true);
          coverPrologMusic.setDucked(true);
        },
        onEnd: () => {
          if (sessionId !== slideSessionRef.current) return;
          setIsSpeakingAudio(false);
          coverPrologMusic.setDucked(false);
          const delayMs = isFinal
            ? FINAL_SLIDE_ADVANCE_MS
            : POST_AUDIO_ADVANCE_MS;
          scheduleAutoAdvance(delayMs, sessionId, slideIndex, isFinal);
        },
        onError: () => {
          if (sessionId !== slideSessionRef.current) return;
          setTextReady(true);
          setIsSpeakingAudio(false);
          coverPrologMusic.setDucked(false);
          scheduleAutoAdvance(
            AUDIO_FALLBACK_ADVANCE_MS,
            sessionId,
            slideIndex,
            isFinal
          );
        },
      });
    },
    [clearAutoAdvanceTimer, isVoiceMuted, scheduleAutoAdvance, slideIndex]
  );

  // Trigger slide narration & auto-advance whenever slideIndex or mute state changes
  useEffect(() => {
    stopNarrationAndTimers();
    const sessionId = slideSessionRef.current;

    setAudioDurationSec(null);
    setTextReady(currentSlide.kind === 'dizzy-animals');

    const textSafetyTimer = window.setTimeout(() => {
      if (sessionId === slideSessionRef.current) {
        setTextReady(true);
      }
    }, 220);

    startSlidePlayback(sessionId);

    return () => {
      window.clearTimeout(textSafetyTimer);
      clearAutoAdvanceTimer();
      stopLocalVoice();
      setIsSpeakingAudio(false);
      coverPrologMusic.setDucked(false);
    };
  }, [
    slideIndex,
    isVoiceMuted,
    currentSlide.kind,
    stopNarrationAndTimers,
    clearAutoAdvanceTimer,
    startSlidePlayback,
  ]);

  const handleToggleVoiceMute = () => {
    clearAutoAdvanceTimer();
    const nextMuted = !isVoiceMuted;
    setIsVoiceMuted(nextMuted);

    if (!nextMuted && currentSlide.audioSrc) {
      setReplayCount((prev) => prev + 1);
    }
  };

  const handleReplaySpeech = () => {
    if (!currentSlide.audioSrc || isInterludeSlide) return;
    stopNarrationAndTimers();
    const sessionId = slideSessionRef.current;
    setReplayCount((prev) => prev + 1);

    if (isVoiceMuted) {
      setIsVoiceMuted(false);
      return;
    }

    startSlidePlayback(sessionId);
  };

  const handleToggleMusicMute = () => {
    onToggleMusicMute();
  };

  const handleVolumeChange = (nextVal: number) => {
    onMusicVolumeChange(nextVal);
  };

  const handlePrevManual = () => {
    if (slideIndex <= 0) return;
    stopNarrationAndTimers();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    setSlideIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextManual = useCallback(() => {
    stopNarrationAndTimers();
    if (slideIndex < totalSlides - 1) {
      if (!isVoiceMuted) {
        playSoftChime('tap');
      }
      setSlideIndex((prev) => prev + 1);
    } else {
      if (!isVoiceMuted) {
        playSoftChime('celebrate');
      }
      finishPrologue(false);
    }
  }, [
    finishPrologue,
    isVoiceMuted,
    slideIndex,
    stopNarrationAndTimers,
    totalSlides,
  ]);

  useEffect(() => {
    return voiceControl.registerPrimaryAction(handleNextManual);
  }, [handleNextManual]);

  const handleJumpToSlide = (targetIdx: number) => {
    if (targetIdx === slideIndex) return;
    stopNarrationAndTimers();
    setSlideIndex(targetIdx);
  };

  const handleSkip = () => {
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    finishPrologue(true);
  };

  const backRowAnimals = DIZZY_ANIMALS_SHOWCASE.filter((a) => a.row === 'back');
  const frontRowAnimals = DIZZY_ANIMALS_SHOWCASE.filter(
    (a) => a.row === 'front'
  );

  return (
    <main className="prologue-main h-dvh max-h-dvh overflow-hidden flex flex-col w-full max-w-5xl mx-auto px-3 sm:px-5 pt-2.5 pb-2.5 sm:pt-4 sm:pb-4 gap-1.5 sm:gap-2">
      {/* Compact Top Utility & Companion Controls */}
      <header className="prologue-topbar relative w-full flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Voice Narration Mute/Unmute */}
          <button
            type="button"
            onClick={handleToggleVoiceMute}
            aria-label={
              isVoiceMuted ? 'Nyalakan suara narasi' : 'Matikan suara narasi'
            }
            aria-pressed={isVoiceMuted}
            title={
              isVoiceMuted ? 'Nyalakan suara narasi' : 'Matikan suara narasi'
            }
            className={`min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 sm:px-3.5 py-2 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 ${
              isVoiceMuted
                ? 'bg-white/85 border-slate-300 text-slate-600 hover:bg-white'
                : 'bg-white/95 border-emerald-300 text-emerald-900 hover:bg-emerald-50 shadow-xs'
            }`}
          >
            {isVoiceMuted ? (
              <VolumeX
                className="w-5 h-5 text-slate-500 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Volume2
                className={`w-5 h-5 text-emerald-700 shrink-0 ${
                  isSpeakingAudio ? 'scale-110' : ''
                }`}
                aria-hidden="true"
              />
            )}
            <span className="hidden md:inline">
              {isVoiceMuted ? 'Suara Mati' : 'Suara'}
            </span>
          </button>

          {/* Replay Narration (only shown when slide has local audio) */}
          {!isInterludeSlide && currentSlide.audioSrc && (
            <button
              type="button"
              onClick={handleReplaySpeech}
              aria-label="Ulangi suara dialog"
              title="Dengar ulang dialog"
              className="min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 sm:px-3 py-2 rounded-2xl bg-white/90 hover:bg-white border-2 border-amber-200 text-amber-900 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Ulangi</span>
            </button>
          )}

          {/* Background Music Mute + Volume Control */}
          <div className="flex items-center gap-1.5 bg-white/90 border-2 border-sky-200 rounded-2xl px-1.5 py-1 shadow-xs">
            <button
              type="button"
              onClick={handleToggleMusicMute}
              aria-label={
                isMusicMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'
              }
              aria-pressed={isMusicMuted}
              title={
                isMusicMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'
              }
              className={`min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] px-2 py-1 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 ${
                isMusicMuted
                  ? 'bg-slate-100 text-slate-500 hover:bg-slate-200/70'
                  : 'bg-sky-100 text-sky-900 hover:bg-sky-200/70'
              }`}
            >
              <Music className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">
                {isMusicMuted ? 'Musik Mati' : 'Musik'}
              </span>
            </button>

            {/* Inline Volume Slider on Tablet/Desktop */}
            <div className="hidden sm:flex items-center gap-2 pr-2">
              <input
                type="range"
                min={0}
                max={100}
                value={isMusicMuted ? 0 : musicVolume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume musik latar"
                className="w-20 md:w-24 h-2 accent-sky-600 cursor-pointer"
              />
              <span className="text-xs font-bold text-sky-900 tabular-nums w-8 text-right">
                {isMusicMuted ? 0 : musicVolume}%
              </span>
            </div>

            {/* Compact Volume Popover Trigger on Small Mobile */}
            <button
              type="button"
              onClick={() => setShowMobileVolume((prev) => !prev)}
              aria-label="Atur volume musik"
              aria-expanded={showMobileVolume}
              className="sm:hidden min-h-[34px] min-w-[34px] px-1.5 py-1 rounded-xl text-sky-900 hover:bg-sky-50 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Top-Right Companion Manual Navigation, Voice Control Switch & Skip Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <VoiceControlToggleButton />

          <div
            role="group"
            aria-label="Navigasi Manual Pendamping"
            className="flex items-center gap-1 bg-white/85 border-2 border-slate-200 rounded-2xl p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={handlePrevManual}
              disabled={slideIndex === 0}
              aria-label="Adegan sebelumnya"
              title="Adegan sebelumnya"
              className="min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] rounded-xl text-slate-700 hover:bg-amber-50 hover:text-amber-900 disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNextManual}
              aria-label={
                currentSlide.isFinalSlide
                  ? 'Mulai Level 1 sekarang'
                  : 'Adegan berikutnya'
              }
              title={
                currentSlide.isFinalSlide
                  ? 'Mulai Level 1 sekarang'
                  : 'Adegan berikutnya'
              }
              className="min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] rounded-xl text-slate-700 hover:bg-amber-50 hover:text-amber-900 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="min-h-[42px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-2xl bg-white/85 hover:bg-white border-2 border-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0"
          >
            <span>Lewati</span>
            <FastForward className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Volume Popover */}
        {showMobileVolume && (
          <div className="sm:hidden absolute top-14 left-0 z-30 bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3">
            <span className="text-xs font-bold text-sky-950 whitespace-nowrap">
              Volume Musik
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={isMusicMuted ? 0 : musicVolume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Volume musik latar"
              className="w-32 h-2.5 accent-sky-600 cursor-pointer"
            />
            <span className="text-xs font-bold text-sky-900 tabular-nums w-9 text-right">
              {isMusicMuted ? 0 : musicVolume}%
            </span>
          </div>
        )}
      </header>

      {/* Soft-Fade Storybook Stage (Dialogue Slides & Silent Dizzy-Animals Park Interlude) */}
      <div className="flex-1 min-h-0 w-full flex flex-col">
        <AnimatePresence mode="wait">
          {isInterludeSlide ? (
            <motion.section
              key={`slide-interlude-${currentSlide.id}`}
              aria-label="Suasana Taman Satwa: Para satwa tampak pusing dan kelaparan"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.48, ease: 'easeInOut' }}
              className="prologue-dizzy-section"
            >
              {/* Grounded Park Meadow Arrangement of Dizzy Animals */}
              <div className="prologue-dizzy-stage">
                {/* Baris Belakang (Satwa Besar): Bayi Jerapah, Gajah, Bayi Beruang, Bayi Panda */}
                <div className="prologue-dizzy-row prologue-dizzy-row--back">
                  {backRowAnimals.map((animal) => (
                    <div
                      key={animal.id}
                      className={`prologue-dizzy-slot prologue-dizzy-slot--${animal.id}`}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.45,
                          delay: animal.delaySec,
                          ease: 'easeOut',
                        }}
                        className="relative flex flex-col items-center"
                      >
                        <motion.div
                          animate={{
                            rotate: [
                              0,
                              animal.swayDir * 2.8,
                              -animal.swayDir * 2.3,
                              0,
                            ],
                            y: [0, -1.5, 0],
                          }}
                          transition={{
                            duration: 2.3,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: animal.delaySec,
                          }}
                          className={`prologue-dizzy-sprite prologue-dizzy-sprite--back prologue-dizzy-sprite--${animal.id} origin-bottom relative z-10 flex items-end justify-center`}
                        >
                          <GameAssetImage
                            src={animal.src}
                            alt={animal.name}
                            fallbackLabel={animal.name}
                            fallbackClassName="bg-amber-100/90 text-amber-950 border-amber-300"
                            className="w-full h-full object-contain object-bottom drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)]"
                          />
                        </motion.div>
                        <div
                          aria-hidden="true"
                          className="relative z-0 w-[72%] h-3 -mt-2.5 rounded-full bg-emerald-950/28 blur-[2.5px]"
                        />
                      </motion.div>
                    </div>
                  ))}
                </div>

                {/* Baris Depan (Satwa Kecil di jalur depan): Rusa, Kelinci, Kucing, Kambing */}
                <div className="prologue-dizzy-row prologue-dizzy-row--front">
                  {frontRowAnimals.map((animal) => (
                    <div
                      key={animal.id}
                      className={`prologue-dizzy-slot prologue-dizzy-slot--${animal.id}`}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 14, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.45,
                          delay: animal.delaySec + 0.08,
                          ease: 'easeOut',
                        }}
                        className="relative flex flex-col items-center"
                      >
                        <motion.div
                          animate={{
                            rotate: [
                              0,
                              animal.swayDir * 3.1,
                              -animal.swayDir * 2.5,
                              0,
                            ],
                            y: [0, -1.5, 0],
                          }}
                          transition={{
                            duration: 2.1,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: animal.delaySec,
                          }}
                          className={`prologue-dizzy-sprite prologue-dizzy-sprite--front prologue-dizzy-sprite--${animal.id} origin-bottom relative z-10 flex items-end justify-center`}
                        >
                          <GameAssetImage
                            src={animal.src}
                            alt={animal.name}
                            fallbackLabel={animal.name}
                            fallbackClassName="bg-amber-100/90 text-amber-950 border-amber-300"
                            className="w-full h-full object-contain object-bottom drop-shadow-[0_8px_12px_rgba(15,23,42,0.2)]"
                          />
                        </motion.div>
                        <div
                          aria-hidden="true"
                          className="relative z-0 w-[74%] h-3 -mt-2.5 rounded-full bg-emerald-950/30 blur-[2.5px]"
                        />
                      </motion.div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          ) : (
            <motion.div
              key={`slide-dialogue-${currentSlide.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="prologue-stage-grid"
            >
              <div className="prologue-left-column">
                {/* Area 1: Kotak Dialog */}
                <section
                  aria-label="Dialog Prolog"
                  className="prologue-area-dialog pt-5 pb-3 mb-5 sm:mb-7"
                >
                  <div className="prologue-bubble relative bg-white rounded-3xl border-4 border-amber-300 px-4 pt-5 pb-3.5 sm:px-6 sm:pt-5 sm:pb-4 shadow-[0_10px_26px_rgba(15,23,42,0.1)]">
                    {/* Speaker Name Label */}
                    <div
                      className={`absolute -top-4 left-4 sm:left-6 inline-flex items-center px-3.5 py-1 rounded-2xl font-display font-bold text-xs sm:text-sm shadow-xs ${
                        isGroupSpeaking
                          ? 'bg-amber-500 text-white'
                          : `${speakerMeta.speakerAccentBg} ${speakerMeta.speakerAccentText}`
                      }`}
                    >
                      {currentSlide.speakerLabel}
                    </div>

                    {textReady ? (
                      <DialogueText
                        key={`${currentSlide.id}-${replayCount}`}
                        text={currentSlide.dialogue}
                        slideId={currentSlide.id}
                        replayCount={replayCount}
                        durationSec={audioDurationSec}
                        breathPauseAfterToken={
                          currentSlide.breathPauseAfterToken
                        }
                        breathPauseSec={currentSlide.breathPauseSec}
                      />
                    ) : (
                      <p
                        aria-hidden="true"
                        className="opacity-0 text-slate-800 font-bold text-base sm:text-lg lg:text-xl leading-snug sm:leading-relaxed"
                      >
                        {currentSlide.dialogue}
                      </p>
                    )}

                    {/* Bottom Pointer (Desktop & Portrait) */}
                    <div
                      aria-hidden="true"
                      className="prologue-tail-bottom absolute left-1/2 -translate-x-1/2 -bottom-[14px] w-6 h-6 rotate-45 bg-white border-r-4 border-b-4 border-amber-300 rounded-br-sm"
                    />

                    {/* Right Pointer (Mobile Landscape 58/42 Split) */}
                    <div
                      aria-hidden="true"
                      className="prologue-tail-right absolute top-1/2 -translate-y-1/2 -right-[14px] w-6 h-6 rotate-45 bg-white border-t-4 border-r-4 border-amber-300 rounded-tr-sm"
                    />
                  </div>
                </section>
              </div>

              {/* Area 2: Karakter di Tengah / Kolom Kanan 42% pada Landscape */}
              <section
                aria-label="Panggung Prolog"
                className="prologue-area-character w-full"
              >
                {!isGroupSpeaking ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, ease: 'easeOut' }}
                    className="w-full flex items-end justify-center"
                  >
                    <CharacterSlot
                      characterId={primarySpeakerId}
                      expression={currentSlide.expressions[primarySpeakerId]}
                      fixedHeightClassName="prologue-char-fixed-height"
                      isSpeaking
                      isDimmed={false}
                      sizeClassName="prologue-char-solo"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, ease: 'easeOut' }}
                    className="flex items-end justify-center gap-1.5 sm:gap-4 lg:gap-8"
                  >
                    {CHARACTER_ORDER.map((charId) => {
                      const sizeClass =
                        charId === 'murid'
                          ? 'prologue-char-group-mid'
                          : 'prologue-char-group-side';

                      return (
                        <CharacterSlot
                          key={charId}
                          characterId={charId}
                          expression={currentSlide.expressions[charId]}
                          fixedHeightClassName="prologue-char-group-height"
                          isSpeaking
                          isDimmed={false}
                          sizeClassName={sizeClass}
                        />
                      );
                    })}
                  </motion.div>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Bottom Story Progress Indicator (Clickable for Companion Navigation) */}
      <nav
        aria-label="Progres Cerita Prolog"
        className="shrink-0 w-full flex flex-col items-center gap-0.5 pt-1 z-20"
      >
        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
          {PROLOGUE_SLIDES.map((slide, idx) => {
            const isCurrent = idx === slideIndex;
            const isPassed = idx < slideIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleJumpToSlide(idx)}
                aria-label={`Adegan ${idx + 1} dari ${totalSlides}`}
                aria-current={isCurrent ? 'step' : undefined}
                className="min-h-[26px] flex items-center justify-center px-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 rounded-full"
              >
                <span
                  className={`block h-2.5 sm:h-3 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'w-8 sm:w-9 bg-emerald-600 shadow-xs'
                      : isPassed
                        ? 'w-2.5 sm:w-3 bg-amber-400'
                        : 'w-2.5 sm:w-3 bg-emerald-950/20'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <span className="text-xs sm:text-sm font-bold text-emerald-950/75 tabular-nums">
          Cerita {slideIndex + 1} dari {totalSlides}
        </span>
      </nav>
    </main>
  );
};
