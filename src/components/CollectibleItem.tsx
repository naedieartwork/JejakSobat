import React from 'react';
import { motion } from 'framer-motion';
import { GameAssetImage } from './GameAssetImage';

interface CollectibleItemProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  fallbackClassName?: string;
  entranceClassName?: string;
}

interface AmbientStar {
  id: number;
  className: string;
  delay: number;
  duration: number;
  color: string;
}

const AMBIENT_STARS: AmbientStar[] = [
  {
    id: 0,
    className: '-top-2 -left-1.5 w-3 h-3 sm:w-3.5 sm:h-3.5',
    delay: 0,
    duration: 1.6,
    color: '#FACC15',
  },
  {
    id: 1,
    className: '-top-2.5 right-0 w-3.5 h-3.5 sm:w-4 sm:h-4',
    delay: 0.45,
    duration: 1.9,
    color: '#FDE047',
  },
  {
    id: 2,
    className: 'top-1 -right-2.5 w-2.5 h-2.5 sm:w-3 sm:h-3',
    delay: 0.9,
    duration: 1.7,
    color: '#FBBF24',
  },
  {
    id: 3,
    className: 'bottom-0 -left-2 w-2.5 h-2.5 sm:w-3 sm:h-3',
    delay: 1.2,
    duration: 2.0,
    color: '#FEF08A',
  },
];

export const CollectibleItem: React.FC<CollectibleItemProps> = ({
  src,
  alt,
  fallbackLabel,
  fallbackClassName = 'bg-red-100 text-red-900 border-red-300',
  entranceClassName,
}) => {
  return (
    <motion.div
      initial={entranceClassName ? false : { scale: 0.65, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 1.35, opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative w-[50%] h-[50%] flex items-center justify-center"
    >
      <div
        className={`relative w-full h-full flex items-center justify-center ${
          entranceClassName ?? ''
        }`}
      >
        {/* Twinkling Star Particles Hovering Around the Collectible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible z-10"
        >
          {AMBIENT_STARS.map((star) => (
            <motion.svg
              key={star.id}
              viewBox="0 0 24 24"
              animate={{
                scale: [0.45, 1.15, 0.45],
                opacity: [0.3, 1, 0.3],
                y: [1, -3, 1],
                rotate: [0, 22, 0],
              }}
              transition={{
                duration: star.duration,
                delay: star.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`absolute ${star.className} drop-shadow-[0_0_4px_rgba(250,204,21,0.75)]`}
            >
              <path
                d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z"
                fill={star.color}
                stroke="#FFFFFF"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </motion.svg>
          ))}
        </div>

        <motion.div
          animate={{ y: [0, -3, 0], scale: [1, 1.07, 1] }}
          transition={{
            duration: 1.9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-full h-full flex items-center justify-center drop-shadow-[0_3px_5px_rgba(15,23,42,0.14)]"
        >
          <GameAssetImage
            src={src}
            alt={alt}
            fallbackLabel={fallbackLabel}
            fallbackClassName={fallbackClassName}
            className="w-full h-full object-contain"
          />
        </motion.div>
      </div>
    </motion.div>
  );
};
