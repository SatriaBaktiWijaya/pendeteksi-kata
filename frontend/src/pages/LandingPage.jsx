import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Gamepad2, Play } from 'lucide-react'
import AsikLogo from '../components/AsikLogo.tsx'
import Navbar from '../components/Navbar.jsx'
import GeoSquadAvatar from '../components/GeoSquadAvatar.jsx'
import { BahasaAsikTrigger } from '../components/BahasaAsikModal.jsx'
import AppleEmoji, { preloadAppleEmojis } from '../components/AppleEmoji.jsx'
import LiveDemoWidget from '../components/LiveDemoWidget.jsx'
import BentoShowcase from '../components/BentoShowcase.jsx'
import TaxonomyExplorer from '../components/TaxonomyExplorer.jsx'
import { TaxonomyMarqueeStrip } from '../components/motion/AmbientMotion.jsx'
import { ScrollProgressBar } from '../components/motion/SaasPrimitives.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
}

const fadeUpItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

function useCountUp(target, durationMs = 900, decimals = 0, disabled = false) {
  const [value, setValue] = useState(disabled ? target : 0)

  useEffect(() => {
    if (disabled) {
      setValue(target)
      return undefined
    }
    let frameId = 0
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = target * eased
      setValue(decimals > 0 ? Number(next.toFixed(decimals)) : Math.round(next))
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target, durationMs, decimals, disabled])

  return value
}

function getLayeredEmojiAnimate(isActive, motionType, prefersReduced) {
  if (!isActive) {
    return {
      opacity: 0,
      scale: prefersReduced ? 1 : 0.72,
      y: prefersReduced ? 0 : 4,
      x: 0,
      rotate: 0,
    }
  }
  if (prefersReduced) {
    return { opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 }
  }
  switch (motionType) {
    case 'shake':
      return {
        opacity: 1,
        scale: 1,
        y: 0,
        x: [0, -3, 3, -2, 2, 0],
        rotate: [0, -7, 7, -4, 4, 0],
      }
    case 'tilt':
      return {
        opacity: 1,
        scale: 1,
        y: 0,
        x: 0,
        rotate: [0, 10, -6, 3, 0],
      }
    case 'sigh':
      return {
        opacity: 1,
        scale: [0.92, 1.05, 0.98, 1],
        y: [0, 2, 0],
        x: 0,
        rotate: 0,
      }
    default: // bounce
      return {
        opacity: 1,
        scale: [0.85, 1.08, 1],
        y: [0, -5, 0],
        x: 0,
        rotate: 0,
      }
  }
}

