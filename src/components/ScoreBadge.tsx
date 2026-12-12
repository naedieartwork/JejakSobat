import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface ScoreBadgeProps {
  score: number;
}

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
  return (
    <motion.div
      key={score}
      initial={score > 0 ? { scale: 1.14 } : false}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      aria-label={`Total Skor: ${score}`}
      className="min-h-[40px] sm:min-h-[44px] px-2 sm:px-3.5 py-1.5 rounded-2xl bg-amber-300 border-2 border-amber-500 text-amber-950 font-display font-extrabold text-xs sm:text-sm md:text-base flex items-center gap-1 sm:gap-1.5 shadow-[0_3px_0_#d97706] whitespace-nowrap shrink-0 tabular-nums"
    >
      <Star
        className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 fill-amber-500 text-amber-800 shrink-0"
        aria-hidden="true"
      />
      <span>
        <span className="hidden sm:inline">Total </span>Skor: {score}
      </span>
    </motion.div>
  );
};
