import { useId } from 'react'

// Harmonious 3-Tone Celebratory Palette for all 11 Geo-Squad Mascots
export const WRAPPED_STAGE_PALETTES = {
  1: { dominant: '#14B8A6', secondary: '#38BDF8', accent: '#FDBA74', lightBase: '#F3FBF9' }, // Sapa
  2: { dominant: '#0EA5E9', secondary: '#818CF8', accent: '#5EEAD4', lightBase: '#F2F9FE' }, // Rama
  3: { dominant: '#3B82F6', secondary: '#A855F7', accent: '#22D3EE', lightBase: '#F3F7FF' }, // Sindi
  4: { dominant: '#F43F5E', secondary: '#FB923C', accent: '#C084FC', lightBase: '#FFF6F7' }, // Cemo
  5: { dominant: '#6366F1', secondary: '#F472B6', accent: '#38BDF8', lightBase: '#F5F6FF' }, // Roni
  6: { dominant: '#EF4444', secondary: '#FBBF24', accent: '#C084FC', lightBase: '#FFF7F5' }, // Bara
  7: {
    dominant: '#F59E0B',
    secondary: '#FB7185',
    accent: '#A78BFA',
    accent2: '#5EEAD4',
    warmPeach: '#FDBA74',
    lightBase: '#FFFBF5',
  }, // Tegu
  8: { dominant: '#D946EF', secondary: '#818CF8', accent: '#FDA4AF', lightBase: '#FDF5FF' }, // Ceci
  9: { dominant: '#F97316', secondary: '#FB7185', accent: '#38BDF8', lightBase: '#FFF8F3' }, // Pantik
  10: { dominant: '#8B5CF6', secondary: '#F472B6', accent: '#2DD4BF', lightBase: '#F8F5FF' }, // Sambat
  11: { dominant: '#EC4899', secondary: '#A855F7', accent: '#FCD34D', lightBase: '#FFF5FA' }, // Gema
}

export function getWrappedStagePalette(code) {
  return WRAPPED_STAGE_PALETTES[Number(code)] || WRAPPED_STAGE_PALETTES[3]
}

// 7 Asymmetric Glass Bubbles placed strictly in left & right flanks (never behind center card/header)
const GLASS_BUBBLES = [
  { id: 'b1', size: 64, top: '16%', left: '6%', duration: '7.4s', delay: '0s', desktopOnly: false },
  { id: 'b2', size: 32, top: '34%', left: '16%', duration: '5.8s', delay: '0.8s', desktopOnly: true },
  { id: 'b3', size: 48, top: '66%', left: '9%', duration: '6.8s', delay: '1.5s', desktopOnly: false },
  { id: 'b4', size: 26, top: '80%', left: '21%', duration: '5.4s', delay: '0.4s', desktopOnly: true },
  { id: 'b5', size: 58, top: '20%', right: '7%', duration: '7.8s', delay: '1.1s', desktopOnly: false },
  { id: 'b6', size: 36, top: '48%', right: '14%', duration: '6.2s', delay: '0.3s', desktopOnly: true },
  { id: 'b7', size: 52, top: '74%', right: '8%', duration: '7.1s', delay: '1.8s', desktopOnly: false },
]

// 12 Tiny Celebratory Confetti Ribbons (flanks only, clean & airy)
const CONFETTI_BITS = [
  { id: 'c1', w: 11, h: 5, top: '22%', left: '13%', rotate: -28, tone: 'dominant' },
  { id: 'c2', w: 8, h: 4, top: '30%', left: '8%', rotate: 38, tone: 'secondary' },
  { id: 'c3', w: 10, h: 4, top: '45%', left: '19%', rotate: -18, tone: 'white' },
  { id: 'c4', w: 7, h: 7, top: '57%', left: '6%', rotate: 24, tone: 'accent' },
  { id: 'c5', w: 12, h: 4, top: '74%', left: '15%', rotate: -42, tone: 'dominant' },
  { id: 'c6', w: 9, h: 4, top: '86%', left: '11%', rotate: 16, tone: 'secondary' },
  { id: 'c7', w: 11, h: 5, top: '18%', right: '16%', rotate: 32, tone: 'secondary' },
  { id: 'c8', w: 8, h: 4, top: '32%', right: '9%', rotate: -24, tone: 'accent' },
  { id: 'c9', w: 10, h: 4, top: '42%', right: '21%', rotate: 44, tone: 'white' },
  { id: 'c10', w: 12, h: 4, top: '61%', right: '11%', rotate: -34, tone: 'dominant' },
  { id: 'c11', w: 7, h: 7, top: '70%', right: '19%', rotate: 20, tone: 'accent' },
  { id: 'c12', w: 9, h: 4, top: '84%', right: '14%', rotate: -16, tone: 'secondary' },
]

