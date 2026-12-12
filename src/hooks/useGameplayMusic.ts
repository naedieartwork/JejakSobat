import { useEffect } from 'react';
import { bgMusic, GameplayMusicMode } from '../utils/bgMusic';
import { victoryMusic } from '../utils/victoryMusic';

interface UseGameplayMusicOptions {
  showMissionBriefing: boolean;
  isCelebrating: boolean;
  isVictory: boolean;
  isGameOver: boolean;
  isTimeUp: boolean;
  livesRemaining: number;
  isPausedByUser: boolean;
  isFunFactOpen: boolean;
}

/**
 * Synchronizes local gameplay background music (audio-level.mp3) and local
 * victory background music (bgm-menang.mp3) across every level:
 * - Gameplay music: STOP on Mission Briefing, Celebration/Victory, and Game Over / Time Up;
 *   PAUSE on "Istirahat Dulu" and "Pengetahuan / Fakta Unik"; PLAY only during active maze play.
 * - Victory music: PLAY (looped) strictly while the Victory / Level Complete dialog
 *   (including Level Bonus Award Certificate) is active; STOP & reset immediately otherwise.
 */
export function useGameplayMusic({
  showMissionBriefing,
  isCelebrating,
  isVictory,
  isGameOver,
  isTimeUp,
  livesRemaining,
  isPausedByUser,
  isFunFactOpen,
}: UseGameplayMusicOptions): GameplayMusicMode {
  const mode: GameplayMusicMode =
    showMissionBriefing ||
    isCelebrating ||
    isVictory ||
    isGameOver ||
    isTimeUp ||
    livesRemaining <= 0
      ? 'stop'
      : isPausedByUser || isFunFactOpen
        ? 'pause'
        : 'play';

  useEffect(() => {
    bgMusic.syncGameplayState(mode);
  }, [mode]);

  useEffect(() => {
    if (isVictory) {
      bgMusic.stop();
      victoryMusic.start();
    } else {
      victoryMusic.stop();
    }
  }, [isVictory]);

  useEffect(() => {
    return () => {
      victoryMusic.stop();
    };
  }, []);

  return mode;
}
