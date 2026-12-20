import React from 'react';
import { COLORS } from '../styles/theme';

interface CivicaLogoProps {
  size?: number;
  sweepProgress?: number; // 0 to 1 for light sweep effect
  pulsePhase?: number; // continuous phase for subtle speech-pulse wave
}

/**
 * Civica Monogram Emblem:
 * Combines precision scanner corner brackets with a geometric "C" and speech-pulse waveform.
 */
export const CivicaLogo: React.FC<CivicaLogoProps> = ({
  size = 96,
  sweepProgress = 0.5,
  pulsePhase = 0,
}) => {
  const sweepX = -40 + sweepProgress * 180;
  const bar1H = 12 + Math.sin(pulsePhase) * 4;
  const bar2H = 22 + Math.sin(pulsePhase + 1.2) * 5;
  const bar3H = 14 + Math.sin(pulsePhase + 2.4) * 4;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        filter: `drop-shadow(0 0 18px rgba(6, 182, 212, 0.45)) drop-shadow(0 0 36px rgba(124, 58, 237, 0.25))`,
      }}
    >
      <defs>
        <linearGradient id="civicaMainGrad" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={COLORS.cyanGlow} />
          <stop offset="52%" stopColor={COLORS.cyan} />
          <stop offset="100%" stopColor={COLORS.violet} />
        </linearGradient>

        <linearGradient id="civicaBracketGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.95" />
        </linearGradient>

        <linearGradient id="civicaSweep" x1={sweepX} y1="0" x2={sweepX + 36} y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <clipPath id="civicaLogoClip">
          <rect x="8" y="8" width="104" height="104" rx="24" />
        </clipPath>
      </defs>

      {/* Frosted glass dark backing */}
      <rect
        x="8"
        y="8"
        width="104"
        height="104"
        rx="24"
        fill="rgba(10, 17, 32, 0.88)"
        stroke="url(#civicaBracketGrad)"
        strokeWidth="1.5"
        strokeOpacity="0.35"
      />

      {/* Precision Scanner Corner Brackets */}
      <path
        d="M16 32V20C16 17.79 17.79 16 20 16H32"
        stroke={COLORS.cyanGlow}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M88 16H100C102.21 16 104 17.79 104 20V32"
        stroke={COLORS.violetGlow}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M16 88V100C16 102.21 17.79 104 20 104H32"
        stroke={COLORS.cyan}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M88 104H100C102.21 104 104 102.21 104 100V88"
        stroke={COLORS.violet}
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Monogram C Arc */}
      <path
        d="M80 39.5C74.7 33.8 67.2 30.5 58.8 30.5C42.5 30.5 29.5 43.7 29.5 60C29.5 76.3 42.5 89.5 58.8 89.5C67.3 89.5 74.9 86.1 80.2 80.3"
        stroke="url(#civicaMainGrad)"
        strokeWidth="9.5"
        strokeLinecap="round"
      />

      {/* Speech Pulse Waveform inside C opening */}
      <rect
        x="56"
        y={60 - bar1H / 2}
        width="4.5"
        height={bar1H}
        rx="2.25"
        fill={COLORS.cyanGlow}
      />
      <rect
        x="65"
        y={60 - bar2H / 2}
        width="4.5"
        height={bar2H}
        rx="2.25"
        fill="#E0F2FE"
      />
      <rect
        x="74"
        y={60 - bar3H / 2}
        width="4.5"
        height={bar3H}
        rx="2.25"
        fill={COLORS.violetGlow}
      />

      {/* Diagonal Light Sweep */}
      <g clipPath="url(#civicaLogoClip)">
        <rect
          x="8"
          y="8"
          width="104"
          height="104"
          fill="url(#civicaSweep)"
          style={{ mixBlendMode: 'overlay' }}
        />
      </g>
    </svg>
  );
};
