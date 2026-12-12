import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface CreditScreenProps {
  onComplete: () => void;
}

export const CreditScreen: React.FC<CreditScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <motion.section
      aria-label="Kredit Studio"
      role="status"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="fixed inset-0 z-50 h-dvh w-full overflow-hidden flex flex-col items-center justify-center bg-[#FAFDF8] select-none"
    >
        {/* Modern Minimalist Geometric Hexagon Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-5 sm:mb-6 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 120 120"
            className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_10px_20px_rgba(16,185,129,0.16)]"
            aria-hidden="true"
          >
            {/* Outer rounded-corner emerald hexagon */}
            <path
              d="M54 11.5 C57.7 9.4 62.3 9.4 66 11.5 L98.5 30.3 C102.2 32.4 104.5 36.4 104.5 40.7 L104.5 79.3 C104.5 83.6 102.2 87.6 98.5 89.7 L66 108.5 C62.3 110.6 57.7 110.6 54 108.5 L21.5 89.7 C17.8 87.6 15.5 83.6 15.5 79.3 L15.5 40.7 C15.5 36.4 17.8 32.4 21.5 30.3 Z"
              fill="#10B981"
            />
            {/* Clean inner light-emerald bevel */}
            <path
              d="M56 23.2 C58.5 21.8 61.5 21.8 64 23.2 L88.8 37.5 C91.3 38.9 92.8 41.6 92.8 44.5 L92.8 75.5 C92.8 78.4 91.3 81.1 88.8 82.5 L64 96.8 C61.5 98.2 58.5 98.2 56 96.8 L31.2 82.5 C28.7 81.1 27.2 78.4 27.2 75.5 L27.2 44.5 C27.2 41.6 28.7 38.9 31.2 37.5 Z"
              fill="none"
              stroke="#A7F3D0"
              strokeWidth="2.5"
              strokeOpacity="0.55"
            />
            {/* Geometric warm-amber inner hexagon jewel & prism facets */}
            <path
              d="M57 35.5 C58.9 34.4 61.1 34.4 63 35.5 L80 45.3 C81.9 46.4 83 48.4 83 50.6 L83 69.4 C83 71.6 81.9 73.6 80 74.7 L63 84.5 C61.1 85.6 58.9 85.6 57 84.5 L40 74.7 C38.1 73.6 37 71.6 37 69.4 L37 50.6 C37 48.4 38.1 46.4 40 45.3 Z"
              fill="#F59E0B"
            />
            {/* Minimalist inner fold lines for modern creative prism depth */}
            <path
              d="M60 35 L60 60 M60 60 L82 72.5 M60 60 L38 72.5"
              stroke="#FEF3C7"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        {/* Studio Brand Text */}
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-extrabold uppercase tracking-wider text-[#064E3B] text-xl sm:text-3xl md:text-4xl text-center px-6 [text-wrap:balance]"
        >
          HEXAGO MEDIA CREATIVE
        </motion.h1>

        {/* Minimalist Loading Progress Bar & Label */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="mt-8 sm:mt-10 flex flex-col items-center"
        >
          <div className="w-48 sm:w-64 h-2 bg-emerald-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.95, ease: 'linear' }}
              className="h-full bg-[#10B981] rounded-full"
            />
          </div>
          <span className="text-xs sm:text-sm text-emerald-700/80 font-medium tracking-wide mt-2 animate-pulse">
            memproses
          </span>
        </motion.div>
      </motion.section>
  );
};
