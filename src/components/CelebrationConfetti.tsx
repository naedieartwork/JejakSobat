import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type ConfettiShape = 'ribbon' | 'circle' | 'star' | 'diamond';

interface ConfettiPiece {
  id: number;
  shape: ConfettiShape;
  color: string;
  width: number;
  height: number;
  peakX: number;
  peakY: number;
  endX: number;
  endY: number;
  rotateMid: number;
  rotateEnd: number;
  duration: number;
  delay: number;
}

const CONFETTI_COLORS = [
  '#FACC15', // Warm Gold
  '#10B981', // Park Emerald
  '#FB7185', // Coral Pink
  '#38BDF8', // Sky Blue
  '#FB923C', // Carrot Orange
  '#A78BFA', // Soft Lavender
  '#4ADE80', // Fresh Lime
  '#F43F5E', // Apple Red
];

const SHAPES: ConfettiShape[] = ['ribbon', 'star', 'circle', 'diamond', 'ribbon'];

// Deterministic radial burst radiating from the center of the viewport
const CONFETTI_PIECES: ConfettiPiece[] = Array.from({ length: 42 }, (_, idx) => {
  const angleRad = ((idx / 42) * Math.PI * 2) + ((idx % 3) - 1) * 0.08;
  const ringFactor = idx % 3 === 0 ? 1.15 : idx % 3 === 1 ? 0.85 : 0.6;
  const spreadRadius = (130 + (idx % 5) * 32) * ringFactor;

  const dirX = Math.cos(angleRad);
  const dirY = Math.sin(angleRad);

  // Bias upward pop slightly before gravity pulls pieces downward
  const peakX = Math.round(dirX * spreadRadius * 0.72);
  const peakY = Math.round(dirY * spreadRadius * 0.72 - 75);
  const endX = Math.round(dirX * spreadRadius * 1.18 + ((idx % 2 === 0 ? 1 : -1) * 18));
  const endY = Math.round(dirY * spreadRadius * 0.85 + 150 + (idx % 4) * 28);

  const shape = SHAPES[idx % SHAPES.length];
  const isRibbon = shape === 'ribbon';

  return {
    id: idx,
    shape,
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    width: isRibbon ? 10 + (idx % 3) * 3 : 12 + (idx % 3) * 2,
    height: isRibbon ? 18 + (idx % 3) * 4 : 12 + (idx % 3) * 2,
    peakX,
    peakY,
    endX,
    endY,
    rotateMid: (idx % 2 === 0 ? 1 : -1) * (140 + (idx % 5) * 35),
    rotateEnd: (idx % 2 === 0 ? 1 : -1) * (320 + (idx % 4) * 65),
    duration: 1.75 + (idx % 5) * 0.16,
    delay: (idx % 6) * 0.028,
  };
});

export const CelebrationConfetti: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: [0, 0.9, 0], scale: [0.85, 1.05, 1.1] }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="w-40 h-40 rounded-full border-4 border-amber-300 bg-amber-200/35 shadow-[0_0_32px_rgba(250,204,21,0.55)]"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
    >
      {/* Joyful center starburst ring */}
      <motion.div
        initial={{ scale: 0.25, opacity: 0.9 }}
        animate={{ scale: 2.1, opacity: 0 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute w-32 h-32 sm:w-44 sm:h-44 rounded-full border-4 border-amber-300 bg-yellow-200/35 shadow-[0_0_36px_rgba(250,204,21,0.65)]"
      />

      {/* Second staggered emerald ripple */}
      <motion.div
        initial={{ scale: 0.2, opacity: 0.75 }}
        animate={{ scale: 2.45, opacity: 0 }}
        transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="absolute w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-emerald-300/80"
      />

      {/* Center-screen Framer Motion Confetti particles */}
      {CONFETTI_PIECES.map((piece) => {
        if (piece.shape === 'star') {
          return (
            <motion.svg
              key={piece.id}
              viewBox="0 0 24 24"
              initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
              animate={{
                x: [0, piece.peakX, piece.endX * 0.92, piece.endX],
                y: [0, piece.peakY, piece.endY * 0.72, piece.endY],
                scale: [0.25, 1.25, 1, 0.78],
                opacity: [0, 1, 1, 0],
                rotate: [0, piece.rotateMid, piece.rotateEnd * 0.85, piece.rotateEnd],
              }}
              transition={{
                duration: piece.duration,
                delay: piece.delay,
                times: [0, 0.22, 0.74, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ width: piece.width + 4, height: piece.height + 4 }}
              className="absolute drop-shadow-[0_2px_4px_rgba(15,23,42,0.18)]"
            >
              <path
                d="M12 2.2L14.9 8.2L21.5 9.1L16.7 13.7L17.9 20.3L12 17.1L6.1 20.3L7.3 13.7L2.5 9.1L9.1 8.2L12 2.2Z"
                fill={piece.color}
                stroke="#FFFFFF"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </motion.svg>
          );
        }

        return (
          <motion.div
            key={piece.id}
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
            animate={{
              x: [0, piece.peakX, piece.endX * 0.92, piece.endX],
              y: [0, piece.peakY, piece.endY * 0.72, piece.endY],
              scale: [0.3, 1.15, 1, 0.82],
              opacity: [0, 1, 1, 0],
              rotate: [0, piece.rotateMid, piece.rotateEnd * 0.85, piece.rotateEnd],
            }}
            transition={{
              duration: piece.duration,
              delay: piece.delay,
              times: [0, 0.22, 0.74, 1],
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              width: piece.width,
              height: piece.height,
              backgroundColor: piece.color,
            }}
            className={`absolute shadow-xs border border-white/60 ${
              piece.shape === 'circle'
                ? 'rounded-full'
                : piece.shape === 'diamond'
                  ? 'rounded-xs rotate-45'
                  : 'rounded-sm'
            }`}
          />
        );
      })}
    </div>
  );
};
