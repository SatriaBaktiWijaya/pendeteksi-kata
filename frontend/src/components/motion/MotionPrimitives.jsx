import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Cpu, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'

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
  const barColors = ['#3B5BFF', '#6F6EFF', '#1CE3C8', '#7DD3FC', '#F3A8F2', '#3B5BFF', '#1CE3C8']

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-2xl border border-[#3B5BFF]/25 bg-[#EEF6FB] p-5 dark:border-[#1CE3C8]/30 dark:bg-[#232E59]"
    >
      <div className="relative flex flex-col items-center justify-center gap-3 py-3 text-center">
        <div className="flex h-8 items-end gap-1.5" aria-hidden="true">
          {[0.45, 0.85, 0.6, 1, 0.7, 0.9, 0.5].map((peak, idx) => (
            <motion.span
              key={idx}
              className="h-8 w-2 origin-bottom rounded-full"
              style={{ backgroundColor: barColors[idx % barColors.length] }}
              initial={{ scaleY: 0.3 }}
              animate={prefersReduced ? { scaleY: peak } : { scaleY: [0.25, peak, 0.35] }}
              transition={
                prefersReduced
                  ? undefined
                  : {
                      repeat: Infinity,
                      duration: 0.9,
                      delay: idx * 0.09,
                      ease: 'easeInOut',
                    }
              }
            />
          ))}
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
          <Cpu className={`h-4 w-4 ${prefersReduced ? '' : 'animate-pulse'}`} />
          <span>{label}</span>
        </div>

        <div className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
          Kamus Terverifikasi → Inferensi Lokal BahasaAsik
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
