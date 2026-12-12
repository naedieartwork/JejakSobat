import React from 'react';
import { motion } from 'framer-motion';
import { LEVEL_BONUS_ASSETS } from '../data/levelBonusData';

/**
 * Kawaii minimalist open animal-park scene header for Level Bonus initial dialog.
 * Composes a fence-free grassy meadow, winding footpath, shady trees, clear blue sky,
 * the cheerful broom-holding student sprite, and scattered park litter around their feet.
 */
export const LevelBonusSceneHeader: React.FC = () => {
  return (
    <div
      aria-label="Ilustrasi taman asri dengan murid bertopi kuning membawa sapu dan sampah berserakan di rumput"
      className="relative w-full h-44 sm:h-52 md:h-56 landscape:h-36 sm:landscape:h-44 rounded-[20px] overflow-hidden border-2 border-emerald-200 shadow-[inset_0_2px_10px_rgba(16,185,129,0.12)] bg-sky-200 select-none shrink-0"
    >
      {/* Flat Minimalist Kawaii Park Backdrop (Clear Sky, Soft Meadow, Footpath, Shady Trees, NO Fences) */}
      <svg
        viewBox="0 0 640 240"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bonusParkSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="65%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id="bonusParkMeadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="45%" stopColor="#6ee07a" />
            <stop offset="100%" stopColor="#4cc45d" />
          </linearGradient>
          <linearGradient id="bonusParkPath" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#f3d69b" />
          </linearGradient>
        </defs>

        {/* Clear Blue Sky */}
        <rect x="0" y="0" width="640" height="240" fill="url(#bonusParkSky)" />

        {/* Gentle Morning Sun */}
        <circle cx="92" cy="44" r="24" fill="#fef08a" opacity="0.9" />
        <circle cx="92" cy="44" r="34" fill="#fef9c3" opacity="0.45" />

        {/* Soft Puffy Clouds */}
        <g fill="#ffffff" opacity="0.92">
          <ellipse cx="195" cy="44" rx="34" ry="13" />
          <circle cx="182" cy="36" r="14" />
          <circle cx="204" cy="34" r="16" />

          <ellipse cx="475" cy="38" rx="40" ry="14" />
          <circle cx="458" cy="30" r="15" />
          <circle cx="484" cy="28" r="18" />
        </g>

        {/* Distant Rolling Green Hills */}
        <path
          d="M0,134 Q155,96 320,122 T640,114 L640,240 L0,240 Z"
          fill="#a7f3d0"
        />
        <path
          d="M0,145 Q190,112 375,134 T640,128 L640,240 L0,240 Z"
          fill="#86efac"
        />

        {/* Open Lush Park Meadow (No Fences) */}
        <path
          d="M0,152 Q210,132 420,146 T640,142 L640,240 L0,240 Z"
          fill="url(#bonusParkMeadow)"
        />

        {/* Gentle Winding Footpath */}
        <path
          d="M286,140 C300,162 246,188 214,240 L432,240 C392,188 332,162 316,140 Z"
          fill="url(#bonusParkPath)"
          stroke="#dfb974"
          strokeWidth="2.5"
        />

        {/* Kawaii Minimalist Shady Trees (Left & Right) */}
        {/* Far-Left Small Round Tree */}
        <g>
          <rect
            x="48"
            y="108"
            width="14"
            height="46"
            rx="6"
            fill="#9a6b48"
            stroke="#5a3822"
            strokeWidth="2.5"
          />
          <circle
            cx="55"
            cy="92"
            r="32"
            fill="#4ade80"
            stroke="#3f6212"
            strokeWidth="2.5"
          />
          <circle cx="46" cy="84" r="16" fill="#86efac" opacity="0.65" />
        </g>

        {/* Main Left Shady Tree */}
        <g>
          <rect
            x="108"
            y="92"
            width="18"
            height="66"
            rx="7"
            fill="#8d5b3a"
            stroke="#4d2f1d"
            strokeWidth="2.5"
          />
          <path
            d="M117,112 L100,98 M117,106 L133,94"
            stroke="#4d2f1d"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="94"
            cy="78"
            r="28"
            fill="#22c55e"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle
            cx="140"
            cy="80"
            r="27"
            fill="#22c55e"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle
            cx="117"
            cy="58"
            r="34"
            fill="#4ade80"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle cx="107" cy="48" r="14" fill="#bbf7d0" opacity="0.55" />
        </g>

        {/* Main Right Shady Tree */}
        <g>
          <rect
            x="512"
            y="88"
            width="18"
            height="64"
            rx="7"
            fill="#8d5b3a"
            stroke="#4d2f1d"
            strokeWidth="2.5"
          />
          <circle
            cx="496"
            cy="75"
            r="27"
            fill="#22c55e"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle
            cx="546"
            cy="76"
            r="28"
            fill="#22c55e"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle
            cx="522"
            cy="54"
            r="35"
            fill="#4ade80"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle cx="510" cy="44" r="15" fill="#bbf7d0" opacity="0.55" />
        </g>

        {/* Far-Right Accent Bush/Tree */}
        <g>
          <circle
            cx="596"
            cy="126"
            r="24"
            fill="#4ade80"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
          <circle
            cx="622"
            cy="134"
            r="20"
            fill="#22c55e"
            stroke="#2f5219"
            strokeWidth="2.5"
          />
        </g>

        {/* Left & Right Soft Shrubs & Tiny Meadow Flowers */}
        <g>
          <ellipse
            cx="32"
            cy="154"
            rx="26"
            ry="15"
            fill="#4ade80"
            stroke="#2f5219"
            strokeWidth="2"
          />
          <circle cx="164" cy="172" r="3" fill="#fef08a" />
          <circle cx="172" cy="168" r="2.5" fill="#ffffff" />
          <circle cx="474" cy="176" r="3" fill="#fbcfe8" />
          <circle cx="484" cy="172" r="2.5" fill="#fef08a" />
        </g>

        {/* Subtle Grass Tufts */}
        <g
          stroke="#15803d"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.45"
        >
          <path d="M84,186 L80,178 M84,186 L88,179" />
          <path d="M210,164 L207,157 M210,164 L214,158" />
          <path d="M446,162 L443,155 M446,162 L450,156" />
          <path d="M558,194 L554,186 M558,194 L563,187" />
        </g>
      </svg>

      {/* Center Character: Murid Menyapu Standing Cheerfully in the Park */}
      <motion.div
        animate={{ y: [0, -2.5, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 -translate-x-1/2 bottom-[7%] h-[78%] aspect-[3/4] flex items-end justify-center pointer-events-none z-10"
      >
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72%] h-3 rounded-full bg-emerald-950/22 blur-[2px]"
        />
        <img
          src={LEVEL_BONUS_ASSETS.muridMenyapu}
          alt="Murid bertopi kuning membawa sapu siap membersihkan taman"
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(6,78,59,0.22)]"
        />
      </motion.div>

      {/* Scattered Park Litter Naturally Resting on Grass Around the Character's Feet */}
      {/* 1. Dry Leaves Pile - Left Grass */}
      <div className="absolute left-[9%] sm:left-[15%] bottom-[8%] w-14 sm:w-18 landscape:w-12 sm:landscape:w-16 pointer-events-none z-10 -rotate-6">
        <div
          aria-hidden="true"
          className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-[82%] h-2 rounded-full bg-emerald-950/20 blur-[1.5px]"
        />
        <img
          src={LEVEL_BONUS_ASSETS.sampahDaunKering}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative w-full h-auto object-contain drop-shadow-xs"
        />
      </div>

      {/* 2. Banana Peel - Near Left Foot / Path Edge */}
      <div className="absolute left-[26%] sm:left-[30%] bottom-[3%] w-10 sm:w-13 landscape:w-9 sm:landscape:w-12 pointer-events-none z-20 rotate-6">
        <div
          aria-hidden="true"
          className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-[78%] h-2 rounded-full bg-emerald-950/20 blur-[1.5px]"
        />
        <img
          src={LEVEL_BONUS_ASSETS.sampahKulitPisang}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative w-full h-auto object-contain drop-shadow-xs"
        />
      </div>

      {/* 3. Used Plastic Bottle - Right Grass Near Foot */}
      <div className="absolute right-[24%] sm:right-[28%] bottom-[4%] w-8 sm:w-10 landscape:w-7 sm:landscape:w-9 pointer-events-none z-20 -rotate-[52deg]">
        <div
          aria-hidden="true"
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[80%] h-2 rounded-full bg-emerald-950/18 blur-[1.5px] rotate-[52deg]"
        />
        <img
          src={LEVEL_BONUS_ASSETS.sampahBotolBekas}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative w-full h-auto object-contain drop-shadow-xs"
        />
      </div>

      {/* 4. Second Leaf Pile - Far Right Meadow */}
      <div className="absolute right-[8%] sm:right-[13%] bottom-[12%] w-12 sm:w-15 landscape:w-10 sm:landscape:w-13 pointer-events-none z-10 rotate-12">
        <div
          aria-hidden="true"
          className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-[82%] h-2 rounded-full bg-emerald-950/20 blur-[1.5px]"
        />
        <img
          src={LEVEL_BONUS_ASSETS.sampahDaunKering}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative w-full h-auto object-contain drop-shadow-xs scale-x-[-1]"
        />
      </div>
    </div>
  );
};
