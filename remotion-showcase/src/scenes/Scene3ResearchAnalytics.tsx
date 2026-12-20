import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY, MONO_FONT_FAMILY } from '../styles/theme';

const DISTRIBUTION_BARS = [
  { code: '[1]', label: 'Kesopanan Positif', value: 86, count: '1.142', color: COLORS.cyan },
  { code: '[2]', label: 'Netral / Informatif', value: 64, count: '790', color: '#38BDF8' },
  { code: '[3]', label: 'Sarkastik', value: 72, count: '618', color: COLORS.violet },
  { code: '[5]', label: 'Kritik Tajam', value: 49, count: '384', color: COLORS.violetGlow },
  { code: '[8]', label: 'Ketidaksopanan Terbuka', value: 38, count: '261', color: COLORS.rose },
  { code: '[11]', label: 'Berulang / Capslock', value: 58, count: '246', color: COLORS.amber },
];

function formatIndonesianNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Scene 3: Research Analytics (Frames 315 - 465 / 5 seconds, local 0..150)
 * High-elevation 3D perspective + Glassmorphism Bento HUD Cards with animated counters
 * and a spring-animated category distribution bar chart.
 */
export const Scene3ResearchAnalytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [134, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Animated Counters
  const counterProgress = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 24, stiffness: 55 },
    durationInFrames: 55,
  });

  const kbCount = formatIndonesianNumber(interpolate(counterProgress, [0, 1], [0, 3441]));
  const taxonomyCount = Math.round(interpolate(counterProgress, [0, 1], [0, 11]));

  const card1Spring = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 18, stiffness: 120 } });
  const card2Spring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 18, stiffness: 120 } });
  const card3Spring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 18, stiffness: 120 } });
  const chartCardSpring = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 20, stiffness: 105 } });

  const kpiCards = [
    {
      value: `${kbCount}+`,
      title: 'Pola Knowledge Base',
      sub: 'Dataset terkurasi + ekspansi AI tervalidasi',
      accent: COLORS.cyan,
      tag: 'HYBRID CORPUS',
      anim: card1Spring,
    },
    {
      value: `${taxonomyCount} Kode`,
      title: 'Taksonomi Resmi Kesantunan & Ketidaksopanan',
      sub: 'Klasifikasi pragmatik presisi tinggi (Kode 1–11)',
      accent: COLORS.violet,
      tag: 'PRAGMATIC SCHEMA',
      anim: card2Spring,
    },
    {
      value: 'χ² Ready',
      title: 'Uji Chi-Square Goodness of Fit & Ekspor SPSS',
      sub: 'Validasi statistik otomatis (.CSV / .SAV)',
      accent: COLORS.emerald,
      tag: 'STATISTICAL ENGINE',
      anim: card3Spring,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        padding: '92px 84px 72px',
        fontFamily: FONT_FAMILY,
        opacity: enterOpacity * exitOpacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 28,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          transform: `translateY(${interpolate(card1Spring, [0, 1], [18, 0])}px)`,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: MONO_FONT_FAMILY,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: COLORS.cyanGlow,
              marginBottom: 8,
            }}
          >
            RESEARCH ANALYTICS &amp; STATISTICAL HUD
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: COLORS.textPrimary,
            }}
          >
            Arsitektur Data untuk Riset Akademik
          </h2>
        </div>

        <div
          style={{
            padding: '10px 18px',
            borderRadius: 12,
            background: 'rgba(13, 21, 38, 0.78)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            fontFamily: MONO_FONT_FAMILY,
            fontSize: 14,
            color: COLORS.textSecondary,
          }}
        >
          p-value &lt; 0.001 • SPSS EXPORT READY
        </div>
      </div>

      {/* Top Row: 3 Bento KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 24,
        }}
      >
        {kpiCards.map((card, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              padding: '28px 30px',
              borderRadius: 24,
              background:
                'linear-gradient(155deg, rgba(15, 24, 44, 0.82) 0%, rgba(8, 13, 25, 0.88) 100%)',
              border: `1px solid ${card.accent}50`,
              boxShadow: `0 20px 44px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 28px ${card.accent}18`,
              backdropFilter: 'blur(18px)',
              transform: `translateY(${interpolate(card.anim, [0, 1], [34, 0])}px) scale(${interpolate(
                card.anim,
                [0, 1],
                [0.95, 1]
              )})`,
              opacity: interpolate(card.anim, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <div
              style={{
                display: 'inline-block',
                fontFamily: MONO_FONT_FAMILY,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: card.accent,
                marginBottom: 14,
              }}
            >
              {card.tag}
            </div>

            <div
              style={{
                fontSize: 58,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
                color: '#FFFFFF',
                textShadow: `0 0 24px ${card.accent}44`,
                marginBottom: 12,
              }}
            >
              {card.value}
            </div>

            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.textPrimary,
                lineHeight: 1.3,
                marginBottom: 6,
              }}
            >
              {card.title}
            </div>

            <div style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.4 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Bottom Bento Card: Category Distribution Bar Chart */}
      <div
        style={{
          flex: 1,
          minHeight: 330,
          padding: '28px 34px',
          borderRadius: 26,
          background:
            'linear-gradient(160deg, rgba(13, 21, 38, 0.84) 0%, rgba(7, 11, 20, 0.9) 100%)',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          boxShadow: '0 24px 52px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
          backdropFilter: 'blur(18px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transform: `translateY(${interpolate(chartCardSpring, [0, 1], [36, 0])}px)`,
          opacity: interpolate(chartCardSpring, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                backgroundColor: COLORS.cyanGlow,
                boxShadow: `0 0 10px ${COLORS.cyanGlow}`,
              }}
            />
            <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.textPrimary }}>
              Distribusi Kategori Kesantunan &amp; Ketidaksopanan
            </span>
          </div>
          <span
            style={{
              fontFamily: MONO_FONT_FAMILY,
              fontSize: 13,
              color: COLORS.textMuted,
              letterSpacing: '0.08em',
            }}
          >
            REAL-TIME CORPUS FREQUENCY
          </span>
        </div>

        {/* Bar Chart Area */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 24,
            alignItems: 'end',
            flex: 1,
            paddingTop: 24,
          }}
        >
          {DISTRIBUTION_BARS.map((bar, idx) => {
            const barSpring = spring({
              frame: Math.max(0, frame - (24 + idx * 5)),
              fps,
              config: { damping: 16, stiffness: 90, mass: 0.9 },
            });
            const barHeightPct = bar.value * barSpring;

            return (
              <div
                key={bar.code}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    fontFamily: MONO_FONT_FAMILY,
                    fontSize: 16,
                    fontWeight: 700,
                    color: COLORS.textPrimary,
                    opacity: barSpring,
                  }}
                >
                  {bar.count}
                </span>

                <div
                  style={{
                    width: '100%',
                    height: 270,
                    borderRadius: 16,
                    background: 'rgba(148, 163, 184, 0.08)',
                    border: '1px solid rgba(148, 163, 184, 0.14)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: 6,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: `${Math.max(4, barHeightPct)}%`,
                      borderRadius: 10,
                      background: `linear-gradient(180deg, ${bar.color} 0%, ${bar.color}66 100%)`,
                      boxShadow: `0 0 22px ${bar.color}55`,
                    }}
                  />
                </div>

                <div style={{ textAlign: 'center', lineHeight: 1.25 }}>
                  <div
                    style={{
                      fontFamily: MONO_FONT_FAMILY,
                      fontSize: 13,
                      fontWeight: 700,
                      color: bar.color,
                    }}
                  >
                    {bar.code}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: COLORS.textSecondary,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: 230,
                    }}
                  >
                    {bar.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
