import React from 'react';
import { motion } from 'framer-motion';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  scale: number;
  rotate: number;
  delay: number;
  color: string;
  isFourPoint?: boolean;
}

const BURST_PARTICLES: BurstParticle[] = [
  { id: 0, x: 0, y: -36, scale: 1.15, rotate: 45, delay: 0, color: '#FACC15' },
  { id: 1, x: 28, y: -26, scale: 0.9, rotate: 90, delay: 0.04, color: '#FDE047', isFourPoint: true },
  { id: 2, x: 38, y: 2, scale: 1.05, rotate: -55, delay: 0.02, color: '#FB923C' },
  { id: 3, x: 24, y: 28, scale: 0.85, rotate: 75, delay: 0.06, color: '#34D399', isFourPoint: true },
  { id: 4, x: 0, y: 34, scale: 0.95, rotate: -40, delay: 0.03, color: '#FBBF24' },
  { id: 5, x: -26, y: 26, scale: 0.85, rotate: 60, delay: 0.05, color: '#FB7185', isFourPoint: true },
  { id: 6, x: -36, y: -2, scale: 1.05, rotate: -70, delay: 0.01, color: '#FDE047' },
  { id: 7, x: -24, y: -28, scale: 0.9, rotate: 40, delay: 0.04, color: '#FBBF24', isFourPoint: true },
];

export const CollectibleBurst: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center z-50 overflow-visible"
    >
      {/* Warm golden flash ring */}
      <motion.div
        initial={{ scale: 0.3, opacity: 0.85 }}
        animate={{ scale: 1.4, opacity: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="absolute w-[68%] h-[68%] rounded-full border-4 border-amber-300 bg-yellow-200/45 shadow-[0_0_20px_rgba(250,204,21,0.75)]"
      />

      {/* Twinkling star particles bursting outward */}
      {BURST_PARTICLES.map((p) => (
        <motion.svg
          key={p.id}
          viewBox="0 0 24 24"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0, rotate: 0 }}
          animate={{
            x: [0, p.x * 0.72, p.x],
            y: [0, p.y * 0.72, p.y - 6],
            scale: [0.35, p.scale * 1.25, p.scale * 0.8, 0],
            opacity: [0, 1, 1, 0],
            rotate: [0, p.rotate, p.rotate * 1.5],
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.68,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute w-4 h-4 sm:w-5 sm:h-5 drop-shadow-[0_1px_3px_rgba(217,119,6,0.45)]"
        >
          {p.isFourPoint ? (
            <path
              d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z"
              fill={p.color}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M12 2.2L14.9 8.2L21.5 9.1L16.7 13.7L17.9 20.3L12 17.1L6.1 20.3L7.3 13.7L2.5 9.1L9.1 8.2L12 2.2Z"
              fill={p.color}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}
        </motion.svg>
      ))}
    </div>
  );
};