const HERO_FLOATING_MASCOTS = [
  // Left Wing (6 mascots — organic asymmetric scatter, 3 depth tiers)
  {
    id: 'sapa',
    charId: 'sapa',
    name: 'Sapa',
    accent: '#0D9488',
    headlineLight: '#0D9488',
    headlineDark: '#2DD4BF',
    headlineEmoji: '😊',
    emojiMotion: 'bounce',
    size: 60,
    tierClass: 'opacity-100',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'top-[19%] left-[4%] xl:left-[7%]',
    rotate: -7,
    floatY: -11,
    duration: 5.4,
    delay: 0,
  },
  {
    id: 'roni',
    charId: 'ironi',
    name: 'Roni',
    accent: '#4F46E5',
    headlineLight: '#4F46E5',
    headlineDark: '#A5B4FC',
    headlineEmoji: '🤨',
    emojiMotion: 'tilt',
    size: 36,
    tierClass: 'opacity-75',
    visibilityClass: 'hidden xl:inline-flex',
    positionClass: 'top-[28%] left-[18%] xl:left-[20%]',
    rotate: 11,
    floatY: -8,
    duration: 6.4,
    delay: 0.7,
  },
  {
    id: 'rama',
    charId: 'rama',
    name: 'Rama',
    accent: '#0284C7',
    headlineLight: '#0284C7',
    headlineDark: '#38BDF8',
    headlineEmoji: '🙏',
    emojiMotion: 'bounce',
    size: 48,
    tierClass: 'opacity-90',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'top-[47%] left-[2.5%] xl:left-[4%]',
    rotate: 8,
    floatY: -9,
    duration: 6.1,
    delay: 0.35,
  },
  {
    id: 'ceci',
    charId: 'cerca',
    name: 'Ceci',
    accent: '#C026D3',
    headlineLight: '#C026D3',
    headlineDark: '#E879F9',
    headlineEmoji: '🗣️',
    emojiMotion: 'shake',
    size: 38,
    tierClass: 'opacity-75',
    visibilityClass: 'hidden xl:inline-flex',
    positionClass: 'top-[62%] left-[15%] xl:left-[17.5%]',
    rotate: -10,
    floatY: -8,
    duration: 5.0,
    delay: 1.1,
  },
  {
    id: 'tegu',
    charId: 'tegur',
    name: 'Tegu',
    accent: '#D97706',
    headlineLight: '#D97706',
    headlineDark: '#FBBF24',
    headlineEmoji: '⚠️',
    emojiMotion: 'shake',
    size: 58,
    tierClass: 'opacity-100',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'bottom-[13%] left-[6%] xl:left-[8.5%]',
    rotate: -6,
    floatY: -10,
    duration: 4.8,
    delay: 0.5,
  },
  {
    id: 'gema',
    charId: 'ulang',
    name: 'Gema',
    accent: '#DB2777',
    headlineLight: '#DB2777',
    headlineDark: '#F472B6',
    headlineEmoji: '🔁',
    emojiMotion: 'bounce',
    size: 44,
    tierClass: 'opacity-90',
    visibilityClass: 'hidden xl:inline-flex',
    positionClass: 'bottom-[6%] left-[22%] xl:left-[24%]',
    rotate: 9,
    floatY: -9,
    duration: 5.7,
    delay: 1.3,
  },

  // Right Wing (5 mascots — asymmetric stagger, 3 depth tiers)
  {
    id: 'sindi',
    charId: 'sindir',
    name: 'Sindi',
    accent: '#2563EB',
    headlineLight: '#2563EB',
    headlineDark: '#60A5FA',
    headlineEmoji: '🙃',
    emojiMotion: 'tilt',
    size: 62,
    tierClass: 'opacity-100',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'top-[18%] right-[5%] xl:right-[7.5%]',
    rotate: 7,
    floatY: -11,
    duration: 5.6,
    delay: 0.2,
  },
  {
    id: 'pantik',
    charId: 'provo',
    name: 'Pantik',
    accent: '#EA580C',
    headlineLight: '#EA580C',
    headlineDark: '#FB923C',
    headlineEmoji: '🔥',
    emojiMotion: 'shake',
    size: 36,
    tierClass: 'opacity-75',
    visibilityClass: 'hidden xl:inline-flex',
    positionClass: 'top-[33%] right-[18%] xl:right-[19.5%]',
    rotate: -11,
    floatY: -8,
    duration: 6.6,
    delay: 0.9,
  },
  {
    id: 'bara',
    charId: 'bentak',
    name: 'Bara',
    accent: '#DC2626',
    headlineLight: '#DC2626',
    headlineDark: '#F87171',
    headlineEmoji: '💢',
    emojiMotion: 'shake',
    size: 58,
    tierClass: 'opacity-100',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'top-[50%] right-[3%] xl:right-[5%]',
    rotate: -7,
    floatY: -10,
    duration: 4.5,
    delay: 0.45,
  },
  {
    id: 'cemo',
    charId: 'cemooh',
    name: 'Cemo',
    accent: '#E11D48',
    headlineLight: '#E11D48',
    headlineDark: '#FB7185',
    headlineEmoji: '🤬',
    emojiMotion: 'shake',
    size: 46,
    tierClass: 'opacity-90',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'bottom-[18%] right-[15%] xl:right-[17.5%]',
    rotate: 10,
    floatY: -9,
    duration: 5.3,
    delay: 1.15,
  },
  {
    id: 'sambat',
    charId: 'keluh',
    name: 'Sambat',
    accent: '#7C3AED',
    headlineLight: '#7C3AED',
    headlineDark: '#C084FC',
    headlineEmoji: '😩',
    emojiMotion: 'sigh',
    size: 48,
    tierClass: 'opacity-90',
    visibilityClass: 'lg:inline-flex',
    positionClass: 'bottom-[7%] right-[5%] xl:right-[8%]',
    rotate: -8,
    floatY: -10,
    duration: 6.0,
    delay: 0.65,
  },
]

