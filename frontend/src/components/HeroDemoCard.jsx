import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Cpu, Database, Layers, Sparkles } from 'lucide-react'

const TAXONOMY_PREVIEWS = [
  {
    id: 'code-3',
    tabLabel: '03 Sarkastik',
    code: 3,
    mainCategory: 'Ketidaksopanan',
    categoryName: 'Sarkastik',
    color: '#FFB800',
    source: 'ai_learned',
    confidence: 96,
    segments: [
      { text: 'Wah, ', highlight: false },
      { text: 'keren banget', highlight: true, type: 'cue' },
      { text: ' pelayanannya, ', highlight: false },
      { text: 'nunggu 2 jam doang', highlight: true, type: 'contrast' },
    ],
    keywords: ['keren banget', 'nunggu 2 jam doang'],
    reasoning:
      'Membalikkan pujian literal ("keren banget") dengan realitas layanan lambat ("nunggu 2 jam doang"), diklasifikasikan ke Kode 3 (Sarkastik) dan pola barunya disimpan ke memori riset.',
  },
  {
    id: 'code-1',
    tabLabel: '01 Positif',
    code: 1,
    mainCategory: 'Kesopanan',
    categoryName: 'Kesopanan positif',
    color: '#00FFA3',
    source: 'dataset',
    confidence: 95,
    segments: [
      { text: 'Terima kasih banyak', highlight: true, type: 'cue' },
      { text: ' atas penjelasannya, sangat membantu tim kami ', highlight: false },
      { text: 'semangat terus!', highlight: true, type: 'cue' },
    ],
    keywords: ['terima kasih banyak', 'semangat terus'],
    reasoning:
      'Terdeteksi langsung dari knowledge_base korpus Telkom University (Dataset-First) melalui ekspresi apresiasi dan dukungan positif (Kode 1).',
  },
  {
    id: 'code-2',
    tabLabel: '02 Negatif',
    code: 2,
    mainCategory: 'Kesopanan',
    categoryName: 'Kesopanan negatif',
    color: '#00F0FF',
    source: 'dataset',
    confidence: 95,
    segments: [
      { text: 'Mohon maaf sebelumnya', highlight: true, type: 'cue' },
      { text: ', ', highlight: false },
      { text: 'izin menyampaikan', highlight: true, type: 'cue' },
      { text: ' bahwa jadwal rapat perlu disesuaikan kembali.', highlight: false },
    ],
    keywords: ['mohon maaf sebelumnya', 'izin menyampaikan'],
    reasoning:
      'Menggunakan strategi mitigasi/hedging dan penghormatan ruang otonomi lawan tutur sehingga masuk kategori Kode 2 (Kesopanan negatif).',
  },
  {
    id: 'code-11',
    tabLabel: '11 Berulang',
    code: 11,
    mainCategory: 'Ketidaksopanan',
    categoryName: 'Bahasa berulang',
    color: '#FF2A6D',
    source: 'ai_learned',
    confidence: 93,
    segments: [
      { text: 'WOY WOY WOY', highlight: true, type: 'contrast' },
      { text: ' BACA DONG ', highlight: false },
      { text: 'PARAHHHH!!!', highlight: true, type: 'contrast' },
    ],
    keywords: ['woy woy woy', 'parahhhh'],
    reasoning:
      'Pengulangan leksikal ("WOY WOY WOY") disertai pemanjangan huruf dan tanda seru berlebihan merupakan penanda paralinguistik Kode 11 (Bahasa berulang).',
  },
]

