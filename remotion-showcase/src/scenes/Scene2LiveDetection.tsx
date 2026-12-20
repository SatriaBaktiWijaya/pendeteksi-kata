import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY, MONO_FONT_FAMILY } from '../styles/theme';

interface DetectionSample {
  id: number;
  handle: string;
  author: string;
  time: string;
  segments: { text: string; highlight?: boolean }[];
  badgeText: string;
  accent: string;
  accentSoft: string;
  confidence: string;
  engineLabel: string;
  startFrame: number;
  endFrame: number;
  targetPoint: { x: number; y: number };
}

const DETECTION_SAMPLES: DetectionSample[] = [
  {
    id: 1,
    handle: '@nadia_pratiwi',
    author: 'Nadia Pratiwi',
    time: '2m lalu • X',
    segments: [
      { text: 'Terima kasih', highlight: true },
      { text: ' banyak arahannya, sangat membantu 🙏' },
    ],
    badgeText: '[1] Kesopanan Positif • Dataset',
    accent: COLORS.cyan,
    accentSoft: 'rgba(6, 182, 212, 0.2)',
    confidence: '99.2% Match',
    engineLabel: 'DATASET-FIRST INDEX',
    startFrame: 0,
    endFrame: 70,
    targetPoint: { x: 580, y: 515 },
  },
  {
    id: 2,
    handle: '@dimas_kurnia',
    author: 'Dimas Kurniawan',
    time: '5m lalu • X',
    segments: [
      { text: 'Wah ' },
      { text: 'pintar sekali', highlight: true },
      { text: ' ya, baru datang pas rapat kelar.' },
    ],
    badgeText: '[3] Sarkastik • AI Learned',
    accent: COLORS.violet,
    accentSoft: 'rgba(124, 58, 237, 0.24)',
    confidence: '94.8% Pragmatic',
    engineLabel: 'GEMINI CONTEXTUAL AI',
    startFrame: 70,
    endFrame: 140,
    targetPoint: { x: 645, y: 470 },
  },
  {
    id: 3,
    handle: '@budi_santoso99',
    author: 'Budi Santoso',
    time: 'Baru saja • X',
    segments: [
      { text: 'WOY', highlight: true },
      { text: ' BACA DONG PENGUMUMANNYA' },
      { text: '!!!', highlight: true },
    ],
    badgeText: '[11] Bahasa Berulang / Capslock • 96%',
    accent: COLORS.rose,
    accentSoft: 'rgba(244, 63, 94, 0.22)',
    confidence: '96.0% Paralinguistic',
    engineLabel: 'HYBRID RULE + AI',
    startFrame: 140,
    endFrame: 210,
    targetPoint: { x: 530, y: 560 },
  },
];

/**
 * Scene 2: Live Detection (Frames 105 - 315 / 7 seconds, local 0..210)
 * Dynamic isometric 3D scanner on the left + 3 sequential 3D-tilted frosted glass X comment cards on the right,
 * linked by glowing SVG telemetry connectors.
 */