// 6 Crisp 4-Point Sparkles framing the card area
const SPARKLES = [
  { id: 's1', size: 18, top: '26%', left: '22%', delay: '0s' },
  { id: 's2', size: 14, top: '54%', left: '13%', delay: '1.2s' },
  { id: 's3', size: 20, top: '78%', left: '24%', delay: '2.1s' },
  { id: 's4', size: 20, top: '25%', right: '22%', delay: '0.6s' },
  { id: 's5', size: 15, top: '56%', right: '17%', delay: '1.7s' },
  { id: 's6', size: 16, top: '82%', right: '23%', delay: '2.5s' },
]

export default function WrappedStageBackdrop({
  persona,
  isDark = false,
  prefersReducedMotion = false,
}) {
  const uid = useId().replace(/:/g, '')
  const palette = getWrappedStagePalette(persona?.dominantCode)
  const { dominant, secondary, accent, accent2, warmPeach, lightBase } = palette
  const secondaryRight = accent2 || accent
  const topLeftTint = warmPeach || dominant

  const resolveConfettiColor = (tone) => {
    if (tone === 'dominant') return dominant
    if (tone === 'secondary') return secondary
    if (tone === 'accent') return secondaryRight
    return isDark ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.92)'
  }

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: isDark ? '#0B1026' : lightBase }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500 select-none"
    >
      {/* Pure 2D Float & Sparkle Keyframes (Zero 3D Transform, prefers-reduced-motion safe) */}
      <style>{`
        @keyframes wrappedBubbleFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        @keyframes wrappedSparklePulse {
          0%, 100% { opacity: 0.48; transform: scale(0.9); }
          50% { opacity: 0.95; transform: scale(1.08); }
        }
        .wrapped-bubble-anim {
          animation: wrappedBubbleFloat var(--bubble-dur, 6.8s) ease-in-out var(--bubble-delay, 0s) infinite;
        }
        .wrapped-sparkle-anim {
          animation: wrappedSparklePulse 4.2s ease-in-out var(--sparkle-delay, 0s) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .wrapped-bubble-anim,
          .wrapped-sparkle-anim {
            animation: none;
          }
        }
      `}</style>

      {/* LAYER 1: Dynamic 3-Tone Harmonious Mesh Gradient (5 seamless full-viewport radial orbs) */}
      {/* 1A. Top-Left Dominant Orb */}
      <div
        className="absolute -top-32 -left-28 h-[500px] w-[560px] rounded-full blur-[110px] transition-all duration-500 sm:h-[660px] sm:w-[740px]"
        style={{
          background: `radial-gradient(circle, ${topLeftTint} 0%, ${dominant}B8 46%, transparent 74%)`,
          opacity: isDark ? 0.42 : 0.42,
        }}
      />

      {/* 1B. Top-Right Secondary Orb */}
      <div
        className="absolute -top-28 -right-28 h-[480px] w-[540px] rounded-full blur-[115px] transition-all duration-500 sm:h-[620px] sm:w-[700px]"
        style={{
          background: `radial-gradient(circle, ${secondary} 0%, ${accent}99 48%, transparent 74%)`,
          opacity: isDark ? 0.36 : 0.34,
        }}
      />

      {/* 1C. Center-Left / Behind-Card Dominant Focal Glow */}
      <div
        className="absolute top-[48%] left-1/2 h-[480px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[115px] transition-all duration-500 sm:h-[620px] sm:w-[680px]"
        style={{
          background: `radial-gradient(circle, ${dominant} 0%, ${secondary}70 48%, transparent 74%)`,
          opacity: isDark ? 0.38 : 0.28,
        }}
      />

      {/* 1D. Bottom-Left Secondary & Accent Blend Orb */}
      <div
        className="absolute -bottom-36 -left-24 h-[460px] w-[540px] rounded-full blur-[115px] transition-all duration-500 sm:h-[600px] sm:w-[680px]"
        style={{
          background: `radial-gradient(circle, ${secondary} 0%, ${dominant}80 48%, transparent 74%)`,
          opacity: isDark ? 0.34 : 0.32,
        }}
      />

      {/* 1E. Bottom-Right Accent Orb */}
      <div
        className="absolute -right-28 -bottom-32 h-[500px] w-[580px] rounded-full blur-[115px] transition-all duration-500 sm:h-[660px] sm:w-[740px]"
        style={{
          background: `radial-gradient(circle, ${secondaryRight} 0%, ${accent}AA 46%, transparent 74%)`,
          opacity: isDark ? 0.38 : 0.38,
        }}
      />

      {/* Subtle Upper-Center Header Readability Veil (keeps title & STEP 01-04 crisp in Light Mode) */}
      {!isDark && (
        <div
          className="absolute inset-x-0 top-0 h-56"
          style={{
            background:
              'radial-gradient(ellipse 68% 82% at 50% 8%, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.24) 58%, transparent 100%)',
          }}
        />
      )}

      {/* LAYER 2: Silky Translucent Sweeping Waves + Subtle Editorial Halftone Dot Grid (Full-Width Pure SVG) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          {/* Silky Translucent White Wave Fills */}
          <linearGradient id={`${uid}-wave-a`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.1' : '0.24'} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.04' : '0.1'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={isDark ? '0' : '0.02'} />
          </linearGradient>

          <linearGradient id={`${uid}-wave-b`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.08' : '0.2'} />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.03' : '0.07'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${uid}-wave-c`} x1="0%" y1="0%" x2="90%" y2="80%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.09' : '0.22'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Editorial Halftone Dot Pattern + Radial Fade Masks */}
          <pattern id={`${uid}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle
              cx="3"
              cy="3"
              r="1.45"
              fill={isDark ? '#FFFFFF' : '#0F172A'}
              fillOpacity={isDark ? '0.16' : '0.15'}
            />
          </pattern>

          <radialGradient id={`${uid}-dot-fade-left`} cx="12%" cy="54%" r="24%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-dot-fade-right`} cx="88%" cy="20%" r="22%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          <mask id={`${uid}-mask-left`}>
            <rect width="1440" height="900" fill={`url(#${uid}-dot-fade-left)`} />
          </mask>
          <mask id={`${uid}-mask-right`}>
            <rect width="1440" height="900" fill={`url(#${uid}-dot-fade-right)`} />
          </mask>
        </defs>

        {/* Halftone Dot Grid Accents (Left-Middle & Top-Right) */}
        <rect width="1440" height="900" fill={`url(#${uid}-dots)`} mask={`url(#${uid}-mask-left)`} />
        <rect width="1440" height="900" fill={`url(#${uid}-dots)`} mask={`url(#${uid}-mask-right)`} />

        {/* Wave 1: Soft Translucent Curve Sweeping from Top-Left Corner */}
        <path
          d="M -60 -40 L 660 -40 C 550 110, 420 205, 250 265 C 120 310, 18 355, -60 440 Z"
          fill={`url(#${uid}-wave-c)`}
        />
        <path
          d="M 660 -40 C 550 110, 420 205, 250 265 C 120 310, 18 355, -60 440"
          fill="none"
          stroke={isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.5)'}
          strokeWidth="1.5"
        />

        {/* Wave 2: Broad Silky Ribbon Sweeping from Mid-Left across to Bottom-Right */}
        <path
          d="M -80 510 C 170 390, 420 445, 700 570 C 960 685, 1210 660, 1520 535 L 1520 960 L -80 960 Z"
          fill={`url(#${uid}-wave-a)`}
        />
        <path
          d="M -80 510 C 170 390, 420 445, 700 570 C 960 685, 1210 660, 1520 535"
          fill="none"
          stroke={isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.52)'}
          strokeWidth="1.6"
        />

        {/* Wave 3: Secondary Silky Counter-Ribbon Sweeping Lower-Left to Right-Bottom */}
        <path
          d="M -80 680 C 210 755, 510 640, 845 685 C 1110 720, 1315 620, 1520 650 L 1520 960 L -80 960 Z"
          fill={`url(#${uid}-wave-b)`}
        />
        <path
          d="M -80 680 C 210 755, 510 640, 845 685 C 1110 720, 1315 620, 1520 650"
          fill="none"
          stroke={isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.42)'}
          strokeWidth="1.35"
        />
      </svg>

      {/* LAYER 3A: 7 Floating Glass Bubbles (Left & Right Flanks, specular top-left highlight) */}
      {GLASS_BUBBLES.map((b) => (
        <div
          key={b.id}
          style={{
            width: `${b.size}px`,
            height: `${b.size}px`,
            top: b.top,
            left: b.left,
            right: b.right,
            '--bubble-dur': b.duration,
            '--bubble-delay': b.delay,
            backgroundImage: isDark
              ? `radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.1) 36%, ${dominant}22 72%, rgba(255, 255, 255, 0.14) 100%)`
              : `radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.28) 38%, ${dominant}1A 74%, rgba(255, 255, 255, 0.42) 100%)`,
            border: isDark
              ? '1px solid rgba(255, 255, 255, 0.22)'
              : '1px solid rgba(255, 255, 255, 0.68)',
            boxShadow: isDark
              ? 'inset 0 2px 8px rgba(255, 255, 255, 0.18), 0 10px 26px -10px rgba(0, 0, 0, 0.4)'
              : 'inset 0 2px 10px rgba(255, 255, 255, 0.65), 0 10px 24px -12px rgba(15, 23, 42, 0.14)',
          }}
          className={`absolute rounded-full ${
            b.desktopOnly ? 'hidden md:block' : 'block'
          } ${prefersReducedMotion ? '' : 'wrapped-bubble-anim'}`}
        >
          {/* Crisp Top-Left Specular Glint */}
          <span
            style={{
              width: `${Math.max(6, Math.round(b.size * 0.24))}px`,
              height: `${Math.max(4, Math.round(b.size * 0.15))}px`,
              top: '18%',
              left: '20%',
              transform: 'rotate(-32deg)',
            }}
            className="absolute rounded-full bg-white/80"
          />
        </div>
      ))}

      {/* LAYER 3B: 12 Tiny Celebratory Confetti Ribbons (2D rotate only) */}
      {CONFETTI_BITS.map((c) => (
        <span
          key={c.id}
          style={{
            width: `${c.w}px`,
            height: `${c.h}px`,
            top: c.top,
            left: c.left,
            right: c.right,
            backgroundColor: resolveConfettiColor(c.tone),
            opacity: isDark ? 0.68 : 0.72,
            transform: `rotate(${c.rotate}deg)`,
          }}
          className="absolute hidden rounded-[2px] sm:block"
        />
      ))}

      {/* LAYER 3C: 6 Crisp 4-Point White Sparkles */}
      {SPARKLES.map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 24 24"
          width={s.size}
          height={s.size}
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            '--sparkle-delay': s.delay,
          }}
          className={`absolute hidden md:block ${
            prefersReducedMotion ? 'opacity-75' : 'wrapped-sparkle-anim'
          }`}
        >
          <path
            d="M12 1.5 L14.1 9.9 L22.5 12 L14.1 14.1 L12 22.5 L9.9 14.1 L1.5 12 L9.9 9.9 Z"
            fill="#FFFFFF"
            fillOpacity={isDark ? '0.85' : '0.92'}
          />
        </svg>
      ))}
    </div>
  )
}