export default function HeroDemoCard() {
  const [activeId, setActiveId] = useState('code-3')
  const prefersReduced = useReducedMotion()
  const sample = TAXONOMY_PREVIEWS.find((item) => item.id === activeId) ?? TAXONOMY_PREVIEWS[0]

  return (
    <div className="relative pt-4 pb-4">
      {/* Mini Floating Chips around Preview (staggered 5s, 6.8s, 8s) */}
      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 5.2, ease: 'easeInOut', repeat: Infinity }}
        className="pointer-events-none absolute -top-2 right-4 z-20 hidden items-center gap-1.5 rounded-full border border-sky-300/80 bg-white/90 px-3 py-1 font-mono text-[10px] font-semibold text-sky-700 shadow-lg backdrop-blur-md sm:inline-flex dark:border-[#00F0FF]/40 dark:bg-[#0B1120]/90 dark:text-[#00F0FF]"
      >
        <Layers className="h-3 w-3" />
        11 Kategori
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { y: [0, 7, 0] }}
        transition={{ duration: 6.8, delay: 0.6, ease: 'easeInOut', repeat: Infinity }}
        className="pointer-events-none absolute -bottom-2 left-4 z-20 hidden items-center gap-1.5 rounded-full border border-emerald-300/80 bg-white/90 px-3 py-1 font-mono text-[10px] font-semibold text-emerald-700 shadow-lg backdrop-blur-md sm:inline-flex dark:border-[#00FFA3]/40 dark:bg-[#0B1120]/90 dark:text-[#00FFA3]"
      >
        <Database className="h-3 w-3" />
        Dataset-First
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 8, delay: 1.1, ease: 'easeInOut', repeat: Infinity }}
        className="pointer-events-none absolute -bottom-2 right-6 z-20 hidden items-center gap-1.5 rounded-full border border-violet-300/80 bg-white/90 px-3 py-1 font-mono text-[10px] font-semibold text-violet-700 shadow-lg backdrop-blur-md sm:inline-flex dark:border-[#7C3AED]/50 dark:bg-[#0B1120]/90 dark:text-violet-200"
      >
        <Sparkles className="h-3 w-3" />
        AI Learned
      </motion.div>

      {/* Ambient glow behind card */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-3xl opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 22% 20%, rgba(0,240,255,0.22), transparent 55%), radial-gradient(circle at 82% 80%, rgba(124,58,237,0.26), transparent 55%)',
        }}
      />

      {/* Main Card with Gentle Levitation (6.5s) */}
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 6.5, ease: 'easeInOut', repeat: Infinity }}
        style={{ willChange: 'transform' }}
        className="glass-panel relative overflow-hidden rounded-2xl p-5 shadow-2xl sm:p-6"
      >
        {/* Top Engine Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#00F0FF]/15 pb-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00FFA3] shadow-[0_0_10px_#00FFA3]" />
            <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
              11-CATEGORY HYBRID DETECTOR
            </span>
          </div>

          <span className="rounded-md border border-[#00F0FF]/25 bg-[#030712]/80 px-2 py-0.5 font-mono text-[10px] text-[#00F0FF]">
            KODE 1–11 • SPSS READY
          </span>
        </div>

        {/* Category Switcher Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {TAXONOMY_PREVIEWS.map((item) => {
            const isActive = item.id === sample.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition ${
                  isActive
                    ? 'border-[#00F0FF]/50 bg-[#00F0FF]/15 text-[#00F0FF]'
                    : 'border-slate-800 bg-[#030712]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {item.tabLabel}
              </button>
            )
          })}
        </div>

        {/* Stimulus Text with Highlight */}
        <div className="mt-4 rounded-xl border border-slate-800/90 bg-[#030712]/80 p-4">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            <span>Input Tuturan Digital</span>
            <span className="text-[#00F0FF]">Kode #{sample.code}</span>
          </div>
          <p className="text-base leading-relaxed font-medium text-slate-100 sm:text-lg">
            &ldquo;
            {sample.segments.map((seg, idx) =>
              !seg.highlight ? (
                <span key={idx}>{seg.text}</span>
              ) : (
                <mark
                  key={idx}
                  className="rounded px-1.5 py-0.5 font-semibold"
                  style={{
                    backgroundColor: `${sample.color}22`,
                    color: sample.color,
                    boxShadow: `inset 0 -1px 0 ${sample.color}80`,
                  }}
                >
                  {seg.text}
                </mark>
              ),
            )}
            &rdquo;
          </p>
        </div>

        {/* Classification Output Badges */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold"
            style={{
              backgroundColor: `${sample.color}1A`,
              color: sample.color,
              border: `1px solid ${sample.color}55`,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: sample.color,
                boxShadow: `0 0 8px ${sample.color}`,
              }}
            />
            [{sample.code}] {sample.categoryName}
          </span>

          <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1.5 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            {sample.mainCategory}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold ${
              sample.source === 'dataset'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/10 dark:text-[#00FFA3]'
                : 'border-violet-300 bg-violet-50 text-violet-700 dark:border-[#7C3AED]/45 dark:bg-[#7C3AED]/15 dark:text-violet-200'
            }`}
          >
            {sample.source === 'dataset' ? (
              <>
                <Database className="h-3.5 w-3.5" />
                dataset
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-[#00F0FF]" />
                ai_learned
              </>
            )}
          </span>
        </div>

        {/* Confidence & Explainable Reasoning */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-700/50 dark:bg-slate-900/70">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-sky-700 uppercase dark:text-[#00F0FF]">
              <Cpu className="h-3.5 w-3.5" />
              Explainable AI Reasoning
            </span>
            <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
              {sample.confidence}%
            </span>
          </div>

          <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${sample.confidence}%`,
                backgroundImage: `linear-gradient(90deg, ${sample.color}, #00F0FF)`,
              }}
            />
          </div>

          <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
            {sample.reasoning}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#00FFA3]" />
            Taksonomi Resmi 11 Kategori
          </span>
          <span>Dataset-First + Auto-Learning</span>
        </div>
      </motion.div>
    </div>
  )
}
