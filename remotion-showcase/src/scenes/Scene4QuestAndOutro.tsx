import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CivicaLogo } from '../components/CivicaLogo';
import { COLORS, FONT_FAMILY, MONO_FONT_FAMILY } from '../styles/theme';

/**
 * Scene 4: Paralinguistic Quest & Final Brand Outro (Frames 465 - 600 / 4.5 seconds, local 0..135)
 * - Local 0..56: Floating depth card for Paralinguistic Quest (Emoji & Capslock)
 * - Local 52..135: Clean pull-back to center with converging Cyan-Violet aura & final Civica lockup
 */
export const Scene4QuestAndOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase A: Paralinguistic Quest Floating Card (local 0..56)
  const questIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const questOut = interpolate(frame, [42, 56], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const questFloatY = Math.sin(frame * 0.12) * 6;

  // Phase B: Final Brand Lockup (local 52..135)
  const outroFrame = Math.max(0, frame - 52);
  const outroSpring = spring({
    frame: outroFrame,
    fps,
    config: { damping: 18, stiffness: 85, mass: 1.05 },
  });
  const taglineSpring = spring({
    frame: Math.max(0, frame - 66),
    fps,
    config: { damping: 20, stiffness: 90 },
  });
  const auraScale = interpolate(outroSpring, [0, 1], [0.6, 1.08]);
  const sweepProgress = interpolate(frame, [62, 112], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, pointerEvents: 'none' }}>
      {/* PHASE A: Paralinguistic Quest Floating Depth Card */}
      {frame < 62 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'flex-start',
            paddingLeft: 100,
            opacity: questOut * interpolate(questIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div style={{ perspective: 1200 }}>
            <div
              style={{
                width: 740,
                padding: '38px 42px',
                borderRadius: 28,
                background:
                  'linear-gradient(145deg, rgba(17, 25, 48, 0.88) 0%, rgba(9, 14, 28, 0.92) 100%)',
                border: `1.5px solid ${COLORS.violetGlow}66`,
                boxShadow:
                  '0 30px 68px rgba(0, 0, 0, 0.6), 0 0 44px rgba(124, 58, 237, 0.25), inset 0 1px 0 rgba(255,255,255,0.16)',
                backdropFilter: 'blur(20px)',
                transform: `rotateY(7deg) rotateX(2deg) translateY(${
                  interpolate(questIn, [0, 1], [44, 0]) + questFloatY
                }px) scale(${interpolate(questIn, [0, 1], [0.92, 1])})`,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: 'rgba(124, 58, 237, 0.22)',
                  border: `1px solid ${COLORS.violetGlow}70`,
                  fontFamily: MONO_FONT_FAMILY,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: COLORS.violetGlow,
                  marginBottom: 18,
                }}
              >
                EXPERIMENTAL LAB MODULE
              </div>

              <h3
                style={{
                  margin: '0 0 12px 0',
                  fontSize: 38,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: COLORS.textPrimary,
                }}
              >
                Paralinguistic Quest
              </h3>

              <p
                style={{
                  margin: '0 0 26px 0',
                  fontSize: 20,
                  lineHeight: 1.5,
                  color: COLORS.textSecondary,
                }}
              >
                Eksperimen interaktif menguji pergeseran makna pragmatik akibat{' '}
                <strong style={{ color: COLORS.cyanGlow }}>Emoji</strong> &amp;{' '}
                <strong style={{ color: COLORS.amber }}>Capslock</strong> pada interaksi digital.
              </p>

              {/* Interactive Pill Preview */}
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                {[
                  { label: '🙏 Emoji Softener', color: COLORS.cyan },
                  { label: 'CAPS Intensity +42%', color: COLORS.amber },
                  { label: '😏 Sarcasm Shift', color: COLORS.violetGlow },
                ].map((pill, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 18px',
                      borderRadius: 14,
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: `1px solid ${pill.color}66`,
                      fontFamily: MONO_FONT_FAMILY,
                      fontSize: 15,
                      fontWeight: 600,
                      color: '#FFFFFF',
                      boxShadow: `0 0 16px ${pill.color}22`,
                    }}
                  >
                    {pill.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* PHASE B: Converging Cyan-Violet Aura & Final Civica Lockup */}
      {frame >= 48 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '80px',
            textAlign: 'center',
          }}
        >
          {/* Converging Cyan-Violet Volumetric Aura */}
          <div
            style={{
              position: 'absolute',
              width: 920,
              height: 520,
              borderRadius: '50%',
              background: `radial-gradient(ellipse at 38% 50%, rgba(6, 182, 212, 0.34) 0%, transparent 58%), radial-gradient(ellipse at 62% 50%, rgba(124, 58, 237, 0.34) 0%, transparent 58%), radial-gradient(ellipse at center, rgba(7, 11, 20, 0.84) 0%, rgba(7, 11, 20, 0.45) 60%, transparent 80%)`,
              filter: 'blur(26px)',
              transform: `scale(${auraScale})`,
              opacity: interpolate(outroSpring, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              opacity: interpolate(outroSpring, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
              transform: `translateY(${interpolate(outroSpring, [0, 1], [34, 0])}px) scale(${interpolate(
                outroSpring,
                [0, 1],
                [0.9, 1]
              )})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
              <CivicaLogo size={112} sweepProgress={sweepProgress} pulsePhase={frame * 0.14} />

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
                <h1
                  style={{
                    margin: 0,
                    fontSize: 92,
                    fontWeight: 800,
                    letterSpacing: '0.12em',
                    lineHeight: 1,
                    color: '#FFFFFF',
                    textShadow:
                      '0 0 30px rgba(34, 211, 238, 0.55), 0 0 60px rgba(124, 58, 237, 0.4), 0 6px 24px rgba(0, 0, 0, 0.7)',
                  }}
                >
                  CIVICA
                </h1>
                <div
                  style={{
                    width: '100%',
                    height: 4,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${COLORS.cyanGlow}, #FFFFFF ${
                      sweepProgress * 100
                    }%, ${COLORS.violetGlow})`,
                    boxShadow: `0 0 18px ${COLORS.cyanGlow}88`,
                  }}
                />
              </div>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: 32,
                fontWeight: 600,
                color: COLORS.textPrimary,
                letterSpacing: '-0.01em',
                maxWidth: 860,
                opacity: interpolate(taglineSpring, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
                transform: `translateY(${interpolate(taglineSpring, [0, 1], [18, 0])}px)`,
              }}
            >
              &ldquo;Pahami Nuansa Kesantunan Bahasa di Ruang Digital&rdquo;
            </p>

            <div
              style={{
                marginTop: 8,
                padding: '10px 24px',
                borderRadius: 999,
                background: 'rgba(13, 21, 38, 0.78)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                fontFamily: MONO_FONT_FAMILY,
                fontSize: 15,
                letterSpacing: '0.08em',
                color: COLORS.textSecondary,
                opacity: interpolate(taglineSpring, [0.2, 1], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              PLATFORM RISET KESANTUNAN BAHASA &amp; PRAGMATIK AI • TELKOM UNIVERSITY
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
