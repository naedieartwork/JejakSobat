import React, { useEffect, useRef } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { GridCoord } from '../data/level1Data';
import { GameAssetImage } from './GameAssetImage';

export type FacingDirection = 'left' | 'right';

interface AnimatedMazePlayerProps {
  boardSignature: string;
  pos: GridCoord;
  cellSizeClass: string;
  defaultFacing: FacingDirection;
  facing: FacingDirection;
  hopTrigger: number;
  isDizzy: boolean;
  shakeCount: number;
  isPaused?: boolean;
  standardSrc: string;
  dizzySrc: string;
  standardAlt: string;
  dizzyAlt: string;
  standardFallback: string;
  dizzyFallback: string;
  normalFallbackClassName: string;
  sizePercentClass?: string;
  entranceClassName?: string;
}

export const AnimatedMazePlayer: React.FC<AnimatedMazePlayerProps> = ({
  boardSignature,
  pos,
  cellSizeClass,
  defaultFacing,
  facing,
  hopTrigger,
  isDizzy,
  shakeCount,
  isPaused = false,
  standardSrc,
  dizzySrc,
  standardAlt,
  dizzyAlt,
  standardFallback,
  dizzyFallback,
  normalFallbackClassName,
  sizePercentClass = 'w-[86%] h-[86%]',
  entranceClassName,
}) => {
  const hopControls = useAnimationControls();
  const shadowControls = useAnimationControls();
  const prevHopRef = useRef(hopTrigger);

  const targetScaleX = facing === defaultFacing ? 1 : -1;

  useEffect(() => {
    if (hopTrigger === 0) {
      prevHopRef.current = 0;
      hopControls.set({ y: '0%', scaleX: 1, scaleY: 1 });
      shadowControls.set({ scale: 1, opacity: 0.24 });
      return;
    }

    if (hopTrigger !== prevHopRef.current) {
      prevHopRef.current = hopTrigger;

      void hopControls.start({
        y: ['0%', '-24%', '5%', '0%'],
        scaleX: [1, 0.9, 1.12, 1],
        scaleY: [1, 1.13, 0.88, 1],
        transition: {
          duration: 0.28,
          times: [0, 0.42, 0.78, 1],
          ease: 'easeOut',
        },
      });

      void shadowControls.start({
        scale: [1, 0.72, 1.08, 1],
        opacity: [0.24, 0.14, 0.28, 0.24],
        transition: {
          duration: 0.28,
          times: [0, 0.42, 0.78, 1],
          ease: 'easeOut',
        },
      });
    }
  }, [hopTrigger, hopControls, shadowControls]);

  return (
    <motion.div
      key={boardSignature}
      initial={false}
      animate={{
        x: `${pos.col * 100}%`,
        y: `${pos.row * 100}%`,
      }}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 28,
      }}
      className={`pointer-events-none absolute top-0 left-0 ${cellSizeClass} p-0.5 sm:p-1 z-40 flex items-center justify-center`}
    >
      {/* Opening Staggered Pop-In Wave 3 Layer (wraps shadow + character together) */}
      <div
        className={`relative w-full h-full flex items-center justify-center ${
          entranceClassName ?? ''
        }`}
      >
        {/* Grounded tile shadow that shrinks slightly during jump arc */}
        <motion.div
          aria-hidden="true"
          animate={shadowControls}
          initial={{ scale: 1, opacity: 0.24 }}
          className="absolute bottom-[6%] w-[56%] h-[11%] rounded-full bg-emerald-950 blur-[2px]"
        />

        {/* Hop arc + squash & stretch layer */}
        <motion.div
          animate={hopControls}
          initial={{ y: '0%', scaleX: 1, scaleY: 1 }}
          style={{ transformOrigin: '50% 90%' }}
          className={`${sizePercentClass} flex items-center justify-center`}
        >
          {/* Smooth horizontal facing flip (preserved during Up/Down moves) */}
          <motion.div
            initial={false}
            animate={{ scaleX: targetScaleX }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="w-full h-full flex items-center justify-center"
          >
            {/* Obstacle collision dizzy shake */}
            <motion.div
              key={isDizzy ? `dizzy-${shakeCount}` : 'normal'}
              animate={
                isDizzy
                  ? {
                      x: [0, -6, 6, -5, 5, -3, 3, 0],
                      rotate: [0, -6, 6, -4, 4, 0],
                    }
                  : { x: 0, rotate: 0 }
              }
              transition={{ duration: 0.45 }}
              className="w-full h-full flex items-center justify-center"
            >
              {/* Subtle idle breathing animation */}
              <motion.div
                animate={
                  !isDizzy && !isPaused
                    ? {
                        scaleX: [1, 1.03, 0.99, 1],
                        scaleY: [1, 0.97, 1.035, 1],
                        y: ['0%', '1.5%', '-1.5%', '0%'],
                      }
                    : { scaleX: 1, scaleY: 1, y: '0%' }
                }
                transition={
                  !isDizzy && !isPaused
                    ? {
                        duration: 2.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                    : { duration: 0.2 }
                }
                style={{ transformOrigin: '50% 92%' }}
                className="w-full h-full flex items-center justify-center drop-shadow-[0_5px_8px_rgba(15,23,42,0.24)]"
              >
                <GameAssetImage
                  src={isDizzy ? dizzySrc : standardSrc}
                  alt={isDizzy ? dizzyAlt : standardAlt}
                  fallbackLabel={isDizzy ? dizzyFallback : standardFallback}
                  fallbackClassName={
                    isDizzy
                      ? 'bg-rose-100 text-rose-900 border-rose-400'
                      : normalFallbackClassName
                  }
                  className="w-full h-full object-contain"
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};
