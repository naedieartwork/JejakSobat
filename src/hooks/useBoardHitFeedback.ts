import { useCallback, useEffect, useRef, useState } from 'react';
import { useAnimationControls } from 'framer-motion';

const BOARD_HIT_ALERT_DURATION_MS = 700; // 0.7s red glow warning (0.6s–0.8s)

export function useBoardHitFeedback() {
  const [isBoardHitAlert, setIsBoardHitAlert] = useState(false);
  const boardShakeControls = useAnimationControls();
  const timerRef = useRef<number | null>(null);

  const triggerBoardHit = useCallback(() => {
    setIsBoardHitAlert(true);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setIsBoardHitAlert(false);
      timerRef.current = null;
    }, BOARD_HIT_ALERT_DURATION_MS);

    void boardShakeControls.start({
      x: [0, -7, 6, -5, 4, -2, 0],
      transition: {
        duration: 0.44,
        ease: 'easeInOut',
      },
    });
  }, [boardShakeControls]);

  const resetBoardHit = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsBoardHitAlert(false);
    boardShakeControls.set({ x: 0 });
  }, [boardShakeControls]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    isBoardHitAlert,
    boardShakeControls,
    triggerBoardHit,
    resetBoardHit,
  };
}
