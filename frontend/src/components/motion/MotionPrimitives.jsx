import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import GeoSquadAvatar from '../GeoSquadAvatar.jsx'

const SCAN_CANDIDATES = [
  { code: 1, name: 'Sapa', hint: 'Kesopanan Positif', color: '#1CE3C8' },
  { code: 3, name: 'Sindi', hint: 'Sarkastik', color: '#3B5BFF' },
  { code: 6, name: 'Bara', hint: 'Memarahi', color: '#EF4444' },
  { code: 10, name: 'Sambat', hint: 'Keluhan / Emosional', color: '#8B5CF6' },
  { code: 2, name: 'Rama', hint: 'Santun Formal', color: '#38BDF8' },
]

const PING_PONG_ORDER = [0, 1, 2, 3, 4, 3, 2, 1]

export function PageTransition({ children }) {
  const prefersReduced = useReducedMotion()
  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedCounter({ value, suffix = '', duration = 600 }) {
  const target = Number(value) || 0
  const prefersReduced = useReducedMotion()
  const [display, setDisplay] = useState(target)

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target)
      return undefined
    }
    let frameId
    const start = performance.now()
    const initial = 0

    const tick = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(initial + (target - initial) * eased))
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target, duration, prefersReduced])

  return (
    <span className="allo-tnum">
      {display}
      {suffix}
    </span>
  )
}

export function AiScanningOverlay({ label = 'Mesin Analisis ASIK! sedang memindai tuturan...' }) {
  const prefersReduced = useReducedMotion()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (prefersReduced) return undefined
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % PING_PONG_ORDER.length)
    }, 460)
    return () => clearInterval(timer)
  }, [prefersReduced])

  const activeIdx = prefersReduced ? 1 : PING_PONG_ORDER[step]
  const activeCandidate = SCAN_CANDIDATES[activeIdx]
  // Each slot is 56px wide (44px avatar + 12px gap)
  const slotPitch = 56
  const totalWidth = SCAN_CANDIDATES.length * 44 + (SCAN_CANDIDATES.length - 1) * 12
  const loupeX = activeIdx * slotPitch

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-2xl border border-[#3B5BFF]/25 bg-[#EEF6FB] px-5 py-5 dark:border-[#1CE3C8]/30 dark:bg-[#141B38]"
    >
      <div className="relative flex flex-col items-center justify-center gap-3 text-center">
        {/* Geo-Squad Lineup + Sweeping Magnifying Glass */}
        <div
          className="relative flex items-center justify-center py-2"
          style={{ width: totalWidth, height: 64 }}
          aria-hidden="true"
        >
          <div className="flex items-center gap-3">
            {SCAN_CANDIDATES.map((cand, idx) => {
              const isFocused = idx === activeIdx
              return (
                <motion.div
                  key={cand.code}
                  animate={
                    prefersReduced
                      ? { scale: isFocused ? 1.1 : 0.94, opacity: isFocused ? 1 : 0.55 }
                      : {
                          scale: isFocused ? 1.16 : 0.9,
                          y: isFocused ? -3 : 0,
                          opacity: isFocused ? 1 : 0.48,
                        }
                  }
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="relative flex h-11 w-11 items-center justify-center rounded-full"
                  style={
                    isFocused
                      ? {
                          boxShadow: `0 0 0 2px ${cand.color}88, 0 8px 18px -4px ${cand.color}55`,
                        }
                      : undefined
                  }
                >
                  <GeoSquadAvatar
                    categoryCode={cand.code}
                    size={42}
                    isDark={isDark}
                    interactive={false}
                    clickable={false}
                  />
                </motion.div>
              )
            })}
          </div>

          {/* Animated Magnifying Glass (Kaca Pembesar) */}
          <motion.div
            animate={
              prefersReduced
                ? { x: loupeX, y: 0, rotate: 0 }
                : { x: loupeX, y: [-1, -4, -1], rotate: [-5, 4, -5] }
            }
            transition={{
              x: { type: 'spring', stiffness: 250, damping: 24 },
              y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="pointer-events-none absolute top-0 left-0 z-20 -ml-1.5 -mt-0.5"
          >
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Lens subtle blue/mint tint */}
              <circle
                cx="26"
                cy="26"
                r="20"
                fill={isDark ? 'rgba(28, 227, 200, 0.10)' : 'rgba(59, 91, 255, 0.08)'}
              />
              {/* Lens glare arc */}
              <path
                d="M15 17C18 12.5 23 10.5 28 11.5"
                stroke="#FFFFFF"
                strokeOpacity={isDark ? 0.55 : 0.85}
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Lens outer frame */}
              <circle
                cx="26"
                cy="26"
                r="20.5"
                stroke={isDark ? '#1CE3C8' : '#3B5BFF'}
                strokeWidth="3.5"
              />
              {/* Magnifying handle */}
              <path
                d="M41.5 41.5L55 55"
                stroke={isDark ? '#1CE3C8' : '#1A2347'}
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M41.5 41.5L55 55"
                stroke={isDark ? '#7DD3FC' : '#3B5BFF'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        </div>

        {/* Live Geo-Expression Detection Indicator */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D6E5F2] bg-white px-3 py-1 text-[11px] font-bold text-[#1A2347] shadow-xs dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
          <span
            className="h-2 w-2 rounded-full transition-colors duration-200"
            style={{ backgroundColor: activeCandidate.color }}
          />
          <span>
            Mencocokkan ekspresi:{' '}
            <span style={{ color: isDark ? activeCandidate.color : '#3B5BFF' }}>
              {activeCandidate.name}
            </span>{' '}
            ({activeCandidate.hint})
          </span>
        </div>

        <div className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
          {label}
        </div>

        <div className="text-[11px] font-medium text-[#4B587C] dark:text-[#B8C5E6]">
          Kamus Terverifikasi → Paralinguistik → Inferensi Lokal BahasaAsik
        </div>
      </div>
    </motion.div>
  )
}

export function ThemeToggleButton({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
      title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Deep Navy Dark Mode'}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6E5F2] bg-white text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8] ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4 text-[#1CE3C8]" /> : <Moon className="h-4 w-4 text-[#3B5BFF]" />}
    </motion.button>
  )
}
