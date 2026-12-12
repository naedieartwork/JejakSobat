import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface SplashScreenProps {
  onComplete: () => void;
}

const SPLASH_DURATION_MS = 1800;
const APP_ICON_SRC = '/assets/aistudio/ico-pwa_fd9127b3.png';

const KawaiiSparkle: React.FC<{ className?: string; delay?: number }> = ({
  className = '',
  delay = 0,
}) => (
  <motion.svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
    animate={{
      opacity: [0, 0.9, 0.45, 0.9],
      scale: [0.5, 1.08, 0.88, 1.05],
      rotate: [0, 12, -8, 6],
    }}
    transition={{
      duration: 1.7,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
    className={`pointer-events-none absolute ${className}`}
  >
    <path
      d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
      fill="#FFFBEB"
    />
  </motion.svg>
);

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, SPLASH_DURATION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <motion.section
      aria-label="Layar Pembuka Jejak Sobat Kecil - Hexago Park"
      role="status"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="fixed inset-0 z-50 h-dvh w-full overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#FFE066] via-[#FFB830] to-[#F97316] select-none px-6"
    >
      {/* Soft warm sunny halo behind center app icon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] rounded-full bg-white/25 blur-3xl"
      />

      {/* Center App Icon in Rounded-3xl Frame with Gentle Zoom-In / Pop */}
      <div className="relative flex flex-col items-center justify-center">
        <KawaiiSparkle className="w-6 h-6 -top-5 -left-6 sm:-top-6 sm:-left-8" delay={0.1} />
        <KawaiiSparkle className="w-5 h-5 -top-3 -right-7 sm:-right-9" delay={0.35} />
        <KawaiiSparkle className="w-4 h-4 bottom-20 -left-7 sm:-left-9" delay={0.22} />
        <KawaiiSparkle className="w-5 h-5 bottom-16 -right-6 sm:-right-8" delay={0.48} />

        <motion.div
          initial={{ opacity: 0, scale: 0.72, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            type: 'spring',
            stiffness: 270,
            damping: 17,
            mass: 0.85,
          }}
          className="relative"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 2.1,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.35,
            }}
            className="w-44 h-44 sm:w-52 sm:h-52 md:w-56 md:h-56 rounded-3xl overflow-hidden bg-[#FFFDF5] ring-4 ring-white/90 shadow-[0_22px_50px_rgba(124,45,18,0.28),0_8px_18px_rgba(249,115,22,0.28)]"
          >
            <img
              src={APP_ICON_SRC}
              alt="Ikon Aplikasi Jejak Sobat Kecil - Hexago Park"
              draggable={false}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </motion.div>

        {/* Child-Friendly Small Loading Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.22, ease: 'easeOut' }}
          className="mt-7 sm:mt-8 flex flex-col items-center gap-3"
        >
          {/* Three playful bouncing cream-white dots */}
          <div className="flex items-center justify-center gap-2.5" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <motion.span
                key={index}
                animate={{
                  y: [0, -7, 0],
                  scale: [1, 1.18, 1],
                }}
                transition={{
                  duration: 0.72,
                  delay: index * 0.14,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-white shadow-[0_3px_8px_rgba(124,45,18,0.24)]"
              />
            ))}
          </div>

          {/* Smooth compact warm pill progress bar */}
          <div
            aria-hidden="true"
            className="w-36 sm:w-44 h-2.5 rounded-full bg-white/35 p-0.5 shadow-inner overflow-hidden"
          >
            <motion.div
              initial={{ width: '8%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.62, ease: 'easeInOut' }}
              className="h-full rounded-full bg-white shadow-xs"
            />
          </div>

          <span className="sr-only">Memuat permainan Jejak Sobat Kecil</span>
        </motion.div>
      </div>

      {/* Subtle studio signature at bottom */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.9 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="absolute bottom-5 sm:bottom-7 font-display font-bold text-[11px] sm:text-xs tracking-[0.2em] uppercase text-white/90 drop-shadow-[0_1px_2px_rgba(124,45,18,0.3)] m-0"
      >
        HEXAGO MEDIA CREATIVE
      </motion.p>
    </motion.section>
  );
};
