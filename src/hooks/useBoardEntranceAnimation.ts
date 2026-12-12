import { useCallback, useEffect, useRef, useState } from 'react';
import { playPopSound, stopPopSounds } from '../utils/soundFx';

interface UseBoardEntranceAnimationOptions {
  /** True once the briefing/prologue is dismissed and the maze board is active */
  isActive: boolean;
  /** Unique board signature; changing it automatically restarts the entrance animation */
  boardSignature: string;
  /** Ordered list of collectible cell keys (e.g., board.apples.map(coordKey)) for Wave 2 */
  collectibleKeys: string[];
  /** Optional level-level mute flag (in addition to Efek Suara / SFX settings) */
  isMuted?: boolean;
}

export interface BoardEntranceAnimationState {
  /** True during the ~1.1s opening animation; locks D-pad, keyboard, hints, pause & timer */
  isAnimating: boolean;
  /** CSS class for Wave 1 obstacles and finish goal */
  wave1Class: string;
  /** CSS class for a specific Wave 2 collectible key */
  getCollectiblePopClass: (key: string) => string;
  /** CSS class for Wave 3 main player character */
  playerPopClass: string;
  /** Explicitly triggers a fresh entrance run (e.g. on Retry) */
  replayEntrance: () => void;
}

const WAVE1_START_MS = 250;
const WAVE2_START_MS = 460;
const PLAYER_SETTLE_MS = 300;

interface VisibleWaveState {
  runKey: string | null;
  wave1Visible: boolean;
  visibleCollectibles: string[];
  playerVisible: boolean;
}

const EMPTY_WAVE_STATE: VisibleWaveState = {
  runKey: null,
  wave1Visible: false,
  visibleCollectibles: [],
  playerVisible: false,
};

export function useBoardEntranceAnimation({
  isActive,
  boardSignature,
  collectibleKeys,
  isMuted = false,
}: UseBoardEntranceAnimationOptions): BoardEntranceAnimationState {
  const [retryCount, setRetryCount] = useState(0);
  const [completedRunKey, setCompletedRunKey] = useState<string | null>(null);
  const [waveState, setWaveState] =
    useState<VisibleWaveState>(EMPTY_WAVE_STATE);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const collectibleKeysRef = useRef(collectibleKeys);
  collectibleKeysRef.current = collectibleKeys;

  const activeRunKey = isActive ? `${boardSignature}#${retryCount}` : null;

  const replayEntrance = useCallback(() => {
    stopPopSounds();
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!activeRunKey) {
      stopPopSounds();
      setWaveState(EMPTY_WAVE_STATE);
      return;
    }

    const timers: number[] = [];
    const rafIds: number[] = [];
    const items = [...collectibleKeysRef.current];
    const staggerMs = items.length > 5 ? 85 : 90;
    const lastCollectibleMs =
      items.length > 0
        ? WAVE2_START_MS + (items.length - 1) * staggerMs
        : WAVE2_START_MS;
    const wave3StartMs = Math.max(850, lastCollectibleMs + 130);
    const unlockMs = wave3StartMs + PLAYER_SETTLE_MS;

    const triggerSyncedPopAudio = () => {
      const id = window.requestAnimationFrame(() => {
        playPopSound(isMutedRef.current);
      });
      rafIds.push(id);
    };

    // Immediately lock board in empty state (all entities scale(0) & opacity(0)) for 250ms
    setWaveState({
      runKey: activeRunKey,
      wave1Visible: false,
      visibleCollectibles: [],
      playerVisible: false,
    });

    // Wave 1 (250ms): All obstacles & finish goal pop in
    timers.push(
      window.setTimeout(() => {
        setWaveState((prev) =>
          prev.runKey === activeRunKey
            ? { ...prev, wave1Visible: true }
            : prev
        );
        triggerSyncedPopAudio();
      }, WAVE1_START_MS)
    );

    // Wave 2 (460ms+): Collectibles pop in one by one with crisp 85ms-90ms stagger
    items.forEach((key, idx) => {
      const delayMs = WAVE2_START_MS + idx * staggerMs;
      timers.push(
        window.setTimeout(() => {
          setWaveState((prev) =>
            prev.runKey === activeRunKey
              ? {
                  ...prev,
                  visibleCollectibles: prev.visibleCollectibles.includes(key)
                    ? prev.visibleCollectibles
                    : [...prev.visibleCollectibles, key],
                }
              : prev
          );
          triggerSyncedPopAudio();
        }, delayMs)
      );
    });

    // Wave 3 (~850ms+): Main character pops in last so child's eyes lock onto player
    timers.push(
      window.setTimeout(() => {
        setWaveState((prev) =>
          prev.runKey === activeRunKey
            ? { ...prev, playerVisible: true }
            : prev
        );
        triggerSyncedPopAudio();
      }, wave3StartMs)
    );

    // Unlock controls once main character pop-in settles
    timers.push(
      window.setTimeout(() => {
        setCompletedRunKey(activeRunKey);
      }, unlockMs)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      rafIds.forEach((id) => window.cancelAnimationFrame(id));
      stopPopSounds();
    };
  }, [activeRunKey]);

  const isCurrentRun =
    activeRunKey !== null && waveState.runKey === activeRunKey;
  const isAnimating =
    activeRunKey !== null && completedRunKey !== activeRunKey;

  const wave1Class =
    isCurrentRun && waveState.wave1Visible
      ? 'animate-pop-in-bounce'
      : 'maze-entity-hidden';

  const playerPopClass =
    isCurrentRun && waveState.playerVisible
      ? 'animate-pop-in-bounce'
      : 'maze-entity-hidden';

  const getCollectiblePopClass = useCallback(
    (key: string): string => {
      if (isCurrentRun && waveState.visibleCollectibles.includes(key)) {
        return 'animate-pop-in-bounce';
      }
      return 'maze-entity-hidden';
    },
    [isCurrentRun, waveState.visibleCollectibles]
  );

  return {
    isAnimating,
    wave1Class,
    getCollectiblePopClass,
    playerPopClass,
    replayEntrance,
  };
}
