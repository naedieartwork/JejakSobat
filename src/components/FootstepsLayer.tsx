import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GridCoord } from '../data/level1Data';

export type FootstepAnimal =
  | 'rusa'
  | 'kelinci'
  | 'kucing'
  | 'kambing'
  | 'gajah'
  | 'jerapah'
  | 'beruang'
  | 'panda'
  | 'kuda_nil'
  | 'murid';

export interface FootstepParticle {
  id: number;
  coord: GridCoord;
  angleDeg: number;
  isMirrored?: boolean;
}

interface FootstepsLayerProps {
  items: FootstepParticle[];
  gridSize: number;
  animal: FootstepAnimal;
}

export function getStepAngleDeg(dRow: number, dCol: number): number {
  if (dRow < 0) return 0;
  if (dCol > 0) return 90;
  if (dRow > 0) return 180;
  return -90;
}

const HoofPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft grass dust particles */}
    <circle cx="14" cy="48" r="2.2" fill="#84A98C" opacity="0.7" />
    <circle cx="50" cy="18" r="2" fill="#84A98C" opacity="0.65" />

    {/* Left cloven deer hoof print (slightly lower) */}
    <g transform="translate(15, 29) rotate(-6)">
      <path
        d="M5.5 1.5 C3.5 5 3 10.5 5.2 13.5 C6.6 15 7.4 13.8 7.6 10.5 L7.6 2.5 C7.2 1.2 6.2 0.8 5.5 1.5 Z"
        fill="#6B4423"
        opacity="0.88"
      />
      <path
        d="M11 1.5 C13 5 13.5 10.5 11.3 13.5 C9.9 15 9.1 13.8 8.9 10.5 L8.9 2.5 C9.3 1.2 10.3 0.8 11 1.5 Z"
        fill="#6B4423"
        opacity="0.88"
      />
    </g>

    {/* Right cloven deer hoof print (slightly ahead) */}
    <g transform="translate(33, 14) rotate(6)">
      <path
        d="M5.5 1.5 C3.5 5 3 10.5 5.2 13.5 C6.6 15 7.4 13.8 7.6 10.5 L7.6 2.5 C7.2 1.2 6.2 0.8 5.5 1.5 Z"
        fill="#6B4423"
        opacity="0.88"
      />
      <path
        d="M11 1.5 C13 5 13.5 10.5 11.3 13.5 C9.9 15 9.1 13.8 8.9 10.5 L8.9 2.5 C9.3 1.2 10.3 0.8 11 1.5 Z"
        fill="#6B4423"
        opacity="0.88"
      />
    </g>
  </svg>
);

const RabbitPawsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft grass dust particles */}
    <circle cx="13" cy="46" r="2.2" fill="#84A98C" opacity="0.7" />
    <circle cx="51" cy="20" r="2" fill="#84A98C" opacity="0.65" />

    {/* Left bunny paw print */}
    <g transform="translate(15, 27) rotate(-8)">
      <ellipse cx="8.5" cy="12" rx="4.2" ry="6.2" fill="#785233" opacity="0.84" />
      <circle cx="4.5" cy="4.2" r="2.1" fill="#785233" opacity="0.88" />
      <circle cx="8.5" cy="2.6" r="2.1" fill="#785233" opacity="0.88" />
      <circle cx="12.5" cy="4.2" r="2.1" fill="#785233" opacity="0.88" />
    </g>

    {/* Right bunny paw print (slightly ahead) */}
    <g transform="translate(33, 13) rotate(8)">
      <ellipse cx="8.5" cy="12" rx="4.2" ry="6.2" fill="#785233" opacity="0.84" />
      <circle cx="4.5" cy="4.2" r="2.1" fill="#785233" opacity="0.88" />
      <circle cx="8.5" cy="2.6" r="2.1" fill="#785233" opacity="0.88" />
      <circle cx="12.5" cy="4.2" r="2.1" fill="#785233" opacity="0.88" />
    </g>
  </svg>
);

const CatPawsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft dust particles */}
    <circle cx="13" cy="47" r="2.1" fill="#84A98C" opacity="0.7" />
    <circle cx="51" cy="19" r="1.9" fill="#84A98C" opacity="0.65" />

    {/* Left cat paw print (pad + 4 cute toe beans) */}
    <g transform="translate(14, 28) rotate(-8)">
      <path
        d="M8.5 8.5 C5.4 8.5 3.6 11.4 4.4 13.7 C5 15.2 6.8 14.8 8.5 14.4 C10.2 14.8 12 15.2 12.6 13.7 C13.4 11.4 11.6 8.5 8.5 8.5 Z"
        fill="#6D4C3D"
        opacity="0.86"
      />
      <circle cx="3.2" cy="6.6" r="1.9" fill="#6D4C3D" opacity="0.88" />
      <circle cx="6.6" cy="4.2" r="2" fill="#6D4C3D" opacity="0.88" />
      <circle cx="10.6" cy="4.2" r="2" fill="#6D4C3D" opacity="0.88" />
      <circle cx="13.8" cy="6.6" r="1.9" fill="#6D4C3D" opacity="0.88" />
    </g>

    {/* Right cat paw print (slightly ahead) */}
    <g transform="translate(33, 14) rotate(8)">
      <path
        d="M8.5 8.5 C5.4 8.5 3.6 11.4 4.4 13.7 C5 15.2 6.8 14.8 8.5 14.4 C10.2 14.8 12 15.2 12.6 13.7 C13.4 11.4 11.6 8.5 8.5 8.5 Z"
        fill="#6D4C3D"
        opacity="0.86"
      />
      <circle cx="3.2" cy="6.6" r="1.9" fill="#6D4C3D" opacity="0.88" />
      <circle cx="6.6" cy="4.2" r="2" fill="#6D4C3D" opacity="0.88" />
      <circle cx="10.6" cy="4.2" r="2" fill="#6D4C3D" opacity="0.88" />
      <circle cx="13.8" cy="6.6" r="1.9" fill="#6D4C3D" opacity="0.88" />
    </g>
  </svg>
);

const GoatHoofPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft grass dust particles */}
    <circle cx="14" cy="48" r="2.1" fill="#84A98C" opacity="0.7" />
    <circle cx="50" cy="18" r="2" fill="#84A98C" opacity="0.65" />

    {/* Left baby goat cloven hoof print */}
    <g transform="translate(15, 28) rotate(-6)">
      <path
        d="M5.2 2.2 C3.4 5.8 3.2 10.6 5.4 12.8 C6.7 13.8 7.5 12.6 7.5 9.8 L7.5 3 C7.1 1.6 6 1.3 5.2 2.2 Z"
        fill="#5C4033"
        opacity="0.86"
      />
      <path
        d="M11.3 2.2 C13.1 5.8 13.3 10.6 11.1 12.8 C9.8 13.8 9 12.6 9 9.8 L9 3 C9.4 1.6 10.5 1.3 11.3 2.2 Z"
        fill="#5C4033"
        opacity="0.86"
      />
    </g>

    {/* Right baby goat cloven hoof print (slightly ahead) */}
    <g transform="translate(33, 14) rotate(6)">
      <path
        d="M5.2 2.2 C3.4 5.8 3.2 10.6 5.4 12.8 C6.7 13.8 7.5 12.6 7.5 9.8 L7.5 3 C7.1 1.6 6 1.3 5.2 2.2 Z"
        fill="#5C4033"
        opacity="0.86"
      />
      <path
        d="M11.3 2.2 C13.1 5.8 13.3 10.6 11.1 12.8 C9.8 13.8 9 12.6 9 9.8 L9 3 C9.4 1.6 10.5 1.3 11.3 2.2 Z"
        fill="#5C4033"
        opacity="0.86"
      />
    </g>
  </svg>
);

const ElephantPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft grass dust particles */}
    <circle cx="13" cy="48" r="2.2" fill="#84A98C" opacity="0.7" />
    <circle cx="51" cy="18" r="2" fill="#84A98C" opacity="0.65" />

    {/* Left baby elephant round footprint */}
    <g transform="translate(13, 27) rotate(-6)">
      <ellipse cx="9" cy="10" rx="6.2" ry="6.8" fill="#64748B" opacity="0.82" />
      <circle cx="4.8" cy="3.6" r="1.7" fill="#475569" opacity="0.88" />
      <circle cx="9" cy="2.6" r="1.8" fill="#475569" opacity="0.88" />
      <circle cx="13.2" cy="3.6" r="1.7" fill="#475569" opacity="0.88" />
    </g>

    {/* Right baby elephant round footprint (slightly ahead) */}
    <g transform="translate(32, 13) rotate(6)">
      <ellipse cx="9" cy="10" rx="6.2" ry="6.8" fill="#64748B" opacity="0.82" />
      <circle cx="4.8" cy="3.6" r="1.7" fill="#475569" opacity="0.88" />
      <circle cx="9" cy="2.6" r="1.8" fill="#475569" opacity="0.88" />
      <circle cx="13.2" cy="3.6" r="1.7" fill="#475569" opacity="0.88" />
    </g>
  </svg>
);

const ShoePrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft grass dust particles */}
    <circle cx="14" cy="48" r="2.1" fill="#84A98C" opacity="0.7" />
    <circle cx="50" cy="18" r="2" fill="#84A98C" opacity="0.65" />

    {/* Left little sneaker print */}
    <g transform="translate(15, 28) rotate(-6)">
      <ellipse cx="8" cy="6.2" rx="4.4" ry="5.6" fill="#52525B" opacity="0.84" />
      <ellipse cx="8" cy="14.2" rx="3.4" ry="3.2" fill="#52525B" opacity="0.84" />
    </g>

    {/* Right little sneaker print (slightly ahead) */}
    <g transform="translate(33, 13) rotate(6)">
      <ellipse cx="8" cy="6.2" rx="4.4" ry="5.6" fill="#52525B" opacity="0.84" />
      <ellipse cx="8" cy="14.2" rx="3.4" ry="3.2" fill="#52525B" opacity="0.84" />
    </g>
  </svg>
);

const GiraffeHoofPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft savanna sand dust particles */}
    <circle cx="14" cy="48" r="2.2" fill="#D97706" opacity="0.48" />
    <circle cx="50" cy="18" r="2" fill="#D97706" opacity="0.45" />

    {/* Left giraffe cloven hoof print */}
    <g transform="translate(14, 28) rotate(-6)">
      <path
        d="M5 1.8 C2.8 5.6 2.8 11.4 5.4 14.2 C6.8 15.2 7.8 13.8 7.8 10.6 L7.8 2.8 C7.4 1.3 6 1 5 1.8 Z"
        fill="#78350F"
        opacity="0.82"
      />
      <path
        d="M11.8 1.8 C14 5.6 14 11.4 11.4 14.2 C10 15.2 9 13.8 9 10.6 L9 2.8 C9.4 1.3 10.8 1 11.8 1.8 Z"
        fill="#78350F"
        opacity="0.82"
      />
    </g>

    {/* Right giraffe cloven hoof print (slightly ahead) */}
    <g transform="translate(32, 13) rotate(6)">
      <path
        d="M5 1.8 C2.8 5.6 2.8 11.4 5.4 14.2 C6.8 15.2 7.8 13.8 7.8 10.6 L7.8 2.8 C7.4 1.3 6 1 5 1.8 Z"
        fill="#78350F"
        opacity="0.82"
      />
      <path
        d="M11.8 1.8 C14 5.6 14 11.4 11.4 14.2 C10 15.2 9 13.8 9 10.6 L9 2.8 C9.4 1.3 10.8 1 11.8 1.8 Z"
        fill="#78350F"
        opacity="0.82"
      />
    </g>
  </svg>
);

const BearPawPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft woodland soil dust particles */}
    <circle cx="13" cy="48" r="2.2" fill="#92400E" opacity="0.45" />
    <circle cx="51" cy="18" r="2" fill="#92400E" opacity="0.42" />

    {/* Left baby bear paw print (broad pad + 5 rounded toe beans) */}
    <g transform="translate(13, 27) rotate(-8)">
      <path
        d="M9 9 C5.3 9 3.5 11.8 4.4 14.3 C5.2 16 7.1 15.8 9 15.5 C10.9 15.8 12.8 16 13.6 14.3 C14.5 11.8 12.7 9 9 9 Z"
        fill="#6B3E26"
        opacity="0.86"
      />
      <circle cx="3.1" cy="7.4" r="1.65" fill="#6B3E26" opacity="0.88" />
      <circle cx="5.8" cy="5.0" r="1.75" fill="#6B3E26" opacity="0.88" />
      <circle cx="9.0" cy="4.2" r="1.8" fill="#6B3E26" opacity="0.88" />
      <circle cx="12.2" cy="5.0" r="1.75" fill="#6B3E26" opacity="0.88" />
      <circle cx="14.9" cy="7.4" r="1.65" fill="#6B3E26" opacity="0.88" />
    </g>

    {/* Right baby bear paw print (slightly ahead) */}
    <g transform="translate(32, 13) rotate(8)">
      <path
        d="M9 9 C5.3 9 3.5 11.8 4.4 14.3 C5.2 16 7.1 15.8 9 15.5 C10.9 15.8 12.8 16 13.6 14.3 C14.5 11.8 12.7 9 9 9 Z"
        fill="#6B3E26"
        opacity="0.86"
      />
      <circle cx="3.1" cy="7.4" r="1.65" fill="#6B3E26" opacity="0.88" />
      <circle cx="5.8" cy="5.0" r="1.75" fill="#6B3E26" opacity="0.88" />
      <circle cx="9.0" cy="4.2" r="1.8" fill="#6B3E26" opacity="0.88" />
      <circle cx="12.2" cy="5.0" r="1.75" fill="#6B3E26" opacity="0.88" />
      <circle cx="14.9" cy="7.4" r="1.65" fill="#6B3E26" opacity="0.88" />
    </g>
  </svg>
);

const PandaPawPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft bamboo leaf dust particles */}
    <circle cx="13" cy="48" r="2.2" fill="#059669" opacity="0.45" />
    <circle cx="51" cy="18" r="2" fill="#059669" opacity="0.42" />

    {/* Left baby panda round paw print */}
    <g transform="translate(13, 27) rotate(-8)">
      <path
        d="M9 9 C5.4 9 3.6 11.8 4.5 14.2 C5.3 15.9 7.2 15.7 9 15.4 C10.8 15.7 12.7 15.9 13.5 14.2 C14.4 11.8 12.6 9 9 9 Z"
        fill="#1E293B"
        opacity="0.82"
      />
      <circle cx="3.2" cy="7.4" r="1.65" fill="#1E293B" opacity="0.85" />
      <circle cx="5.9" cy="5.0" r="1.75" fill="#1E293B" opacity="0.85" />
      <circle cx="9.0" cy="4.2" r="1.8" fill="#1E293B" opacity="0.85" />
      <circle cx="12.1" cy="5.0" r="1.75" fill="#1E293B" opacity="0.85" />
      <circle cx="14.8" cy="7.4" r="1.65" fill="#1E293B" opacity="0.85" />
    </g>

    {/* Right baby panda round paw print (slightly ahead) */}
    <g transform="translate(32, 13) rotate(8)">
      <path
        d="M9 9 C5.4 9 3.6 11.8 4.5 14.2 C5.3 15.9 7.2 15.7 9 15.4 C10.8 15.7 12.7 15.9 13.5 14.2 C14.4 11.8 12.6 9 9 9 Z"
        fill="#1E293B"
        opacity="0.82"
      />
      <circle cx="3.2" cy="7.4" r="1.65" fill="#1E293B" opacity="0.85" />
      <circle cx="5.9" cy="5.0" r="1.75" fill="#1E293B" opacity="0.85" />
      <circle cx="9.0" cy="4.2" r="1.8" fill="#1E293B" opacity="0.85" />
      <circle cx="12.1" cy="5.0" r="1.75" fill="#1E293B" opacity="0.85" />
      <circle cx="14.8" cy="7.4" r="1.65" fill="#1E293B" opacity="0.85" />
    </g>
  </svg>
);

const HippoPrintsSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
    {/* Tiny soft cool river water droplet particles */}
    <circle cx="13" cy="48" r="2.2" fill="#0EA5E9" opacity="0.45" />
    <circle cx="51" cy="18" r="2" fill="#0EA5E9" opacity="0.42" />

    {/* Left baby hippo round 4-toe footprint */}
    <g transform="translate(13, 27) rotate(-6)">
      <ellipse cx="9" cy="11.2" rx="6" ry="5.5" fill="#6D5E82" opacity="0.82" />
      <circle cx="3.6" cy="5.8" r="1.75" fill="#5B4D70" opacity="0.86" />
      <circle cx="7.1" cy="3.8" r="1.85" fill="#5B4D70" opacity="0.86" />
      <circle cx="10.9" cy="3.8" r="1.85" fill="#5B4D70" opacity="0.86" />
      <circle cx="14.4" cy="5.8" r="1.75" fill="#5B4D70" opacity="0.86" />
    </g>

    {/* Right baby hippo round 4-toe footprint (slightly ahead) */}
    <g transform="translate(32, 13) rotate(6)">
      <ellipse cx="9" cy="11.2" rx="6" ry="5.5" fill="#6D5E82" opacity="0.82" />
      <circle cx="3.6" cy="5.8" r="1.75" fill="#5B4D70" opacity="0.86" />
      <circle cx="7.1" cy="3.8" r="1.85" fill="#5B4D70" opacity="0.86" />
      <circle cx="10.9" cy="3.8" r="1.85" fill="#5B4D70" opacity="0.86" />
      <circle cx="14.4" cy="5.8" r="1.75" fill="#5B4D70" opacity="0.86" />
    </g>
  </svg>
);

export const FootstepsLayer: React.FC<FootstepsLayerProps> = ({
  items,
  gridSize,
  animal,
}) => {
  const cellSizePercent = 100 / gridSize;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{
              opacity: 0.78,
              scale: 1,
              transition: { duration: 0.2, ease: 'easeOut' },
            }}
            exit={{
              opacity: 0,
              scale: 0.88,
              transition: { duration: 0.48, ease: 'easeInOut' },
            }}
            style={{
              left: `${item.coord.col * cellSizePercent}%`,
              top: `${item.coord.row * cellSizePercent}%`,
              width: `${cellSizePercent}%`,
              height: `${cellSizePercent}%`,
            }}
            className="absolute flex items-center justify-center"
          >
            <div
              className="w-[52%] h-[52%] flex items-center justify-center drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)]"
              style={{
                transform: `rotate(${item.angleDeg}deg) scaleX(${
                  item.isMirrored ? -1 : 1
                })`,
              }}
            >
              {animal === 'rusa' && <HoofPrintsSvg />}
              {animal === 'kelinci' && <RabbitPawsSvg />}
              {animal === 'kucing' && <CatPawsSvg />}
              {animal === 'kambing' && <GoatHoofPrintsSvg />}
              {animal === 'gajah' && <ElephantPrintsSvg />}
              {animal === 'jerapah' && <GiraffeHoofPrintsSvg />}
              {animal === 'beruang' && <BearPawPrintsSvg />}
              {animal === 'panda' && <PandaPawPrintsSvg />}
              {animal === 'kuda_nil' && <HippoPrintsSvg />}
              {animal === 'murid' && <ShoePrintsSvg />}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
