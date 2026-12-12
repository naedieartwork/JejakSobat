import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Footprints,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHARACTERS } from '../data/prologueData';
import {
  BONUS2_PROLOGUE_SLIDES,
  LEVEL_BONUS2_ASSETS,
} from '../data/levelBonus2Data';
import { CharacterSlot } from './CharacterSlot';
import { DialogueText } from './DialogueText';
import { AudioSettingsMenu } from './AudioSettingsMenu';
import { ExitConfirmButton } from './ExitConfirmButton';
import { TapHintCursor } from './TapHintCursor';
import { bgMusic } from '../utils/bgMusic';
import { briefingMusic } from '../utils/briefingMusic';
import { ambientAudio } from '../utils/ambientAudio';
import { stopLocalVoice } from '../utils/localVoice';
import { playSoftChime } from '../utils/speech';
import {
  getEffectiveNarrationScale,
  loadGameSettings,
  subscribeGameSettings,
  updateGameSettings,
} from '../utils/gameSettings';
import { voiceControl } from '../utils/voiceControl';

interface LevelBonus2PrologueProps {
  onStartGame: () => void;
  onExitToHome: () => void;
}

export const LevelBonus2Prologue: React.FC<LevelBonus2PrologueProps> = ({
  onStartGame,
  onExitToHome,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioFinished, setIsAudioFinished] = useState(false);

  const [isVoiceMuted, setIsVoiceMuted] = useState(() => {
    const saved = loadGameSettings();
    return saved.narrationMuted || saved.narrationVolume <= 0;
  });
  const [isMusicMuted, setIsMusicMuted] = useState(
    () => loadGameSettings().musicMuted
  );
  const [musicVolume, setMusicVolume] = useState(
    () => loadGameSettings().musicVolume
  );
  const [isAmbientMuted, setIsAmbientMuted] = useState(() =>
    ambientAudio.isMuted()
  );
  const [ambientVolume, setAmbientVolume] = useState(() =>
    ambientAudio.getVolumePercent()
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const autoFinishTimerRef = useRef<number | null>(null);
  const hasEndedRef = useRef(false);
  const hasStartedGameRef = useRef(false);
  const handleStartMissionRef = useRef<() => void>(() => {});

  const totalSlides = BONUS2_PROLOGUE_SLIDES.length;
  const currentSlide = BONUS2_PROLOGUE_SLIDES[slideIndex];
  const speakerMeta = CHARACTERS[currentSlide.speakerId];

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const clearAutoFinishTimer = useCallback(() => {
    if (autoFinishTimerRef.current !== null) {
      window.clearTimeout(autoFinishTimerRef.current);
      autoFinishTimerRef.current = null;
    }
  }, []);

  const stopAndResetDramaAudio = useCallback(() => {
    clearFallbackTimer();
    clearAutoFinishTimer();
    voiceControl.releaseNarrationPause('bonus2Prologue');
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore audio reset errors
      }
    }
    setIsAudioPlaying(false);
    briefingMusic.setDucked(false);
  }, [clearAutoFinishTimer, clearFallbackTimer]);

  const startDramaPlayback = useCallback(
    (fromSec = 0) => {
      clearFallbackTimer();
      clearAutoFinishTimer();
      hasEndedRef.current = false;
      const audio = audioRef.current;
      const narrationScale = getEffectiveNarrationScale();

      if (!audio || narrationScale <= 0) {
        stopAndResetDramaAudio();
        return;
      }

      try {
        audio.volume = Math.max(0, Math.min(1, narrationScale));
        audio.currentTime = Math.max(0, fromSec);
        setIsAudioFinished(false);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setIsAudioPlaying(false);
            briefingMusic.setDucked(false);
          });
        }
      } catch {
        setIsAudioPlaying(false);
        briefingMusic.setDucked(false);
      }
    },
    [clearAutoFinishTimer, clearFallbackTimer, stopAndResetDramaAudio]
  );

  // Sync live with global "Narasi" & "Musik" settings from AudioSettingsMenu
  useEffect(() => {
    return subscribeGameSettings((settings) => {
      const nextNarrationMuted =
        settings.narrationMuted || settings.narrationVolume <= 0;
      setIsVoiceMuted(nextNarrationMuted);
      setIsMusicMuted(settings.musicMuted);
      setMusicVolume(settings.musicVolume);

      const audio = audioRef.current;
      if (!audio) return;

      if (nextNarrationMuted) {
        try {
          audio.pause();
        } catch {
          // Ignore pause errors
        }
        setIsAudioPlaying(false);
        briefingMusic.setDucked(false);
      } else {
        audio.volume = Math.max(0, Math.min(1, settings.narrationVolume / 100));
      }
    });
  }, []);

  // Initialize local prolog-level-bonus2.mp3 & soft bgm-briefing.mp3 on mount
  useEffect(() => {
    bgMusic.stop();
    ambientAudio.stop();
    stopLocalVoice();
    briefingMusic.start();

    const audio = new Audio(LEVEL_BONUS2_ASSETS.prologAudio);
    audio.preload = 'auto';
    audioRef.current = audio;

    const handlePlay = () => {
      setIsAudioPlaying(true);
      setIsAudioFinished(false);
      briefingMusic.setDucked(true);
      voiceControl.acquireNarrationPause('bonus2Prologue');
    };

    const handlePause = () => {
      setIsAudioPlaying(false);
      briefingMusic.setDucked(false);
      voiceControl.releaseNarrationPause('bonus2Prologue');
    };

    const handleTimeUpdate = () => {
      if (
        hasStartedGameRef.current ||
        hasEndedRef.current ||
        audio.ended ||
        audio.paused
      ) {
        return;
      }
      const t = audio.currentTime;
      let matchedIdx = 0;
      for (let i = BONUS2_PROLOGUE_SLIDES.length - 1; i >= 0; i--) {
        if (t >= BONUS2_PROLOGUE_SLIDES[i].startSec - 0.12) {
          matchedIdx = i;
          break;
        }
      }
      setSlideIndex((prev) => (prev === matchedIdx ? prev : matchedIdx));
    };

    const handleEnded = () => {
      if (hasStartedGameRef.current) return;
      hasEndedRef.current = true;
      setIsAudioPlaying(false);
      setIsAudioFinished(true);
      briefingMusic.setDucked(false);
      voiceControl.releaseNarrationPause('bonus2Prologue');
      setSlideIndex(BONUS2_PROLOGUE_SLIDES.length - 1);

      clearAutoFinishTimer();
      autoFinishTimerRef.current = window.setTimeout(() => {
        autoFinishTimerRef.current = null;
        handleStartMissionRef.current();
      }, 350);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    const autoplayTimer = window.setTimeout(() => {
      if (getEffectiveNarrationScale() > 0) {
        startDramaPlayback(0);
      }
    }, 180);

    return () => {
      window.clearTimeout(autoplayTimer);
      clearFallbackTimer();
      clearAutoFinishTimer();
      voiceControl.releaseNarrationPause('bonus2Prologue');
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      audioRef.current = null;
      briefingMusic.setDucked(false);
      briefingMusic.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle fallback auto-advance if Narration is muted so kids can still read along
  useEffect(() => {
    clearFallbackTimer();
    if (!isVoiceMuted || hasStartedGameRef.current) return;

    const slideDurationMs = Math.max(
      3200,
      Math.round((currentSlide.endSec - currentSlide.startSec) * 1000)
    );
    fallbackTimerRef.current = window.setTimeout(() => {
      fallbackTimerRef.current = null;
      if (slideIndex < totalSlides - 1) {
        setSlideIndex((prev) => Math.min(totalSlides - 1, prev + 1));
      } else {
        handleStartMissionRef.current();
      }
    }, slideDurationMs);

    return () => clearFallbackTimer();
  }, [
    clearFallbackTimer,
    currentSlide.endSec,
    currentSlide.startSec,
    isVoiceMuted,
    slideIndex,
    totalSlides,
  ]);

  const handleReplayAll = () => {
    clearAutoFinishTimer();
    hasEndedRef.current = false;
    if (getEffectiveNarrationScale() <= 0) {
      updateGameSettings({
        narrationMuted: false,
        narrationVolume: Math.max(70, loadGameSettings().narrationVolume || 100),
      });
    }
    setSlideIndex(0);
    setReplayCount((prev) => prev + 1);
    startDramaPlayback(0);
  };

  const handleJumpToSlide = (targetIdx: number) => {
    clearAutoFinishTimer();
    hasEndedRef.current = false;
    const clamped = Math.max(0, Math.min(totalSlides - 1, targetIdx));
    setSlideIndex(clamped);
    setReplayCount((prev) => prev + 1);
    if (!isVoiceMuted) {
      playSoftChime('tap');
      startDramaPlayback(BONUS2_PROLOGUE_SLIDES[clamped].startSec);
    }
  };

  const handlePrevManual = () => {
    if (slideIndex <= 0) return;
    handleJumpToSlide(slideIndex - 1);
  };

  const handleNextManual = () => {
    if (slideIndex < totalSlides - 1) {
      handleJumpToSlide(slideIndex + 1);
    } else {
      handleStartMission();
    }
  };

  const handleStartMission = useCallback(() => {
    if (hasStartedGameRef.current) return;
    hasStartedGameRef.current = true;
    stopAndResetDramaAudio();
    briefingMusic.stop();
    stopLocalVoice();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    onStartGame();
  }, [isVoiceMuted, onStartGame, stopAndResetDramaAudio]);

  useEffect(() => {
    handleStartMissionRef.current = handleStartMission;
  }, [handleStartMission]);

  useEffect(() => {
    return voiceControl.registerPrimaryAction(handleStartMission);
  }, [handleStartMission]);

  const handleExit = () => {
    stopAndResetDramaAudio();
    briefingMusic.stop();
    stopLocalVoice();
    onExitToHome();
  };

  const handleToggleVoice = () => {
    const nextMuted = !isVoiceMuted;
    setIsVoiceMuted(nextMuted);
    updateGameSettings({
      narrationMuted: nextMuted,
      sfxMuted: nextMuted,
    });
    if (nextMuted) {
      const audio = audioRef.current;
      if (audio) {
        try {
          audio.pause();
        } catch {
          // Ignore pause errors
        }
      }
      setIsAudioPlaying(false);
      briefingMusic.setDucked(false);
    } else {
      startDramaPlayback(BONUS2_PROLOGUE_SLIDES[slideIndex].startSec);
    }
  };

  const handleToggleMusic = () => {
    const nextMuted = !isMusicMuted;
    setIsMusicMuted(nextMuted);
    updateGameSettings({ musicMuted: nextMuted });
  };

  const handleMusicVolumeChange = (nextVal: number) => {
    setMusicVolume(nextVal);
    updateGameSettings({
      musicVolume: nextVal,
      musicMuted: nextVal === 0,
    });
  };

  const handleToggleAmbient = () => {
    const nextMuted = !isAmbientMuted;
    setIsAmbientMuted(nextMuted);
    ambientAudio.setMuted(nextMuted);
  };

  const handleAmbientVolumeChange = (nextVal: number) => {
    setAmbientVolume(nextVal);
    ambientAudio.setVolumePercent(nextVal);
    if (nextVal === 0) {
      setIsAmbientMuted(true);
    } else if (isAmbientMuted) {
      setIsAmbientMuted(false);
    }
  };

  const slideDurationSec = Math.max(
    1.8,
    currentSlide.endSec - currentSlide.startSec
  );

  return (
    <main className="prologue-main h-dvh max-h-dvh overflow-hidden flex flex-col w-full max-w-5xl mx-auto px-3 sm:px-5 pt-2.5 pb-2.5 sm:pt-4 sm:pb-4 gap-1.5 sm:gap-2">
      {/* Compact Top Utility & Companion Controls (Reusing PrologueStage Header Pattern) */}
      <header className="prologue-topbar relative w-full flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Level Bonus 2 Story Badge */}
          <div className="min-h-[42px] sm:min-h-[44px] px-3 sm:px-3.5 py-1.5 rounded-2xl bg-amber-400/95 border-2 border-amber-500 text-amber-950 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0">
            <span>Level Bonus 2</span>
            <span className="hidden sm:inline opacity-75">·</span>
            <span className="hidden sm:inline">Istirahat &amp; Makan Sehat</span>
          </div>

          {/* Dedicated Speaker / Replay Drama Narration Button */}
          <button
            type="button"
            onClick={handleReplayAll}
            aria-label="Putar ulang cerita prolog Level Bonus 2"
            title="Putar ulang suara prolog"
            className={`min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 sm:px-3.5 py-2 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 ${
              isAudioPlaying
                ? 'bg-sky-500 border-sky-600 text-white ring-4 ring-sky-200 shadow-sm'
                : 'bg-white/95 hover:bg-sky-50 border-sky-300 text-sky-900 shadow-xs'
            }`}
          >
            <Volume2
              className={`w-5 h-5 shrink-0 ${isAudioPlaying ? 'scale-110' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden md:inline">
              {isAudioPlaying ? 'Putar Ulang' : 'Dengar Cerita'}
            </span>
          </button>

          {/* Quick Reset Slide Button */}
          <button
            type="button"
            onClick={() => handleJumpToSlide(slideIndex)}
            aria-label="Ulangi dialog ini"
            title="Ulangi dialog ini"
            className="min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 py-2 rounded-2xl bg-white/90 hover:bg-white border-2 border-amber-200 text-amber-900 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 shrink-0"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Top-Right Companion Manual Navigation, Audio Settings, Skip & Exit */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Navigasi Manual Pendamping"
            className="hidden sm:flex items-center gap-1 bg-white/85 border-2 border-slate-200 rounded-2xl p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={handlePrevManual}
              disabled={slideIndex === 0}
              aria-label="Dialog sebelumnya"
              title="Dialog sebelumnya"
              className="min-h-[34px] min-w-[34px] rounded-xl text-slate-700 hover:bg-amber-50 hover:text-amber-900 disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNextManual}
              aria-label={
                currentSlide.isFinalSlide
                  ? 'Mulai Level Bonus 2'
                  : 'Dialog berikutnya'
              }
              title={
                currentSlide.isFinalSlide
                  ? 'Mulai Level Bonus 2'
                  : 'Dialog berikutnya'
              }
              className="min-h-[34px] min-w-[34px] rounded-xl text-slate-700 hover:bg-amber-50 hover:text-amber-900 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            </button>
          </div>

          <AudioSettingsMenu
            isVoiceMuted={isVoiceMuted}
            isMusicMuted={isMusicMuted}
            musicVolume={musicVolume}
            isAmbientMuted={isAmbientMuted}
            ambientVolume={ambientVolume}
            onToggleVoice={handleToggleVoice}
            onToggleMusic={handleToggleMusic}
            onMusicVolumeChange={handleMusicVolumeChange}
            onToggleAmbient={handleToggleAmbient}
            onAmbientVolumeChange={handleAmbientVolumeChange}
          />

          <button
            type="button"
            onClick={handleStartMission}
            className="min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-2xl bg-white/85 hover:bg-white border-2 border-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0"
          >
            <span className="hidden min-[390px]:inline">Lewati</span>
            <FastForward className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <ExitConfirmButton
            onConfirmExit={handleExit}
            message="Petualangan saat ini akan dihentikan dan kembali ke halaman utama."
          />
        </div>
      </header>

      {/* Soft-Fade Storybook Stage (100% Uniform with PrologueStage) */}
      <div className="flex-1 min-h-0 w-full flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={`bonus2-slide-${currentSlide.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: 'easeInOut' }}
            className="prologue-stage-grid"
          >
            <div className="prologue-left-column">
              {/* Area 1: Kotak Dialog dengan jarak aman konsisten di atas karakter */}
              <section
                aria-label="Dialog Prolog Level Bonus 2"
                className="prologue-area-dialog pt-5 pb-3 mb-5 sm:mb-7"
              >
                <div className="prologue-bubble relative bg-white rounded-3xl border-4 border-amber-300 px-4 pt-5 pb-3.5 sm:px-6 sm:pt-5 sm:pb-4 shadow-[0_10px_26px_rgba(15,23,42,0.1)]">
                  {/* Speaker Name Label */}
                  <div
                    className={`absolute -top-4 left-4 sm:left-6 inline-flex items-center px-3.5 py-1 rounded-2xl font-display font-bold text-xs sm:text-sm shadow-xs ${speakerMeta.speakerAccentBg} ${speakerMeta.speakerAccentText}`}
                  >
                    {currentSlide.speakerLabel}
                  </div>

                  <DialogueText
                    key={`b2-${currentSlide.id}-${replayCount}`}
                    text={currentSlide.dialogue}
                    slideId={100 + currentSlide.id}
                    replayCount={replayCount}
                    durationSec={slideDurationSec}
                  />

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

              {/* Area 3 (Portrait/Desktop: tepat di bawah pijakan karakter; Mobile Landscape: di bawah kotak dialog) */}
              <div className="prologue-area-actions flex justify-center pt-1 pb-2 z-20">
                <div className="relative inline-flex justify-center shrink-0">
                  <motion.button
                    type="button"
                    onClick={handleStartMission}
                    animate={
                      isAudioFinished || currentSlide.isFinalSlide
                        ? { scale: [1, 1.03, 1] }
                        : { scale: 1 }
                    }
                    transition={
                      isAudioFinished || currentSlide.isFinalSlide
                        ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                        : undefined
                    }
                    className="min-h-[48px] sm:min-h-[54px] px-7 sm:px-8 py-2.5 sm:py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-base sm:text-xl shadow-[0_5px_0_#d97706,0_10px_20px_rgba(217,119,6,0.22)] active:shadow-[0_2px_0_#d97706] flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-colors whitespace-nowrap"
                  >
                    <Footprints
                      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Bantu Sekarang</span>
                  </motion.button>
                  <TapHintCursor />
                </div>
              </div>
            </div>

            {/* Area 2: Karakter dalam Fixed Container sejajar di garis pijakan yang sama */}
            <section
              aria-label="Panggung Prolog Level Bonus 2"
              className="prologue-area-character w-full"
            >
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: 'easeOut' }}
                className="w-full flex items-end justify-center"
              >
                <CharacterSlot
                  characterId={currentSlide.speakerId}
                  expression={currentSlide.expression}
                  customSrc={currentSlide.customCharacterSrc}
                  imageScaleClassName={currentSlide.imageScaleClassName}
                  fixedHeightClassName="prologue-char-fixed-height"
                  isSpeaking
                  isDimmed={false}
                  sizeClassName="prologue-char-solo"
                />
              </motion.div>
            </section>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle Bottom Story Progress Indicator (Clickable for Companion Navigation) */}
      <nav
        aria-label="Progres Cerita Prolog Level Bonus 2"
        className="shrink-0 w-full flex flex-col items-center gap-0.5 pt-1 z-20"
      >
        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
          {BONUS2_PROLOGUE_SLIDES.map((slide, idx) => {
            const isCurrent = idx === slideIndex;
            const isPassed = idx < slideIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleJumpToSlide(idx)}
                aria-label={`Dialog ${idx + 1} dari ${totalSlides}`}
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
