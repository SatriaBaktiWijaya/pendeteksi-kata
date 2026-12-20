import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS, getAccentColorsForFrame, MONO_FONT_FAMILY } from '../styles/theme';

/**
 * Atmospheric visual overlay:
 * - Layered radial volumetric glows adapting to active category
 * - Subtle filmic vignette
 * - Minimal precision HUD telemetry corner markers (strictly inside safe margins)
 */
export const AtmosphereOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { primary, secondary, energy } = getAccentColorsForFrame(frame);

  const glowPulse = 0.85 + Math.sin(frame * 0.06) * 0.15;
  const progressPct = ((frame / 600) * 100).toFixed(0).padStart(2, '0');

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Radial Volumetric Glow - Primary */}
      <div
        style={{
          position: 'absolute',
          top: '-18%',
          left: '14%',
          width: 1100,
          height: 1100,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${primary}26 0%, ${primary}08 42%, transparent 72%)`,
          filter: 'blur(40px)',
          opacity: glowPulse * energy,
          transform: `translate3d(${Math.sin(frame * 0.015) * 28}px, 0, 0)`,
        }}
      />

      {/* Radial Volumetric Glow - Secondary */}
      <div
        style={{
          position: 'absolute',
          bottom: '-22%',
          right: '8%',
          width: 1050,
          height: 1050,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondary}24 0%, ${secondary}08 45%, transparent 72%)`,
          filter: 'blur(48px)',
          opacity: glowPulse * 0.9,
          transform: `translate3d(${Math.cos(frame * 0.015) * -24}px, 0, 0)`,
        }}
      />

      {/* Subtle Filmic Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 48%, rgba(7, 11, 20, 0.58) 84%, rgba(7, 11, 20, 0.88) 100%)',
        }}
      />

      {/* Subtle Top-Left & Top-Right Telemetry Frame Markers (Safe Margin 48px) */}
      <div
        style={{
          position: 'absolute',
          top: 38,
          left: 56,
          right: 56,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: MONO_FONT_FAMILY,
          fontSize: 13,
          letterSpacing: '0.14em',
          color: 'rgba(148, 163, 184, 0.65)',
          textTransform: 'uppercase',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: primary,
              boxShadow: `0 0 12px ${primary}`,
              display: 'inline-block',
            }}
          />
          <span>CIVICA // PRAGMATIC AI ENGINE</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <span>TELKOM UNIVERSITY RESEARCH</span>
          <span style={{ color: COLORS.textSecondary }}>
            SEQ {progressPct}%
          </span>
        </div>
      </div>

      {/* Subtle Bottom Progress Hairline */}
      <div
        style={{
          position: 'absolute',
          bottom: 34,
          left: 56,
          right: 56,
          height: 2,
          backgroundColor: 'rgba(148, 163, 184, 0.14)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${(frame / 600) * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${COLORS.cyan}, ${primary}, ${COLORS.violet})`,
            boxShadow: `0 0 10px ${primary}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
