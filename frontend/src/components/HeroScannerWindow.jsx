import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { CheckCircle2, Cpu, Database, Layers, Sparkles } from 'lucide-react'

const SCANNER_SAMPLES = [
  {
    id: 'x-sarkas',
    handle: '@warganet_bdg',
    platform: 'X • 2m ago',
    code: 3,
    mainCategory: 'Ketidaksopanan',
    categoryName: 'Sarkastik',
    color: '#FFB800',
    source: 'ai_learned',
    confidence: 96,
    segments: [
      { text: 'Wah ', hl: false },
      { text: 'keren banget', hl: true },
      { text: ' pelayanannya, ', hl: false },
      { text: 'nunggu 2 jam doang', hl: true },
      { text: ' tapi petugasnya asik scroll HP.', hl: false },
    ],
    reasoning:
      'Membalikkan pujian literal ("keren banget") dengan realitas layanan lambat, terklasifikasi Kode 3 (Sarkastik) & tersimpan ke memori AI.',
  },
  {
    id: 'x-positif',
    handle: '@mhs_ilkom24',
    platform: 'X • 5m ago',
    code: 1,
    mainCategory: 'Kesopanan',
    categoryName: 'Kesopanan positif',
    color: '#00FFA3',
    source: 'dataset',
    confidence: 95,
    segments: [
      { text: 'Terima kasih banyak', hl: true },
      { text: ' atas arahannya kak, materinya jelas dan ', hl: false },
      { text: 'sangat membantu', hl: true },
      { text: ' riset tim kami!', hl: false },
    ],
    reasoning:
      'Terdeteksi instan dari knowledge_base korpus Telkom University (3.441 pola) pada kategori Kode 1 (Kesopanan positif).',
  },
  {
    id: 'x-keluhan',
    handle: '@pejuang_frs',
    platform: 'X • 9m ago',
    code: 10,
    mainCategory: 'Ketidaksopanan',
    categoryName: 'Keluhan/emosional',
    color: '#A855F7',
    source: 'dataset',
    confidence: 94,
    segments: [
      { text: 'Capek banget', hl: true },
      { text: ' nunggu sistem error dari pagi gak kelar-kelar ', hl: false },
      { text: 'anjir', hl: true },
      { text: ', deadline udah mepet!', hl: false },
    ],
    reasoning:
      'Luapan frustrasi dan diksi emosional intens ("Capek banget", "anjir") cocok langsung dengan pola Kode 10 (Keluhan/emosional).',
  },
]

export default function HeroScannerWindow() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const containerRef = useRef(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  })

  const rotateX = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [10, 0])
  const scale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : [0.96, 1])

  useEffect(() => {
    if (paused) return undefined
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SCANNER_SAMPLES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [paused])

  const sample = SCANNER_SAMPLES[activeIndex]

  return (
    <div
      ref={containerRef}
      style={{ perspective: '1200px' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative py-4"
    >
      {/* Floating micro-chips around OS window */}
      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 5.2, ease: 'easeInOut', repeat: Infinity }}
        className="pointer-events-none absolute -top-1 right-4 z-20 hidden items-center gap-1.5 rounded-full border border-sky-300/80 bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold text-sky-700 shadow-lg backdrop-blur-md sm:inline-flex dark:border-[#00F0FF]/40 dark:bg-[#0B1120]/95 dark:text-[#00F0FF]"
      >
        <Layers className="h-3 w-3" />
        11 Kategori
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
        transition={{ duration: 7.4, delay: 0.6, ease: 'easeInOut', repeat: Infinity }}
        className="pointer-events-none absolute -bottom-1 left-4 z-20 hidden items-center gap-1.5 rounded-full border border-emerald-300/80 bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold text-emerald-700 shadow-lg backdrop-blur-md sm:inline-flex dark:border-[#00FFA3]/40 dark:bg-[#0B1120]/95 dark:text-[#00FFA3]"
      >
        <Database className="h-3 w-3" />
        3.441 Pola Dataset
      </motion.div>

      {/* Scroll-linked 3D Perspective Container */}
      <motion.div
        style={{
          rotateX,
          scale,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="glass-panel relative overflow-hidden rounded-2xl shadow-2xl"
      >
        {/* macOS / Raycast Window Top Chrome */}
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
            <span className="ml-2 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400">
              pragmalens://live-scanner.ts
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/10 dark:text-[#00FFA3]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 dark:bg-[#00FFA3]" />
              {paused ? 'PAUSED' : 'SCANNING'}
            </span>
          </div>
        </div>

        {/* Scanner Body */}
        <div className="p-5 sm:p-6">
          {/* Stimulus Tweet Box with Soft Vertical Laser Scan */}
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#030712]/80">
            {!prefersReduced && (
              <motion.div
                key={`scan-${sample.id}`}
                aria-hidden="true"
                initial={{ left: '-12%' }}
                animate={{ left: ['-12%', '112%'] }}
                transition={{ duration: 2.2, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#00F0FF]/20 to-transparent"
              />
            )}

            <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {sample.handle}
              </span>
              <span className="text-slate-500 dark:text-slate-400">{sample.platform}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={sample.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="min-h-[64px] text-base leading-relaxed font-medium text-slate-900 sm:text-[17px] dark:text-slate-100"
              >
                &ldquo;
                {sample.segments.map((seg, i) =>
                  !seg.hl ? (
                    <span key={i}>{seg.text}</span>
                  ) : (
                    <mark
                      key={i}
                      className="rounded px-1.5 py-0.5 font-semibold"
                      style={{
                        backgroundColor: `${sample.color}24`,
                        color: sample.color,
                        boxShadow: `inset 0 -1px 0 ${sample.color}80`,
                      }}
                    >
                      {seg.text}
                    </mark>
                  ),
                )}
                &rdquo;
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Animated Pop-up Classification Badges */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`badges-${sample.id}`}
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={{ duration: 0.28, delay: 0.08 }}
              className="mt-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold"
                    style={{
                      backgroundColor: `${sample.color}1C`,
                      color: sample.color,
                      border: `1px solid ${sample.color}55`,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: sample.color }}
                    />
                    [{sample.code}] {sample.categoryName}
                  </span>

                  <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                    {sample.mainCategory}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                      sample.source === 'dataset'
                        ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/45 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                        : 'border-violet-300 bg-violet-50 text-violet-700 dark:border-[#7C3AED]/55 dark:bg-[#7C3AED]/20 dark:text-violet-200'
                    }`}
                  >
                    {sample.source === 'dataset' ? (
                      <>
                        <Database className="h-3 w-3" />
                        Dataset
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3 text-violet-600 dark:text-[#00F0FF]" />
                        AI Learned
                      </>
                    )}
                  </span>
                </div>

                <span className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-[#00F0FF]">
                  {sample.confidence}%
                </span>
              </div>

              {/* Reasoning Box */}
              <div className="rounded-xl border border-slate-200 bg-slate-100 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/70">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-sky-700 uppercase dark:text-[#00F0FF]">
                  <Cpu className="h-3.5 w-3.5" />
                  Explainable AI Reasoning
                </div>
                <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {sample.reasoning}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Footer Sample Switcher Dots */}
          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-white/10">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#00FFA3]" />
              Auto-Cycle 4s • Hover untuk jeda
            </span>

            <div className="flex items-center gap-1.5">
              {SCANNER_SAMPLES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Lihat sampel ${item.categoryName}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeIndex
                      ? 'w-6 bg-sky-600 dark:bg-[#00F0FF]'
                      : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
