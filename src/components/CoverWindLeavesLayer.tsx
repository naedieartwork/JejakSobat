import React from 'react';

interface LeafParticleConfig {
  id: string;
  startTop: string;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayDurationSec: number;
  fill: string;
  vein: string;
  stroke: string;
  opacity: number;
  layer: 'back' | 'front';
}

interface WindRibbonConfig {
  id: string;
  top: string;
  widthClass: string;
  durationSec: number;
  delaySec: number;
  opacity: number;
  variant: 'curl' | 'wave';
}

const LEAF_PARTICLES: LeafParticleConfig[] = [
  {
    id: 'leaf-1',
    startTop: '8%',
    sizePx: 22,
    durationSec: 13.5,
    delaySec: -2,
    swayDurationSec: 3.1,
    fill: '#4ade80',
    vein: '#166534',
    stroke: '#14532d',
    opacity: 0.88,
    layer: 'front',
  },
  {
    id: 'leaf-2',
    startTop: '18%',
    sizePx: 17,
    durationSec: 16,
    delaySec: -7.5,
    swayDurationSec: 3.6,
    fill: '#86efac',
    vein: '#15803d',
    stroke: '#166534',
    opacity: 0.78,
    layer: 'back',
  },
  {
    id: 'leaf-3',
    startTop: '30%',
    sizePx: 20,
    durationSec: 14.5,
    delaySec: -11,
    swayDurationSec: 2.9,
    fill: '#a3e635',
    vein: '#3f6212',
    stroke: '#365314',
    opacity: 0.85,
    layer: 'front',
  },
  {
    id: 'leaf-4',
    startTop: '12%',
    sizePx: 18,
    durationSec: 18,
    delaySec: -4.5,
    swayDurationSec: 3.8,
    fill: '#fbbf24',
    vein: '#92400e',
    stroke: '#78350f',
    opacity: 0.8,
    layer: 'back',
  },
  {
    id: 'leaf-5',
    startTop: '42%',
    sizePx: 16,
    durationSec: 12.5,
    delaySec: -9,
    swayDurationSec: 2.7,
    fill: '#34d399',
    vein: '#065f46',
    stroke: '#064e3b',
    opacity: 0.75,
    layer: 'back',
  },
  {
    id: 'leaf-6',
    startTop: '24%',
    sizePx: 24,
    durationSec: 15.5,
    delaySec: -14,
    swayDurationSec: 3.3,
    fill: '#22c55e',
    vein: '#14532d',
    stroke: '#14532d',
    opacity: 0.86,
    layer: 'front',
  },
  {
    id: 'leaf-7',
    startTop: '52%',
    sizePx: 18,
    durationSec: 13,
    delaySec: -6,
    swayDurationSec: 3.0,
    fill: '#bef264',
    vein: '#4d7c0f',
    stroke: '#3f6212',
    opacity: 0.82,
    layer: 'front',
  },
  {
    id: 'leaf-8',
    startTop: '6%',
    sizePx: 15,
    durationSec: 17,
    delaySec: -12.5,
    swayDurationSec: 3.5,
    fill: '#fde047',
    vein: '#a16207',
    stroke: '#854d0e',
    opacity: 0.72,
    layer: 'back',
  },
  {
    id: 'leaf-9',
    startTop: '36%',
    sizePx: 21,
    durationSec: 14,
    delaySec: -1.2,
    swayDurationSec: 2.8,
    fill: '#4ade80',
    vein: '#15803d',
    stroke: '#14532d',
    opacity: 0.8,
    layer: 'front',
  },
];

const WIND_RIBBONS: WindRibbonConfig[] = [
  {
    id: 'wind-1',
    top: '15%',
    widthClass: 'w-40 sm:w-56 md:w-64',
    durationSec: 9.5,
    delaySec: -1.5,
    opacity: 0.55,
    variant: 'curl',
  },
  {
    id: 'wind-2',
    top: '33%',
    widthClass: 'w-48 sm:w-64 md:w-72',
    durationSec: 11.5,
    delaySec: -6.2,
    opacity: 0.48,
    variant: 'wave',
  },
  {
    id: 'wind-3',
    top: '50%',
    widthClass: 'w-36 sm:w-52 md:w-60',
    durationSec: 10.2,
    delaySec: -3.8,
    opacity: 0.42,
    variant: 'curl',
  },
  {
    id: 'wind-4',
    top: '23%',
    widthClass: 'w-32 sm:w-48 md:w-56',
    durationSec: 12.8,
    delaySec: -9.5,
    opacity: 0.38,
    variant: 'wave',
  },
];

