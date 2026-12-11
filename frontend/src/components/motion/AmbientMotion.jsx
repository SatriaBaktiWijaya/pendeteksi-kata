import { motion, useReducedMotion } from 'framer-motion'
import { TAXONOMY_11 } from '../../data/samples.js'

export function AmbientAuroraBackground() {
  const prefersReduced = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Orb 1: Soft Cyan top-left */}
      <motion.div
        className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full blur-3xl opacity-[0.18] dark:opacity-[0.15]"
        style={{
          background: 'radial-gradient(circle, #00F0FF 0%, transparent 70%)',
          willChange: 'transform',
        }}
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 48, -18, 0],
                y: [0, 32, 14, 0],
                scale: [1, 1.09, 0.96, 1],
              }
        }
        transition={{
          duration: 20,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'mirror',
        }}
      />

      {/* Orb 2: Soft Violet mid-right */}
      <motion.div
        className="absolute top-[22%] -right-28 h-[460px] w-[460px] rounded-full blur-3xl opacity-[0.16] dark:opacity-[0.16]"
        style={{
          background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)',
          willChange: 'transform',
        }}
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, -52, 20, 0],
                y: [0, -34, 24, 0],
                scale: [1, 1.12, 0.95, 1],
              }
        }
        transition={{
          duration: 24,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'mirror',
        }}
      />

      {/* Orb 3: Subtle Cyan-Emerald lower center */}
      <motion.div
        className="absolute top-[56%] left-[32%] h-[360px] w-[360px] rounded-full blur-3xl opacity-[0.15] dark:opacity-[0.12]"
        style={{
          background: 'radial-gradient(circle, #00FFA3 0%, #00F0FF 45%, transparent 72%)',
          willChange: 'transform',
        }}
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 36, -28, 0],
                y: [0, -26, 22, 0],
                scale: [0.96, 1.08, 1, 0.96],
              }
        }
        transition={{
          duration: 18,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'mirror',
        }}
      />
    </div>
  )
}

export function TaxonomyMarqueeStrip() {
  const doubled = [...TAXONOMY_11, ...TAXONOMY_11]

  return (
    <section
      aria-label="11 Kategori Resmi Taksonomi Telkom University"
      className="relative py-5"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="marquee-mask overflow-hidden py-1">
          <div className="marquee-track gap-3">
            {doubled.map((cat, idx) => (
              <div
                key={`${cat.code}-${idx}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-slate-300/80 bg-white/85 px-3.5 py-1.5 shadow-sm backdrop-blur-md transition hover:border-sky-400 dark:border-[#00F0FF]/20 dark:bg-[#0B1120]/80 dark:hover:border-[#00F0FF]/50"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: cat.color,
                    boxShadow: `0 0 8px ${cat.color}`,
                  }}
                />
                <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  {String(cat.code).padStart(2, '0')}
                </span>
                <span className="text-xs font-semibold whitespace-nowrap text-slate-800 dark:text-slate-100">
                  {cat.category_name}
                </span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {cat.main_category}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
