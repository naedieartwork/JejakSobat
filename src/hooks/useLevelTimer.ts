import { useCallback, useEffect, useRef, useState } from 'react';

interface UseLevelTimerOptions {
  totalSeconds: number;
  isPaused: boolean;
  onTimeUp?: () => void;
}

export function useLevelTimer({
  totalSeconds,
  isPaused,
  onTimeUp,
}: UseLevelTimerOptions) {
  const totalMs = Math.max(1000, totalSeconds * 1000);
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const [isTimeUp, setIsTimeUp] = useState(false);

  const remainingMsRef = useRef(totalMs);
  const lastTickRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);
  const onTimeUpRef = useRef(onTimeUp);
  onTimeUpRef.current = onTimeUp;

  useEffect(() => {
    if (isPaused || isTimeUp) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const prev = lastTickRef.current ?? now;
      const elapsed = Math.max(0, now - prev);
      lastTickRef.current = now;

      const next = Math.max(0, remainingMsRef.current - elapsed);
      remainingMsRef.current = next;
      setRemainingMs(next);

      if (next === 0 && !triggeredRef.current) {
        triggeredRef.current = true;
        setIsTimeUp(true);
        onTimeUpRef.current?.();
      }
    }, 100);

    return () => {
      window.clearInterval(intervalId);
      lastTickRef.current = null;
    };
  }, [isPaused, isTimeUp]);

  const resetTimer = useCallback(() => {
    const freshMs = Math.max(1000, totalSeconds * 1000);
    triggeredRef.current = false;
    lastTickRef.current = null;
    remainingMsRef.current = freshMs;
    setIsTimeUp(false);
    setRemainingMs(freshMs);
  }, [totalSeconds]);

  return {
    remainingMs,
    isTimeUp,
    resetTimer,
  };
}
