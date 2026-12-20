import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CivicaLogo } from '../components/CivicaLogo';
import { COLORS, FONT_FAMILY, MONO_FONT_FAMILY } from '../styles/theme';

/**
 * Scene 1: Brand Reveal (Frames 0 - 105 / 3.5 seconds)
 * Dramatic camera push-in paired with Civica monogram C, razor-sharp high-contrast CIVICA wordmark,
 * glowing accent sweep, and Telkom University hybrid engine sub-badge.
 */
export const Scene1BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Start animating immediately from frame 0 so CIVICA is visible right from the opening frames
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 115, mass: 0.9 },
  });

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 105, mass: 0.95 },
  });

  const badgeSpring = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  // Smooth fade-out before Scene 2 begins
  const exitOpacity = interpolate(frame, [88, 104], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitY = interpolate(frame, [88, 104], [0, -24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Glow sweep across emblem & underline bar
  const sweepProgress = interpolate(frame, [14, 68], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const accentLineWidth = interpolate(titleSpring, [0, 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const glowIntensity = 0.48 + Math.sin(frame * 0.12) * 0.14;

  // Keep minimum opacity > 0 on frame 0 so Studio landing frame immediately displays CIVICA cleanly
  const logoOpacity = interpolate(logoSpring, [0, 0.35], [0.35, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleOpacity = interpolate(titleSpring, [0, 0.35], [0.25, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        zIndex: 20,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '96px 80px',
        fontFamily: FONT_FAMILY,
        opacity: exitOpacity,
        transform: `translateY(${exitY}px)`,
      }}
    >
      {/* Subtle center radial dark scrim so brand lockup pops crisply over the 3D matrix */}
      <div
        style={{
          position: 'absolute',
          zIndex: 1,
          width: 1020,
          height: 480,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(7, 11, 20, 0.82) 0%, rgba(7, 11, 20, 0.42) 55%, transparent 78%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
          textAlign: 'center',
        }}
      >
        {/* Emblem + CIVICA Wordmark Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.9, 1])}) translateY(${interpolate(
              logoSpring,
              [0, 1],
              [18, 0]
            )}px)`,
            opacity: logoOpacity,
          }}
        >
          <CivicaLogo size={108} sweepProgress={sweepProgress} pulsePhase={frame * 0.14} />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 10,
              opacity: titleOpacity,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [16, 0])}px)`,
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: 92,
                fontWeight: 800,
                letterSpacing: '0.12em',
                lineHeight: 1,
                color: '#FFFFFF',
                textShadow: `0 0 28px rgba(34, 211, 238, ${glowIntensity}), 0 0 56px rgba(124, 58, 237, 0.35), 0 6px 24px rgba(0, 0, 0, 0.65)`,
              }}
            >
              CIVICA
            </h1>

            {/* Glowing Cyan-Violet Specular Accent Bar */}
            <div
              style={{
                width: `${accentLineWidth}%`,
                height: 4,
                borderRadius: 999,
                background: `linear-gradient(90deg, ${COLORS.cyanGlow} 0%, #FFFFFF ${
                  sweepProgress * 100
                }%, ${COLORS.violetGlow} 100%)`,
                boxShadow: `0 0 18px ${COLORS.cyanGlow}88`,
              }}
            />
          </div>
        </div>

        {/* Subtitle */}
        <p
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: '0.015em',
            color: COLORS.textSecondary,
            maxWidth: 820,
            textShadow: '0 2px 16px rgba(7, 11, 20, 0.9)',
            opacity: interpolate(titleSpring, [0.15, 0.85], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateY(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
          }}
        >
          Platform Riset Kesantunan Bahasa &amp; Pragmatik AI
        </p>

        {/* Sub-badge */}
        <div
          style={{
            marginTop: 6,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 26px',
            borderRadius: 999,
            background: 'rgba(13, 21, 38, 0.84)',
            border: '1px solid rgba(34, 211, 238, 0.42)',
            boxShadow:
              '0 10px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 0 24px rgba(6, 182, 212, 0.18)',
            backdropFilter: 'blur(14px)',
            opacity: interpolate(badgeSpring, [0, 0.45], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [18, 0])}px) scale(${interpolate(
              badgeSpring,
              [0, 1],
              [0.95, 1]
            )})`,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: COLORS.cyanGlow,
              boxShadow: `0 0 12px ${COLORS.cyanGlow}`,
            }}
          />
          <span
            style={{
              fontFamily: MONO_FONT_FAMILY,
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: '0.04em',
              color: COLORS.textPrimary,
            }}
          >
            Hybrid Dataset-First + Gemini AI • Telkom University
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