const LeafSvg: React.FC<{
  sizePx: number;
  fill: string;
  vein: string;
  stroke: string;
}> = ({ sizePx, fill, vein, stroke }) => (
  <svg
    width={sizePx}
    height={sizePx}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="drop-shadow-[0_2px_3px_rgba(20,83,45,0.18)]"
  >
    <path
      d="M5 24C5.5 13 13.5 5.5 26 5C25.5 17.5 18 25.5 7 25.5C6.2 25.5 5.5 25 5 24Z"
      fill={fill}
      stroke={stroke}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.5 26.5C9.5 21.5 16 14.5 23 8.5"
      stroke={vein}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M12.5 18.5C12.2 15.5 13.4 13.5 15 12"
      stroke={vein}
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path
      d="M16 15.5C18.5 15.6 20.3 14.8 21.8 13.6"
      stroke={vein}
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

const WindRibbonSvg: React.FC<{ id: string; variant: 'curl' | 'wave' }> = ({
  id,
  variant,
}) =>
  variant === 'curl' ? (
    <svg
      viewBox="0 0 240 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
    >
      <path
        d="M6 32C46 32 76 18 122 20C158 22 186 28 208 22C222 18 226 8 215 6C205 4 198 11 203 17"
        stroke={`url(#windGrad-${id})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M36 42C74 42 108 32 154 35C176 36 196 40 212 36"
        stroke={`url(#windGrad-${id})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.72"
      />
      <defs>
        <linearGradient
          id={`windGrad-${id}`}
          x1="6"
          y1="24"
          x2="226"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="78%" stopColor="#ecfdf5" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  ) : (
    <svg
      viewBox="0 0 260 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
    >
      <path
        d="M8 22C52 10 92 34 142 22C184 12 216 26 250 18"
        stroke={`url(#windGrad-${id})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M46 34C88 26 126 38 176 30C202 26 220 31 236 28"
        stroke={`url(#windGrad-${id})`}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.65"
      />
      <defs>
        <linearGradient
          id={`windGrad-${id}`}
          x1="8"
          y1="22"
          x2="250"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="30%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="75%" stopColor="#f0fdf4" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );

export const CoverWindLeavesLayer: React.FC = () => {
  const backLeaves = LEAF_PARTICLES.filter((leaf) => leaf.layer === 'back');
  const frontLeaves = LEAF_PARTICLES.filter((leaf) => leaf.layer === 'front');

  return (
    <>
      {/* Background Wind & Far Leaves (behind foreground characters & CTA) */}
      <div
        aria-hidden="true"
        className="cover-wind-layer pointer-events-none select-none absolute inset-0 z-[14] overflow-hidden"
      >
        {WIND_RIBBONS.map((ribbon) => (
          <div
            key={ribbon.id}
            className={`absolute left-0 ${ribbon.widthClass} animate-cover-wind`}
            style={{
              top: ribbon.top,
              opacity: ribbon.opacity,
              animationDuration: `${ribbon.durationSec}s`,
              animationDelay: `${ribbon.delaySec}s`,
            }}
          >
            <WindRibbonSvg id={ribbon.id} variant={ribbon.variant} />
          </div>
        ))}

        {backLeaves.map((leaf) => (
          <div
            key={leaf.id}
            className="absolute left-0 animate-cover-leaf-drift"
            style={{
              top: leaf.startTop,
              opacity: leaf.opacity,
              animationDuration: `${leaf.durationSec}s`,
              animationDelay: `${leaf.delaySec}s`,
            }}
          >
            <div
              className="animate-cover-leaf-flutter"
              style={{ animationDuration: `${leaf.swayDurationSec}s` }}
            >
              <LeafSvg
                sizePx={leaf.sizePx}
                fill={leaf.fill}
                vein={leaf.vein}
                stroke={leaf.stroke}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Foreground Gentle Drifting Leaves (adds depth without blocking clicks) */}
      <div
        aria-hidden="true"
        className="cover-wind-layer pointer-events-none select-none absolute inset-0 z-[27] overflow-hidden"
      >
        {frontLeaves.map((leaf) => (
          <div
            key={leaf.id}
            className="absolute left-0 animate-cover-leaf-drift"
            style={{
              top: leaf.startTop,
              opacity: leaf.opacity,
              animationDuration: `${leaf.durationSec}s`,
              animationDelay: `${leaf.delaySec}s`,
            }}
          >
            <div
              className="animate-cover-leaf-flutter"
              style={{ animationDuration: `${leaf.swayDurationSec}s` }}
            >
              <LeafSvg
                sizePx={leaf.sizePx}
                fill={leaf.fill}
                vein={leaf.vein}
                stroke={leaf.stroke}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
