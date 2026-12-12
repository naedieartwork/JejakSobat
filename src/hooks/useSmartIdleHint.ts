import { useCallback, useEffect, useRef, useState } from 'react';
import {
  findSmartIdleHintSteps,
  GeneratedBoard,
  GridCoord,
  HintStep,
} from '../data/level1Data';

interface UseSmartIdleHintOptions {
  board: GeneratedBoard;
  currentPos: GridCoord;
  collectedKeys: string[];
  isPaused: boolean;
  isManualHintActive: boolean;
  idleDelayMs?: number;
}

export function useSmartIdleHint({
  board,
  currentPos,
  collectedKeys,
  isPaused,
  isManualHintActive,
  idleDelayMs = 10_200,
}: UseSmartIdleHintOptions) {
  const [smartHintSteps, setSmartHintSteps] = useState<HintStep[]>([]);
  const [activityTick, setActivityTick] = useState(0);
  const timerRef = useRef<number | null>(null);

  const collectedSignature = collectedKeys.join(',');

  const notifyActivity = useCallback(() => {
    setSmartHintSteps([]);
    setActivityTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (isPaused || isManualHintActive) {
      setSmartHintSteps([]);
      return;
    }

    timerRef.current = window.setTimeout(() => {
      const steps = findSmartIdleHintSteps(board, currentPos, collectedKeys);
      setSmartHintSteps(steps);
    }, idleDelayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    board.signature,
    currentPos.row,
    currentPos.col,
    collectedSignature,
    isPaused,
    isManualHintActive,
    activityTick,
    idleDelayMs,
  ]);

  return {
    smartHintSteps,
    notifyActivity,
  };
}
