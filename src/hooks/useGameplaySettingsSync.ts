import { useCallback, useEffect, useRef } from 'react';
import { subscribeGameSettings } from '../utils/gameSettings';
import {
  setHintGuideMuted,
  setObstacleWarningMuted,
  stopHintGuideVoice,
  stopObstacleWarningVoice,
} from '../utils/soundFx';

interface UseGameplaySettingsSyncOptions {
  isPausedByUser: boolean;
  setIsSettingsOpen: (next: boolean) => void;
  setIsVoiceMuted: (next: boolean) => void;
  setIsMusicMuted: (next: boolean) => void;
  setMusicVolume: (next: number) => void;
}

/**
 * Synchronizes live global settings (from CoverSettingsModal) with active solo
 * gameplay screens and manages auto-pause/restore when opening the Settings modal.
 */
export function useGameplaySettingsSync({
  isPausedByUser,
  setIsSettingsOpen,
  setIsVoiceMuted,
  setIsMusicMuted,
  setMusicVolume,
}: UseGameplaySettingsSyncOptions) {
  const wasRunningBeforeSettingsRef = useRef(false);

  useEffect(() => {
    return subscribeGameSettings((next) => {
      const nextVoiceMuted = next.sfxMuted && next.narrationMuted;
      const nextNarrationMuted =
        next.narrationMuted || next.narrationVolume <= 0;
      setIsVoiceMuted(nextVoiceMuted);
      setObstacleWarningMuted(nextNarrationMuted);
      setHintGuideMuted(nextNarrationMuted);
      setIsMusicMuted(next.musicMuted || next.musicVolume <= 0);
      setMusicVolume(next.musicVolume);
    });
  }, [setIsVoiceMuted, setIsMusicMuted, setMusicVolume]);

  const handleSettingsOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        // Record whether gameplay was actively running (not manually paused)
        wasRunningBeforeSettingsRef.current = !isPausedByUser;
        stopObstacleWarningVoice();
        stopHintGuideVoice();
        setIsSettingsOpen(true);
      } else {
        setIsSettingsOpen(false);
        // If gameplay was running before opening Settings, clearing isSettingsOpen
        // automatically resumes timer & controls. If manually paused (isPausedByUser),
        // it remains paused.
        wasRunningBeforeSettingsRef.current = false;
      }
    },
    [isPausedByUser, setIsSettingsOpen]
  );

  return { handleSettingsOpenChange };
}
