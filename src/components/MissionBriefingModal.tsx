import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Footprints, Volume2 } from 'lucide-react';
import {
  MissionBriefingConfig,
  REGULAR_MISSION_CHARACTER_IMG,
} from '../data/missionBriefings';
import { bgMusic } from '../utils/bgMusic';
import { briefingMusic } from '../utils/briefingMusic';
import { playSoftChime } from '../utils/speech';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import {
  getEffectiveNarrationScale,
  subscribeGameSettings,
} from '../utils/gameSettings';
import { LevelBonusSceneHeader } from './LevelBonusSceneHeader';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { voiceControl } from '../utils/voiceControl';

interface MissionBriefingModalProps {
  mission: MissionBriefingConfig;
  isVoiceMuted: boolean;
  onStartMission: () => void;
}

export const MissionBriefingModal: React.FC<MissionBriefingModalProps> = ({
  mission,
  isVoiceMuted,
  onStartMission,
}) => {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const [isNarrationSettingMuted, setIsNarrationSettingMuted] = useState(
    () => getEffectiveNarrationScale() <= 0
  );

  useEffect(() => {
    return subscribeGameSettings((settings) => {
      const nextMuted = settings.narrationMuted || settings.narrationVolume <= 0;
      setIsNarrationSettingMuted(nextMuted);
      if (nextMuted) {
        setIsAudioPlaying(false);
        briefingMusic.setDucked(false);
      }
    });
  }, []);

  const isNarrationMuted = isVoiceMuted || isNarrationSettingMuted;
  const hasLocalAudio = Boolean(mission.audioSrc) && !audioUnavailable;
  const characterImgSrc =
    mission.characterImgSrc || REGULAR_MISSION_CHARACTER_IMG;

  const stopNarration = useCallback(() => {
    stopLocalVoice();
    setIsAudioPlaying(false);
    briefingMusic.setDucked(false);
  }, []);

  const playNarration = useCallback(() => {
    if (!mission.audioSrc || isNarrationMuted) {
      stopNarration();
      return;
    }

    playLocalVoice(mission.audioSrc, {
      isMuted: isNarrationMuted,
      onStart: () => {
        setIsAudioPlaying(true);
        briefingMusic.setDucked(true);
      },
      onEnd: () => {
        setIsAudioPlaying(false);
        briefingMusic.setDucked(false);
      },
      onError: () => {
        setIsAudioPlaying(false);
        setAudioUnavailable(true);
        briefingMusic.setDucked(false);
      },
    });
  }, [mission.audioSrc, isNarrationMuted, stopNarration]);

  // Play looping local musik-briefing.mp3 strictly while MissionBriefingModal is mounted
  useEffect(() => {
    bgMusic.stop();
    briefingMusic.start();
    return () => {
      briefingMusic.stop();
    };
  }, []);

  useEffect(() => {
    setAudioUnavailable(false);
  }, [mission.audioSrc]);

  // Autoplay local briefing recording when available & not muted; stop cleanly on mute or unmount
  useEffect(() => {
    if (mission.audioSrc && !isNarrationMuted) {
      const startTimer = window.setTimeout(() => {
        playNarration();
      }, 150);

      return () => {
        window.clearTimeout(startTimer);
        stopNarration();
      };
    }

    stopNarration();
    return () => {
      stopNarration();
    };
  }, [mission.audioSrc, isNarrationMuted, playNarration, stopNarration]);

  const handleReplayClick = () => {
    if (!hasLocalAudio || isNarrationMuted) return;
    playNarration();
  };

  const handleStartClick = useCallback(() => {
    briefingMusic.stop();
    stopNarration();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    onStartMission();
  }, [isVoiceMuted, onStartMission, stopNarration]);

  useEffect(() => {
    return voiceControl.registerPrimaryAction(handleStartClick);
  }, [handleStartClick]);

  const isOrangeTheme = mission.accentColor === 'orange';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-briefing-badge"
      aria-describedby="mission-briefing-text"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-emerald-950/50 backdrop-blur-xs overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={`relative w-full max-w-2xl max-h-[94dvh] overflow-x-hidden overflow-y-auto bg-white rounded-[28px] border-4 ${
          isOrangeTheme ? 'border-orange-300' : 'border-amber-300'
        } px-5 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-9 landscape:px-5 landscape:pt-4 landscape:pb-8 sm:landscape:px-6 sm:landscape:pt-5 sm:landscape:pb-9 shadow-[0_24px_60px_rgba(6,78,59,0.34)]`}
      >
        {/* Top-Right Microphone Toggle + Speaker / Replay Narration Button */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5">
          <VoiceControlToggleButton size="compact" />
          {hasLocalAudio && (
            <button
              type="button"
              onClick={handleReplayClick}
              disabled={isNarrationMuted}
              aria-label={
                isNarrationMuted
                  ? 'Suara narasi sedang dimatikan'
                  : 'Putar ulang suara penjelasan misi'
              }
              title={
                isNarrationMuted
                  ? 'Suara narasi dimatikan'
                  : 'Putar ulang suara misi'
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

        {mission.sceneVariant === 'bonus_park' ? (
          /* Full-Width Storytelling Top Scene Header -> Green Badge -> Narrative -> CTA (Level Bonus untouched) */
          <div className="flex flex-col items-center text-center gap-3.5 sm:gap-4">
            <LevelBonusSceneHeader />

            <div>
              <span
                id="mission-briefing-badge"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-1.5 rounded-2xl font-display font-bold text-xs sm:text-base tracking-wide shadow-xs max-w-full text-center bg-emerald-600 text-white"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{mission.badgeText}</span>
              </span>
            </div>

            <p
              id="mission-briefing-text"
              className="font-body font-extrabold text-base sm:text-xl md:text-[22px] landscape:text-base sm:landscape:text-lg text-slate-800 leading-snug sm:leading-relaxed [text-wrap:balance] m-0 max-w-xl"
            >
              {mission.description}
            </p>

            <div className="relative inline-flex w-full sm:w-auto justify-center shrink-0 mb-3">
              <button
                type="button"
                data-voice-primary="true"
                onClick={handleStartClick}
                className="w-full sm:w-auto min-h-[52px] sm:min-h-[56px] landscape:min-h-[46px] px-8 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-lg sm:text-xl shadow-[0_5px_0_#d97706,0_10px_20px_rgba(217,119,6,0.22)] active:shadow-[0_2px_0_#d97706] flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all whitespace-nowrap shrink-0"
              >
                <Footprints className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Bantu Sekarang</span>
              </button>
              <TapHintCursor />
            </div>
          </div>
        ) : (
          /* Regular Levels: Combined Bu Guru & Murid Illustration + Badge + Icon Flow Capsule + Description + CTA */
          <div className="flex flex-col md:flex-row landscape:flex-row items-center gap-2.5 sm:gap-5">
            {/* Combined Bu Guru & Murid Illustration Slot */}
            <div
              className={`w-36 min-[390px]:w-40 sm:w-44 md:w-52 lg:w-56 landscape:w-36 sm:landscape:w-44 aspect-square shrink-0 rounded-2xl bg-white flex items-center justify-center overflow-hidden ${
                hasLocalAudio ? 'mx-10 md:mx-0 landscape:mx-0' : ''
              }`}
            >
              {!hasImageError ? (
                <img
                  src={characterImgSrc}
                  alt={
                    mission.characterImgAlt ||
                    'Bu Guru dan murid penjelajah menjelaskan misi'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setHasImageError(true)}
                  className="w-full h-full object-contain select-none"
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full rounded-2xl border-3 border-dashed border-amber-300 bg-amber-50 flex flex-col items-center justify-center gap-2 p-3 text-amber-900">
                  <Compass className="w-12 h-12 text-amber-600" aria-hidden="true" />
                  <span className="font-display font-bold text-sm text-center">
                    Penjelajah Siap!
                  </span>
                </div>
              )}
            </div>

            {/* Info, Visual Icon Flow & Action Column */}
            <div className="flex-1 min-w-0 flex flex-col items-center md:items-start landscape:items-start text-center md:text-left landscape:text-left gap-2.5 sm:gap-3.5">
              {/* Level Title Badge */}
              <div className={hasLocalAudio ? 'pr-0 md:pr-12 landscape:pr-12' : ''}>
                <span
                  id="mission-briefing-badge"
                  className={`inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-2xl font-display font-bold text-xs sm:text-base tracking-wide shadow-xs max-w-full text-center ${
                    isOrangeTheme
                      ? 'bg-orange-500 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{mission.badgeText}</span>
                </span>
              </div>

              {/* 3-Step Visual Mission Icon Flow Capsule */}
              {mission.iconFlow && (
                <div
                  aria-label={`Alur misi: ${mission.iconFlow
                    .map((step) => step.alt)
                    .join(' lalu ')}`}
                  className={`inline-flex items-center justify-center gap-1.5 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 rounded-full border-2 shadow-2xs max-w-full ${
                    isOrangeTheme
                      ? 'bg-orange-50/90 border-orange-200/90'
                      : 'bg-emerald-50/90 border-emerald-200/90'
                  }`}
                >
                  {mission.iconFlow.map((step, idx) => (
                    <React.Fragment key={`${step.alt}-${idx}`}>
                      <div className="w-9 h-9 sm:w-11 sm:h-11 landscape:w-8 landscape:h-8 sm:landscape:w-10 sm:landscape:h-10 rounded-full bg-white border border-slate-200/80 shadow-2xs p-1 flex items-center justify-center shrink-0">
                        <img
                          src={step.src}
                          alt={step.alt}
                          title={step.alt}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="w-full h-full object-contain select-none"
                        />
                      </div>
                      {idx < mission.iconFlow!.length - 1 && (
                        <ArrowRight
                          className={`w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 stroke-[2.75] ${
                            isOrangeTheme
                              ? 'text-orange-500'
                              : 'text-emerald-600'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Clear Kid-Friendly Mission Instruction */}
              <p
                id="mission-briefing-text"
                className="font-body font-extrabold text-base min-[390px]:text-lg sm:text-xl md:text-[21px] landscape:text-sm sm:landscape:text-lg text-slate-800 leading-snug sm:leading-relaxed [text-wrap:balance] m-0"
              >
                {mission.description}
              </p>

              {/* Primary CTA Button: Bantu Sekarang */}
              <div className="relative inline-flex w-full sm:w-auto justify-center shrink-0 mt-0.5 mb-3">
                <button
                  type="button"
                  data-voice-primary="true"
                  onClick={handleStartClick}
                  className="w-full sm:w-auto min-h-[48px] sm:min-h-[54px] landscape:min-h-[44px] px-7 py-2.5 sm:py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-base sm:text-xl shadow-[0_5px_0_#d97706,0_10px_20px_rgba(217,119,6,0.22)] active:shadow-[0_2px_0_#d97706] flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all whitespace-nowrap shrink-0"
                >
                  <Footprints className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
                  <span>Bantu Sekarang</span>
                </button>
                <TapHintCursor />
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