export const Scene2LiveDetection: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeIdx = frame < 70 ? 0 : frame < 140 ? 1 : 2;
  const activeSample = DETECTION_SAMPLES[activeIdx];
  const localCardFrame = frame - activeSample.startFrame;

  // Scene entrance & exit envelopes
  const sceneEnter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sceneExit = interpolate(frame, [196, 210], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sceneOpacity = sceneEnter * sceneExit;

  // Active card spring animation
  const cardIn = spring({
    frame: localCardFrame,
    fps,
    config: { damping: 16, stiffness: 130, mass: 0.85 },
  });

  const cardOut = interpolate(localCardFrame, [56, 68], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Shimmer light sweep across the active frosted glass card
  const shimmerX = interpolate(localCardFrame, [8, 42], [-40, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Trigger word highlight activation
  const highlightReveal = spring({
    frame: Math.max(0, localCardFrame - 12),
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  // SVG telemetry line draw progress
  const lineDraw = interpolate(localCardFrame, [4, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cardAnchor = { x: 1030, y: 520 };
  const midX = (activeSample.targetPoint.x + cardAnchor.x) / 2;
  const connectorPath = `M ${activeSample.targetPoint.x} ${activeSample.targetPoint.y} L ${midX} ${activeSample.targetPoint.y} L ${midX + 48} ${cardAnchor.y} L ${cardAnchor.x} ${cardAnchor.y}`;

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT_FAMILY,
        opacity: sceneOpacity,
        pointerEvents: 'none',
      }}
    >
      {/* Glowing SVG Telemetry Connector from 3D Matrix Scan Point -> Active Detection Card */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id="telemetryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={activeSample.accent} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.7" />
          </linearGradient>
        </defs>

        {/* Target Reticle on 3D Matrix */}
        <g
          transform={`translate(${activeSample.targetPoint.x}, ${activeSample.targetPoint.y})`}
          opacity={cardOut}
        >
          <circle
            r={20 + Math.sin(frame * 0.2) * 3}
            fill="none"
            stroke={activeSample.accent}
            strokeWidth="1.5"
            strokeOpacity="0.55"
            strokeDasharray="6 6"
          />
          <circle r={9} fill={activeSample.accent} fillOpacity="0.28" />
          <circle r={4} fill="#FFFFFF" />
        </g>

        {/* Connector Path */}
        <path
          d={connectorPath}
          fill="none"
          stroke={activeSample.accent}
          strokeWidth="5"
          strokeOpacity={0.2 * cardOut}
          strokeDasharray="700"
          strokeDashoffset={700 * (1 - lineDraw)}
        />
        <path
          d={connectorPath}
          fill="none"
          stroke="url(#telemetryGrad)"
          strokeWidth="2"
          strokeOpacity={0.9 * cardOut}
          strokeDasharray="700"
          strokeDashoffset={700 * (1 - lineDraw)}
        />
      </svg>

      {/* Left Bottom Status Pill under 3D Scanner */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          bottom: 78,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '12px 20px',
          borderRadius: 14,
          background: 'rgba(10, 17, 32, 0.78)',
          border: `1px solid ${activeSample.accent}55`,
          backdropFilter: 'blur(12px)',
          boxShadow: `0 8px 28px rgba(0,0,0,0.45), 0 0 20px ${activeSample.accent}22`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: activeSample.accent,
            boxShadow: `0 0 14px ${activeSample.accent}`,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontFamily: MONO_FONT_FAMILY,
              fontSize: 12,
              letterSpacing: '0.12em',
              color: COLORS.textMuted,
            }}
          >
            ACTIVE NEURAL CHANNEL
          </span>
          <span
            style={{
              fontFamily: MONO_FONT_FAMILY,
              fontSize: 15,
              fontWeight: 600,
              color: COLORS.textPrimary,
            }}
          >
            {activeSample.engineLabel} • {activeSample.confidence}
          </span>
        </div>
      </div>

      {/* Right Column: Live Detection Header + 3D-Tilted Frosted Glass Comment Card */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          right: 84,
          width: 780,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {/* Section Heading */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                fontFamily: MONO_FONT_FAMILY,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: activeSample.accent,
                padding: '5px 12px',
                borderRadius: 6,
                background: activeSample.accentSoft,
                border: `1px solid ${activeSample.accent}66`,
              }}
            >
              LIVE PRAGMATIC DETECTION
            </span>
            <span
              style={{
                fontFamily: MONO_FONT_FAMILY,
                fontSize: 14,
                color: COLORS.textMuted,
              }}
            >
              SAMPLE 0{activeSample.id} / 03
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: 42,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: COLORS.textPrimary,
              lineHeight: 1.15,
            }}
          >
            Deteksi Nuansa Kesantunan Real-Time
          </h2>
        </div>

        {/* 3D-Tilted Frosted Glass Comment Card */}
        <div
          style={{
            perspective: 1200,
            marginTop: 18,
          }}
        >
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 28,
              padding: '38px 40px',
              background:
                'linear-gradient(145deg, rgba(16, 26, 48, 0.86) 0%, rgba(9, 15, 29, 0.92) 100%)',
              border: `1.5px solid ${activeSample.accent}70`,
              boxShadow: `0 28px 64px rgba(0, 0, 0, 0.58), 0 0 42px ${activeSample.accent}28, inset 0 1px 0 rgba(255, 255, 255, 0.16)`,
              backdropFilter: 'blur(20px)',
              opacity: interpolate(cardIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }) * cardOut,
              transform: `rotateY(-7deg) rotateX(2.5deg) translateY(${interpolate(
                cardIn,
                [0, 1],
                [46, 0]
              )}px) scale(${interpolate(cardIn, [0, 1], [0.92, 1])})`,
              transformOrigin: 'center center',
            }}
          >
            {/* Shimmer Light Sweep */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(112deg, transparent ${shimmerX - 18}%, rgba(255, 255, 255, 0.16) ${shimmerX}%, transparent ${shimmerX + 18}%)`,
                pointerEvents: 'none',
              }}
            />

            {/* Card Top Bar: X Avatar & Handle */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 26,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${activeSample.accent}, #1E293B)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 20,
                    color: '#FFFFFF',
                    boxShadow: `0 0 18px ${activeSample.accent}44`,
                  }}
                >
                  {activeSample.author.charAt(0)}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.textPrimary }}>
                    {activeSample.author}
                  </span>
                  <span style={{ fontSize: 15, color: COLORS.textMuted }}>
                    {activeSample.handle} • {activeSample.time}
                  </span>
                </div>
              </div>

              {/* Minimal X Social Mark */}
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 18,
                  color: COLORS.textSecondary,
                }}
              >
                𝕏
              </div>
            </div>

            {/* Comment Body with Highlighted Trigger Phrases */}
            <div
              style={{
                fontSize: 33,
                fontWeight: 500,
                lineHeight: 1.48,
                color: '#F8FAFC',
                marginBottom: 32,
                letterSpacing: '-0.01em',
              }}
            >
              &ldquo;
              {activeSample.segments.map((seg, i) =>
                seg.highlight ? (
                  <span
                    key={i}
                    style={{
                      display: 'inline-block',
                      padding: '2px 12px',
                      margin: '0 2px',
                      borderRadius: 10,
                      background: activeSample.accentSoft,
                      border: `1.5px solid ${activeSample.accent}`,
                      color: '#FFFFFF',
                      fontWeight: 700,
                      boxShadow: `0 0 ${16 * highlightReveal}px ${activeSample.accent}66`,
                      transform: `scale(${interpolate(highlightReveal, [0, 1], [0.95, 1])})`,
                    }}
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
              &rdquo;
            </div>

            {/* Bottom Classification Result Badge */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 22,
                borderTop: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 20px',
                  borderRadius: 999,
                  background: activeSample.accentSoft,
                  border: `1.5px solid ${activeSample.accent}`,
                  boxShadow: `0 0 22px ${activeSample.accent}35`,
                }}
              >
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    backgroundColor: activeSample.accent,
                    boxShadow: `0 0 10px ${activeSample.accent}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: MONO_FONT_FAMILY,
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                  }}
                >
                  {activeSample.badgeText}
                </span>
              </div>

              <span
                style={{
                  fontFamily: MONO_FONT_FAMILY,
                  fontSize: 14,
                  color: COLORS.textMuted,
                }}
              >
                TOKENIZED &amp; VERIFIED
              </span>
            </div>
          </div>
        </div>

        {/* Step Indicator Dots */}
        <div style={{ display: 'flex', gap: 12, paddingLeft: 12 }}>
          {DETECTION_SAMPLES.map((s, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={s.id}
                style={{
                  height: 6,
                  width: isActive ? 56 : 18,
                  borderRadius: 999,
                  backgroundColor: isActive ? s.accent : 'rgba(148, 163, 184, 0.25)',
                  boxShadow: isActive ? `0 0 14px ${s.accent}` : 'none',
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
