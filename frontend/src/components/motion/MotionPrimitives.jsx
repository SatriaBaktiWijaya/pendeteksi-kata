import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Moon, Sparkles, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'

export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedCounter({ value, suffix = '', duration = 650 }) {
  const target = Number(value) || 0
  const [display, setDisplay] = useState(target)

  useEffect(() => {
    let frameId
    const start = performance.now()
    const initial = 0

    const tick = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(initial + (target - initial) * eased))
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target, duration])

  return (
    <span>
      {display}
      {suffix}
    </span>
  )
}

export function AiScanningOverlay({ label = 'AI Pragmatics Engine sedang memindai tuturan...' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="relative overflow-hidden rounded-2xl border border-sky-300 bg-slate-100/90 p-5 dark:border-[#00F0FF]/35 dark:bg-[#030712]/85"
    >
      {/* Sweeping laser scanline */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-14 bg-gradient-to-b from-transparent via-[#00F0FF]/25 to-transparent"
        initial={{ top: '-30%' }}
        animate={{ top: ['-30%', '120%'] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
      />

      <div className="relative flex flex-col items-center justify-center gap-3 py-3 text-center">
        {/* Pulsing audio/neural wave bars */}
        <div className="flex h-8 items-end gap-1.5">
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <motion.span
              key={idx}
              className="w-1.5 rounded-full bg-gradient-to-t from-[#7C3AED] to-[#00F0FF]"
              animate={{ height: ['22%', '100%', '35%'] }}
              transition={{
                repeat: Infinity,
                duration: 0.9,
                delay: idx * 0.1,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#00F0FF]">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
          <span>{label}</span>
        </div>

        <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
          Dataset-First Lookup → Gemini 3.5 Flash Lite Inference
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
      whileTap={{ scale: 0.92 }}
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
      title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#00F0FF]/25 bg-[#030712]/70 text-slate-200 transition hover:border-[#00F0FF]/55 hover:text-[#00F0FF] ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4 text-[#FFB800]" /> : <Moon className="h-4 w-4 text-[#7C3AED]" />}
    </motion.button>
  )
}