export default function LandingPage() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const prefersReduced = useReducedMotion()
  const [activeHeroIdx, setActiveHeroIdx] = useState(6) // default Sindi (#2563EB brand blue)
  const countCodes = useCountUp(11, 850, 0, prefersReduced)
  const countAcc = useCountUp(84.7, 1050, 1, prefersReduced)

  useEffect(() => {
    preloadAppleEmojis(HERO_FLOATING_MASCOTS.map((item) => item.headlineEmoji))
  }, [])

  useEffect(() => {
    if (prefersReduced) return undefined
    const timer = setInterval(() => {
      setActiveHeroIdx((prev) => (prev + 1) % HERO_FLOATING_MASCOTS.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [prefersReduced])

  const activeHero = HERO_FLOATING_MASCOTS[activeHeroIdx] || HERO_FLOATING_MASCOTS[0]
  const activeHeadlineColor = isDark ? activeHero.headlineDark : activeHero.headlineLight
  const pillMascots = [0, 1, 2].map((offset) => ({
    slot: offset,
    mascot: HERO_FLOATING_MASCOTS[(activeHeroIdx + offset) % HERO_FLOATING_MASCOTS.length],
    zClass: offset === 0 ? 'z-30' : offset === 1 ? 'z-20' : 'z-10',
  }))

  return (
    <div className="bg-micro-grid relative min-h-screen text-[#1A2347] dark:text-[#F7FCFF]">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="relative z-20 overflow-x-clip">
        {/* HERO SECTION — Multi-Color Geo-Squad Spectrum Mesh + Clean Text Sanctuary + 11 Floating Mascots */}
        <section className="relative flex min-h-[72vh] items-center overflow-hidden pt-20 pb-20 sm:pt-24 sm:pb-24">
          {/* LAYER A: Vivid Multi-Color 11-Mascot Geo-Squad Spectrum Mesh (Soft U-Shape Arch: higher cool/warm flanks, delicate center-bottom curve) */}
          <div
            aria-hidden="true"
            style={{
              maskImage:
                'linear-gradient(to bottom, black 0%, black 72%, rgba(0, 0, 0, 0.45) 88%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, black 0%, black 72%, rgba(0, 0, 0, 0.45) 88%, transparent 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            {/* Far Left Flank Cool: Teal (#14B8A6 Sapa) + Sky (#0EA5E9 Rama) */}
            <div
              style={{
                background: 'radial-gradient(circle, #14B8A6 0%, #0EA5E9 54%, transparent 76%)',
                opacity: isDark ? 0.54 : 0.64,
              }}
              className="absolute bottom-[10%] -left-[8%] h-[420px] w-[500px] rounded-full blur-[95px]"
            />
            {/* Left-Center Curve Cool: Royal Blue (#2563EB Sindi) + Indigo (#4F46E5 Roni) */}
            <div
              style={{
                background: 'radial-gradient(circle, #2563EB 0%, #4F46E5 54%, transparent 76%)',
                opacity: isDark ? 0.5 : 0.54,
              }}
              className="absolute -bottom-[6%] left-[10%] h-[380px] w-[460px] rounded-full blur-[100px]"
            />
            {/* Center-Bottom Soft Dip: Violet (#7C3AED Sambat) + Fuchsia (#C026D3 Ceci) */}
            <div
              style={{
                background: 'radial-gradient(circle, #7C3AED 0%, #C026D3 52%, transparent 76%)',
                opacity: isDark ? 0.38 : 0.4,
              }}
              className="absolute -bottom-[18%] left-[33%] h-[340px] w-[480px] rounded-full blur-[110px]"
            />
            {/* Right-Center Curve Transition: Pink (#EC4899 Gema) + Crimson (#E11D48 Cemo) */}
            <div
              style={{
                background: 'radial-gradient(circle, #EC4899 0%, #E11D48 52%, transparent 76%)',
                opacity: isDark ? 0.42 : 0.46,
              }}
              className="absolute right-[22%] -bottom-[14%] h-[350px] w-[460px] rounded-full blur-[105px]"
            />
            {/* Right-Bottom Curve Warm: Red (#EF4444 Bara) + Orange (#F97316 Pantik) */}
            <div
              style={{
                background: 'radial-gradient(circle, #EF4444 0%, #F97316 54%, transparent 76%)',
                opacity: isDark ? 0.5 : 0.58,
              }}
              className="absolute right-[6%] -bottom-[4%] h-[380px] w-[460px] rounded-full blur-[98px]"
            />
            {/* Far Right Flank Warm: Amber (#F59E0B Tegu) + Orange (#F97316 Pantik) */}
            <div
              style={{
                background: 'radial-gradient(circle, #F59E0B 0%, #F97316 54%, transparent 76%)',
                opacity: isDark ? 0.52 : 0.64,
              }}
              className="absolute -right-[8%] bottom-[10%] h-[420px] w-[500px] rounded-full blur-[95px]"
            />
          </div>

          {/* LAYER B: Elliptical Radial White Sanctuary (forms organic U-arch around Headline, Subtitle, CTAs & stat row) */}
          <div
            aria-hidden="true"
            style={{
              background: isDark
                ? 'radial-gradient(ellipse 75% 78% at 50% 25%, #0B1026 55%, transparent 100%)'
                : 'radial-gradient(ellipse 75% 78% at 50% 25%, #FFFFFF 55%, transparent 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-[1]"
          />

          {/* LAYER C: Long Organic Seamless Bottom Fade-Out (dissolves gently into page canvas before marquee strip) */}
          <div
            aria-hidden="true"
            style={{
              background: isDark
                ? 'linear-gradient(to bottom, transparent 0%, rgba(20, 27, 56, 0.28) 42%, rgba(20, 27, 56, 0.72) 76%, #141B38 100%)'
                : 'linear-gradient(to bottom, transparent 0%, rgba(247, 252, 255, 0.28) 42%, rgba(247, 252, 255, 0.72) 76%, #F7FCFF 100%)',
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 sm:h-28"
          />

          {/* 11 Floating Geo-Squad Mascots — organic asymmetric scatter with 3 depth tiers (zero 3D transform, safe center & top zones) */}
          <div className="pointer-events-none absolute inset-0 z-10 mx-auto hidden max-w-[1440px] lg:block">
            {HERO_FLOATING_MASCOTS.map((m, idx) => {
              const isActiveMascot = activeHeroIdx === idx
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveHeroIdx(idx)}
                  onMouseEnter={() => setActiveHeroIdx(idx)}
                  aria-label={`Sorot karakter ${m.name}`}
                  animate={
                    prefersReduced
                      ? undefined
                      : {
                          y: [0, m.floatY, 0],
                          rotate: [m.rotate, m.rotate + (m.rotate > 0 ? 2 : -2), m.rotate],
                        }
                  }
                  transition={
                    prefersReduced
                      ? undefined
                      : {
                          duration: m.duration,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: m.delay,
                        }
                  }
                  style={{
                    borderColor: isActiveMascot
                      ? m.accent
                      : isDark
                        ? 'rgba(255, 255, 255, 0.14)'
                        : 'rgba(214, 229, 242, 0.92)',
                    boxShadow: isActiveMascot
                      ? `0 14px 28px -8px ${m.accent}66, 0 0 0 2px ${m.accent}55`
                      : isDark
                        ? '0 10px 24px -10px rgba(0, 0, 0, 0.5)'
                        : '0 10px 22px -10px rgba(26, 35, 71, 0.14)',
                  }}
                  className={`pointer-events-auto absolute aspect-square items-center justify-center rounded-full border-2 bg-white/92 p-1.5 backdrop-blur-md transition-all duration-300 hover:z-30 hover:scale-110 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-[#141B38]/90 ${
                    isActiveMascot ? 'z-20 opacity-100' : m.tierClass
                  } ${m.visibilityClass} ${m.positionClass}`}
                >
                  <GeoSquadAvatar
                    character={m.charId}
                    size={m.size}
                    isDark={isDark}
                    selected={false}
                    interactive
                    clickable={false}
                  />
                </motion.button>
              )
            })}
          </div>

          <div className="relative z-20 mx-auto w-full max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.div
              variants={staggerContainer}
              initial={prefersReduced ? false : 'hidden'}
              animate="show"
              className="mx-auto flex max-w-3xl flex-col items-center"
            >
              {/* Top Pill Badge with 3 Dynamic Overlapping Mini Geo-Squad Avatars (synced with activeHeroIdx) */}
              <motion.div variants={fadeUpItem} className="mb-6">
                <span
                  style={{
                    borderColor: isDark ? `${activeHeadlineColor}40` : `${activeHero.accent}38`,
                    boxShadow: isDark
                      ? `0 2px 14px -6px ${activeHeadlineColor}38`
                      : `0 2px 12px -6px ${activeHero.accent}30`,
                  }}
                  className="inline-flex items-center gap-2.5 rounded-full border bg-white/92 py-1 pr-3.5 pl-1.5 text-xs font-semibold text-[#1A2347] backdrop-blur-sm transition-[border-color,box-shadow] duration-300 dark:bg-[#1C254A]/90 dark:text-[#F7FCFF]"
                >
                  <span className="flex items-center -space-x-1.5" aria-hidden="true">
                    {pillMascots.map(({ slot, mascot, zClass }) => {
                      const isPrimarySlot = slot === 0
                      const slotAccent = isDark ? mascot.headlineDark : mascot.accent
                      return (
                        <span
                          key={slot}
                          style={
                            isPrimarySlot
                              ? {
                                  boxShadow: `0 0 0 1.5px ${slotAccent}, 0 0 0 3px ${isDark ? '#1C254A' : '#FFFFFF'}`,
                                }
                              : undefined
                          }
                          className={`relative inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white transition-shadow duration-300 dark:bg-[#141B38] ${zClass} ${
                            isPrimarySlot ? '' : 'ring-2 ring-white dark:ring-[#1C254A]'
                          }`}
                        >
                          <AnimatePresence initial={false}>
                            <motion.span
                              key={mascot.id}
                              initial={
                                prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.78 }
                              }
                              animate={{ opacity: 1, scale: 1 }}
                              exit={
                                prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.78 }
                              }
                              transition={{
                                duration: prefersReduced ? 0.1 : 0.22,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="absolute inset-0 inline-flex items-center justify-center"
                            >
                              <GeoSquadAvatar
                                character={mascot.charId}
                                size={22}
                                isDark={isDark}
                                selected={false}
                                interactive={false}
                                clickable={false}
                              />
                            </motion.span>
                          </AnimatePresence>
                        </span>
                      )
                    })}
                  </span>
                  <span>A Game by Ruang Santun • Telkom University</span>
                </span>
              </motion.div>

              {/* Centered Refined Editorial Headline */}
              <motion.h1
                variants={fadeUpItem}
                className="text-5xl leading-[1.12] font-semibold tracking-[-0.03em] text-[#1A2347] sm:text-6xl lg:text-[68px] dark:text-[#F7FCFF]"
              >
                <span className="block">Beda Budaya,</span>
                <span className="mt-1 inline-flex items-baseline justify-center whitespace-nowrap">
                  <span
                    style={{ color: activeHeadlineColor }}
                    className="inline-block transition-colors duration-500"
                  >
                    Tetap Asik.
                  </span>
                  {/* Pre-Mounted Layered Stack of 6 Apple Emojis (cap-height matched 0.64em, 0ms instant switch) */}
                  <span
                    aria-hidden="true"
                    className="relative ml-2 inline-flex h-[0.64em] w-[0.64em] translate-y-[0.04em] items-center justify-center align-baseline leading-none"
                  >
                    {HERO_FLOATING_MASCOTS.map((item) => {
                      const isItemActive = item.id === activeHero.id
                      return (
                        <motion.span
                          key={item.id}
                          initial={false}
                          animate={getLayeredEmojiAnimate(
                            isItemActive,
                            item.emojiMotion,
                            prefersReduced,
                          )}
                          transition={{
                            duration: prefersReduced ? 0.15 : isItemActive ? 0.28 : 0.18,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`absolute inset-0 flex items-center justify-center ${
                            isItemActive ? 'z-10' : 'pointer-events-none z-0'
                          }`}
                        >
                          <AppleEmoji
                            emoji={item.headlineEmoji}
                            sizeClassName="h-full w-full"
                            className="block"
                          />
                        </motion.span>
                      )
                    })}
                  </span>
                </span>
              </motion.h1>

              {/* Concise 2-Line Centered Subtitle (Light & Airy, Zero Cluttered Bold) */}
              <motion.p
                variants={fadeUpItem}
                className="mx-auto mt-5 max-w-xl text-base leading-relaxed font-normal text-slate-500 sm:text-lg dark:text-slate-400"
              >
                Arena simulasi interaktif dan detektor kesantunan berbasis{' '}
                <BahasaAsikTrigger className="font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                  BahasaAsik
                </BahasaAsikTrigger>{' '}
                untuk membaca nuansa komunikasi lintas budaya.
              </motion.p>

              {/* Centered CTA Buttons */}
              <motion.div
                variants={fadeUpItem}
                className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
              >
                <Link
                  to="/quest"
                  className="asik-cta-shine inline-flex items-center gap-2 rounded-xl bg-[#3B5BFF] px-6 py-3.5 text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(59,91,255,0.5)] transition hover:bg-[#2E4CE6] active:scale-[0.98]"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Mulai Simulasi Quest
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#live-demo"
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-base font-medium text-[#1A2347] active:scale-[0.98] dark:text-[#F7FCFF]"
                >
                  <Play className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                  Uji Kalimat
                </a>
              </motion.div>

              {/* Subtle Centered Research Telemetry Strip */}
              <motion.div
                variants={fadeUpItem}
                className="allo-tnum mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                <span>
                  <strong className="text-[#3B5BFF] dark:text-[#7DD3FC]">{countCodes} Kode</strong>{' '}
                  Taksonomi Resmi
                </span>
                <span aria-hidden="true" className="opacity-40">•</span>
                <span>
                  <strong className="text-[#0B7A6C] dark:text-[#1CE3C8]">
                    {countAcc.toFixed(1).replace('.', ',')}%
                  </strong>{' '}
                  Akurasi{' '}
                  <BahasaAsikTrigger
                    showIcon={false}
                    className="text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    BahasaAsik
                  </BahasaAsikTrigger>
                </span>
                <span aria-hidden="true" className="opacity-40">•</span>
                <span>
                  <strong className="text-[#1A2347] dark:text-[#F3A8F2]">χ² Ready</strong>{' '}
                  Chi-Square &amp; SPSS
                </span>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Below-Hero Sections */}
        <TaxonomyMarqueeStrip />
        <LiveDemoWidget />
        <BentoShowcase />
        <TaxonomyExplorer />
      </main>

      {/* CLEAN FOOTER */}
      <footer className="relative z-20 border-t border-[#D6E5F2] bg-white py-10 dark:border-white/10 dark:bg-[#1C254A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <AsikLogo
              size="md"
              showText
              showSubtitle
              subtitle="Arena Simulasi Interaksi & Komunikasi"
            />

            <div className="flex items-center gap-6 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              <Link to="/quest" className="transition hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8]">
                Arena Simulasi Quest
              </Link>
              <Link to="/dashboard" className="transition hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8]">
                Dashboard Peneliti
              </Link>
              <Link to="/login" className="transition hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8]">
                Masuk Admin
              </Link>
            </div>

            <p className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              A Game by Ruang Santun • Telkom University
            </p>
          </div>

          {/* DEVELOPED BY GITHUB CREDITS */}
          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-[#D6E5F2] pt-6 sm:flex-row dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 fill-current text-[#1A2347] dark:text-[#F7FCFF]"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>Developed by</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://github.com/Ekorifki"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                <span>@Ekorifki</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>

              <span className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">&amp;</span>

              <a
                href="https://github.com/SatriaBaktiWijaya"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                <span>@SatriaBaktiWijaya</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
