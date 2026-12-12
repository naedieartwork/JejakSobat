import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { HintDirection } from '../data/level1Data';

interface HintCellOverlayProps {
  direction: HintDirection;
  stepIndex?: number;
  isDestination?: boolean;
  variant?: 'manual' | 'smart';
}

const DIRECTION_OFFSETS: Record<HintDirection, { x: number[]; y: number[] }> = {
  up: { x: [0, 0, 0], y: [2, -4, 2] },
  down: { x: [0, 0, 0], y: [-2, 4, -2] },
  left: { x: [2, -4, 2], y: [0, 0, 0] },
  right: { x: [-2, 4, -2], y: [0, 0, 0] },
};

const ARROW_ICON_MAP: Record<
  HintDirection,
  React.ComponentType<{ className?: string }>
> = {
  up: ArrowUp,
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
};

export const HintCellOverlay: React.FC<HintCellOverlayProps> = ({
  direction,
  stepIndex = 0,
  isDestination = true,
  variant = 'manual',
}) => {
  const Icon = ARROW_ICON_MAP[direction];
  const offset = DIRECTION_OFFSETS[direction];
  const staggerDelay = Math.min(stepIndex, 6) * 0.14;
  const isSmartIdle = variant === 'smart';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.22, delay: staggerDelay }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
    >
      {/* Sequential Sparkling Golden-Emerald Tile Highlight */}
      <motion.div
        animate={{
          opacity: isSmartIdle ? [0.42, 0.88, 0.42] : [0.48, 0.95, 0.48],
        }}
        transition={{
          duration: 1.15,
          delay: staggerDelay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute inset-0 bg-gradient-to-br from-yellow-300/60 via-amber-200/45 to-emerald-300/55 ring-3 ring-inset ${
          isDestination
            ? 'ring-amber-400 shadow-[inset_0_0_22px_rgba(250,204,21,0.85)]'
            : 'ring-emerald-400/90 shadow-[inset_0_0_16px_rgba(52,211,153,0.7)]'
        }`}
      />

      {isDestination && !isSmartIdle ? (
        /* Animated Avatar Murid Guide on the Furthest Step Destination Cell */
        <motion.div
          initial={{ scale: 0.5, y: 8, opacity: 0 }}
          animate={{
            scale: [0.95, 1.08, 0.95],
            y: [0, -4, 0],
            opacity: 1,
          }}
          transition={{
            opacity: { duration: 0.22, delay: staggerDelay },
            scale: {
              duration: 1.05,
              delay: staggerDelay,
              repeat: Infinity,
              ease: 'easeInOut',
            },
            y: {
              duration: 1.05,
              delay: staggerDelay,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
          className="relative flex items-center justify-center"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white p-0.5 border-2 border-amber-400 shadow-[0_4px_14px_rgba(217,119,6,0.55)] overflow-hidden">
            <img
              src="/assets/ui/avatar-murid.png"
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow-xs">
            <Icon className="w-3 h-3 stroke-[3.25]" />
          </span>
        </motion.div>
      ) : isDestination && isSmartIdle ? (
        /* Smart Idle Hint Destination: Keep collectible visible with pulsing corner direction badge */
        <motion.span
          animate={{ x: offset.x, y: offset.y, scale: [0.95, 1.12, 0.95] }}
          transition={{
            duration: 1.0,
            delay: staggerDelay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute bottom-0.5 right-0.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-400 border-2 border-white text-amber-950 shadow-[0_3px_8px_rgba(217,119,6,0.5)] flex items-center justify-center"
        >
          <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3.25]" />
        </motion.span>
      ) : (
        /* Translucent Animated Step Arrow Indicator */
        <motion.div
          animate={{ x: offset.x, y: offset.y, scale: [0.94, 1.06, 0.94] }}
          transition={{
            duration: 1.0,
            delay: staggerDelay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-amber-400/85 backdrop-blur-[2px] border-2 border-white/95 text-amber-950 shadow-[0_3px_10px_rgba(217,119,6,0.4)] flex items-center justify-center"
        >
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3.25]" />
        </motion.div>
      )}
    </motion.div>
  );
};
