import React, { useEffect, useState } from 'react';
import { LEVEL_BONUS2_ASSETS } from '../data/levelBonus2Data';

interface JajananLalatObstacleProps {
  className?: string;
}

/**
 * Renders the uncovered street-snack-with-flies obstacle.
 * Loads `/assets/objects/jajanan-lalat.png` if available, and seamlessly displays
 * a matching Kawaii Chibi vector illustration fallback so there is never a broken image.
 */
export const JajananLalatObstacle: React.FC<JajananLalatObstacleProps> = ({
  className = 'w-full h-full object-contain',
}) => {
  const [hasImgError, setHasImgError] = useState(false);

  useEffect(() => {
    setHasImgError(false);
  }, []);

  if (!hasImgError) {
    return (
      <img
        src={LEVEL_BONUS2_ASSETS.jajananLalat}
        alt="Jajanan Terbuka Dihinggapi Lalat"
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setHasImgError(true)}
        className={`${className} select-none`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Jajanan Terbuka Dihinggapi Lalat"
      className={`${className} select-none overflow-visible drop-shadow-[0_3px_5px_rgba(69,26,3,0.2)]`}
    >
      {/* Subtle stink/unhygienic wavy lines */}
      <path
        d="M42 36 Q38 28 43 21"
        fill="none"
        stroke="#84CC16"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M60 32 Q56 23 61 16"
        fill="none"
        stroke="#84CC16"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M78 36 Q74 28 79 21"
        fill="none"
        stroke="#84CC16"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Open Paper Plate */}
      <ellipse
        cx="60"
        cy="88"
        rx="44"
        ry="15"
        fill="#FEF3C7"
        stroke="#451A03"
        strokeWidth="4.5"
      />
      <ellipse
        cx="60"
        cy="86"
        rx="34"
        ry="9"
        fill="#FDE68A"
        stroke="#B45309"
        strokeWidth="2"
      />

      {/* Uncovered Fried Snacks / Skewers */}
      <circle
        cx="43"
        cy="75"
        r="14"
        fill="#D97706"
        stroke="#451A03"
        strokeWidth="4"
      />
      <circle cx="39" cy="70" r="3" fill="#FDE68A" opacity="0.7" />
      <circle
        cx="75"
        cy="74"
        r="14"
        fill="#EA580C"
        stroke="#451A03"
        strokeWidth="4"
      />
      <circle cx="71" cy="69" r="3" fill="#FED7AA" opacity="0.75" />
      <ellipse
        cx="59"
        cy="66"
        rx="16"
        ry="12"
        fill="#F59E0B"
        stroke="#451A03"
        strokeWidth="4"
      />
      <ellipse cx="55" cy="62" rx="4.5" ry="2.5" fill="#FEF3C7" opacity="0.7" />

      {/* Dashed buzz trails */}
      <path
        d="M19 46 Q24 38 33 43"
        fill="none"
        stroke="#451A03"
        strokeWidth="2.2"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <path
        d="M88 42 Q97 36 102 45"
        fill="none"
        stroke="#451A03"
        strokeWidth="2.2"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />

      {/* Left Buzzing Fly */}
      <g transform="translate(27, 46) rotate(-18)">
        <ellipse
          cx="-4"
          cy="-5"
          rx="5.5"
          ry="3.2"
          fill="#E0F2FE"
          stroke="#451A03"
          strokeWidth="2.2"
        />
        <ellipse
          cx="4"
          cy="-5"
          rx="5.5"
          ry="3.2"
          fill="#E0F2FE"
          stroke="#451A03"
          strokeWidth="2.2"
        />
        <ellipse
          cx="0"
          cy="1"
          rx="5.5"
          ry="4.2"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="2"
        />
        <circle cx="-2" cy="0" r="1.4" fill="#EF4444" />
        <circle cx="2" cy="0" r="1.4" fill="#EF4444" />
      </g>

      {/* Right Buzzing Fly */}
      <g transform="translate(93, 45) rotate(16)">
        <ellipse
          cx="-4"
          cy="-5"
          rx="5.5"
          ry="3.2"
          fill="#E0F2FE"
          stroke="#451A03"
          strokeWidth="2.2"
        />
        <ellipse
          cx="4"
          cy="-5"
          rx="5.5"
          ry="3.2"
          fill="#E0F2FE"
          stroke="#451A03"
          strokeWidth="2.2"
        />
        <ellipse
          cx="0"
          cy="1"
          rx="5.5"
          ry="4.2"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="2"
        />
        <circle cx="-2" cy="0" r="1.4" fill="#EF4444" />
        <circle cx="2" cy="0" r="1.4" fill="#EF4444" />
      </g>

      {/* Center Fly landed on top */}
      <g transform="translate(61, 51)">
        <ellipse
          cx="-4"
          cy="-4.5"
          rx="4.8"
          ry="2.8"
          fill="#E0F2FE"
          stroke="#451A03"
          strokeWidth="2"
        />
        <ellipse
          cx="4"
          cy="-4.5"
          rx="4.8"
          ry="2.8"
          fill="#E0F2FE"
          stroke="#451A03"
          strokeWidth="2"
        />
        <ellipse
          cx="0"
          cy="1"
          rx="4.8"
          ry="3.6"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="1.8"
        />
        <circle cx="-1.6" cy="0" r="1.2" fill="#EF4444" />
        <circle cx="1.6" cy="0" r="1.2" fill="#EF4444" />
      </g>

      {/* Small Red Warning Exclamation Badge */}
      <circle
        cx="99"
        cy="23"
        r="11"
        fill="#EF4444"
        stroke="#451A03"
        strokeWidth="3"
      />
      <rect x="97.2" y="16.5" width="3.6" height="8" rx="1.8" fill="#FFFFFF" />
      <circle cx="99" cy="28" r="2" fill="#FFFFFF" />
    </svg>
  );
};
