import React from 'react';
import { motion } from 'framer-motion';

interface LivesBarProps {
  livesRemaining: number;
  maxLives?: number;
  characterSrc: string;
  characterName: string;
  lostTriggerCount: number;
}

export const LivesBar: React.FC<LivesBarProps> = ({
  livesRemaining,
  maxLives = 5,
  characterSrc,
  characterName,
  lostTriggerCount,
}) => {
  return (
    <div
      role="status"
      aria-label={`Kesempatan ${characterName}: ${livesRemaining} dari ${maxLives} tersisa`}
      className="inline-flex items-center justify-center gap-[1px] min-[390px]:gap-0.5 sm:gap-1.5 bg-white/85 backdrop-blur-md border-2 border-white/95 rounded-2xl px-1.5 sm:px-2.5 py-1 shadow-[0_4px_14px_rgba(6,78,59,0.12)] shrink-0"
    >
      {Array.from({ length: maxLives }).map((_, idx) => {
        const isActive = idx < livesRemaining;
        const isJustLost = !isActive && idx === livesRemaining && lostTriggerCount > 0;

        return (
          <motion.div
            key={isJustLost ? `life-${idx}-lost-${lostTriggerCount}` : `life-${idx}`}
            animate={
              isJustLost
                ? {
                    x: [0, -5, 5, -4, 4, 0],
                    rotate: [0, -14, 14, -8, 8, 0],
                    scale: [1.15, 1.25, 0.9, 1],
                  }
                : { x: 0, rotate: 0, scale: 1 }
            }
            transition={{ duration: 0.42, ease: 'easeOut' }}
            className="w-[17px] h-[17px] min-[390px]:w-[20px] min-[390px]:h-[20px] sm:w-6 sm:h-6 flex items-center justify-center shrink-0"
          >
            <img
              src={characterSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`w-full h-full object-contain transition-all duration-300 ${
                isActive
                  ? 'drop-shadow-[0_2px_3px_rgba(15,23,42,0.2)]'
                  : 'grayscale opacity-30 scale-90'
              }`}
            />
          </motion.div>
        );
      })}
    </div>
  );
};
