import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BrainCircuit,
  Cpu,
  Database,
  FileSpreadsheet,
  Gamepad2,
  Lock,
  ShieldCheck,
  Sigma,
  Zap,
} from 'lucide-react'
import { SpotlightCard } from './motion/SaasPrimitives.jsx'

const CHI_BARS = [
  { label: 'K1', h: 68, color: '#00FFA3' },
  { label: 'K2', h: 42, color: '#00F0FF' },
  { label: 'K3', h: 86, color: '#FFB800' },
  { label: 'K4', h: 52, color: '#FF2A6D' },
  { label: 'K10', h: 78, color: '#A855F7' },
  { label: 'K11', h: 36, color: '#EC4899' },
]

export default function BentoShowcase() {
  const prefersReduced = useReducedMotion()

  return (
    <section id="pilar" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <span className="font-mono text-xs font-semibold tracking-widest text-sky-600 uppercase dark:text-[#00F0FF]">
            ARSITEKTUR BENTO • AI RESEARCH SUITE
          </span>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Dirancang untuk Akurasi Riset &amp; Pengalaman Kelas Produksi
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Menggabungkan efisiensi korpus lokal Telkom University, model lokal IndoBERTweet ML,
            simulasi gamifikasi lintas budaya, dan statistik siap publikasi.
          </p>
        </motion.div>

        {/* ASYMMETRIC BENTO GRID */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* CARD 1 (col-span-2): Hybrid Dataset-First & IndoBERTweet ML */}
          <SpotlightCard className="p-6 sm:p-7 lg:col-span-2">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-sky-50 px-3 py-1 font-mono text-[11px] font-semibold text-sky-700 dark:border-[#00F0FF]/35 dark:bg-[#00F0FF]/10 dark:text-[#00F0FF]">
                    <BrainCircuit className="h-3.5 w-3.5" />
                    HYBRID ENGINE ASIK!
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Dataset-First → IndoBERTweet ML
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                  Dataset-First Lookup &amp; IndoBERTweet Local ML
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Komentar dicocokkan lebih dulu ke 3.441+ pola korpus riset secara instan. Kosakata
                  slang baru otomatis dianalisis model lokal IndoBERTweet lalu disimpan sebagai
                  memori riset baru.
                </p>
              </div>

              {/* Mini Animated Pipeline Visualization */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-[#030712]/75">
                {/* Path A: Dataset Instant */}
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 font-semibold text-sky-700 dark:border-[#00F0FF]/40 dark:bg-[#00F0FF]/10 dark:text-[#00F0FF]">
                    <Database className="h-3.5 w-3.5" />
                    Dataset (3.441+ pola)
                  </span>

                  <motion.div
                    aria-hidden="true"
                    animate={prefersReduced ? undefined : { opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex items-center text-sky-500 dark:text-[#00F0FF]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </motion.div>

                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 dark:border-[#00FFA3]/40 dark:bg-[#00FFA3]/10 dark:text-[#00FFA3]">
                    <Zap className="h-3.5 w-3.5" />
                    Instant Match (~12ms)
                  </span>
                </div>

                {/* Path B: Slang Baru -> IndoBERTweet ML -> Memory */}
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    Slang Baru (&quot;delulu&quot;)
                  </span>

                  <ArrowRight className="h-4 w-4 text-violet-500" />

                  <motion.span
                    animate={prefersReduced ? undefined : { scale: [1, 1.04, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1.5 font-semibold text-violet-700 dark:border-[#7C3AED]/50 dark:bg-[#7C3AED]/20 dark:text-violet-200"
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    IndoBERTweet ML
                  </motion.span>

                  <ArrowRight className="h-4 w-4 text-emerald-500" />

                  <span className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/12 dark:text-[#00FFA3]">
                    Saved to Memory
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 2 (col-span-1): Uji Chi-Square Goodness of Fit */}
          <SpotlightCard
            spotlightColor="rgba(0, 255, 163, 0.14)"
            lightSpotlightColor="rgba(5, 150, 105, 0.10)"
            className="p-6 sm:p-7"
          >
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-700 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/12 dark:text-[#00FFA3]">
                    <Sigma className="h-3.5 w-3.5" />
                    SETARA SPSS
                  </span>
                  <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:border-[#00FFA3]/40 dark:bg-[#00FFA3]/12 dark:text-[#00FFA3]">
                    p &lt; 0.05 (Signifikan)
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  Uji Chi-Square Otomatis
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Hitung Observed N, Expected N, Residual, χ², dan p-value secara real-time via{' '}
                  <code className="font-mono text-sky-700 dark:text-[#00F0FF]">scipy.stats</code>.
                </p>
              </div>

              {/* Animated Sparkline Bars */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-[#030712]/75">
                <div className="flex h-24 items-end justify-between gap-2">
                  {CHI_BARS.map((bar, idx) => (
                    <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5">
                      <motion.div
                        className="w-full rounded-t-md"
                        style={{ backgroundColor: bar.color }}
                        animate={
                          prefersReduced
                            ? { height: `${bar.h}%` }
                            : { height: [`${bar.h * 0.72}%`, `${bar.h}%`, `${bar.h * 0.82}%`] }
                        }
                        transition={{
                          duration: 3.2 + idx * 0.35,
                          repeat: Infinity,
                          repeatType: 'mirror',
                          ease: 'easeInOut',
                        }}
                      />
                      <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 font-mono text-[10px] text-slate-600 dark:border-white/10 dark:text-slate-400">
                  <span>χ² = 28.41</span>
                  <span>df = 10</span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 3 (col-span-2): Paralinguistic Quest Interactive Preview */}
          <SpotlightCard
            spotlightColor="rgba(124, 58, 237, 0.16)"
            lightSpotlightColor="rgba(124, 58, 237, 0.10)"
            className="p-6 sm:p-7 lg:col-span-2"
          >
            <div className="grid h-full items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300 bg-violet-50 px-3 py-1 font-mono text-[11px] font-semibold text-violet-700 dark:border-[#7C3AED]/45 dark:bg-[#7C3AED]/15 dark:text-violet-200">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  PARALINGUISTIC QUEST
                </span>

                <h3 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                  Eksperimen Persepsi Emoji &amp; Capslock
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  5 ronde cepat untuk mengukur apakah simbol emoji dan huruf kapital dimaknai Sopan
                  atau Tidak Sopan oleh generasi digital, lengkap dengan Quick Count Admin.
                </p>

                <Link
                  to="/quest"
                  className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-sky-700 transition hover:text-sky-500 dark:text-[#00F0FF] dark:hover:text-cyan-300"
                >
                  Coba Arena Quest Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* 2 Tilted Interactive Mini Stimulus Cards */}
              <div className="relative flex min-h-[168px] items-center justify-center md:col-span-6">
                <motion.div
                  whileHover={{ rotate: -2, y: -8, scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="w-[54%] -rotate-6 rounded-2xl border border-sky-300/80 bg-white/95 p-3.5 shadow-lg dark:border-[#00F0FF]/35 dark:bg-[#0B1120]/95"
                >
                  <div className="font-mono text-[10px] font-bold text-sky-700 dark:text-[#00F0FF]">
                    QUEST EMOJI
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-800 dark:text-slate-100">
                    &ldquo;Oke terserah kamu aja deh 🙃&rdquo;
                  </p>
                  <div className="mt-2.5 flex gap-1.5 font-mono text-[9px]">
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700 dark:bg-[#00FFA3]/15 dark:text-[#00FFA3]">
                      Sopan 18%
                    </span>
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-700 dark:bg-[#FF2A6D]/15 dark:text-[#FF2A6D]">
                      Tdk Sopan 82%
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ rotate: 2, y: -8, scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="-ml-4 w-[54%] rotate-6 rounded-2xl border border-violet-300/80 bg-white/95 p-3.5 shadow-xl dark:border-[#7C3AED]/45 dark:bg-[#0B1120]/95"
                >
                  <div className="font-mono text-[10px] font-bold text-violet-700 dark:text-violet-300">
                    QUEST CAPSLOCK
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-800 dark:text-slate-100">
                    &ldquo;KEREN BANGET PRESENTASINYA!&rdquo;
                  </p>
                  <div className="mt-2.5 flex gap-1.5 font-mono text-[9px]">
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700 dark:bg-[#00FFA3]/15 dark:text-[#00FFA3]">
                      Sopan 74%
                    </span>
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-700 dark:bg-[#FF2A6D]/15 dark:text-[#FF2A6D]">
                      Tdk Sopan 26%
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 4 (col-span-1): OWASP Security & SPSS Export */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-[#00FFA3]" />
                  OWASP READY
                </span>

                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  Siap Audit &amp; Export SPSS
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Dilengkapi RBAC JWT HttpOnly, Rate Limiting, Anti-CSV Formula Injection, dan
                  ekspor kode numerik 1–11.
                </p>
              </div>

              <div className="space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700 dark:border-white/10 dark:bg-[#030712]/70 dark:text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-sky-600 dark:text-[#00F0FF]" />
                    Audit Logs &amp; RBAC
                  </span>
                  <span className="text-emerald-600 dark:text-[#00FFA3]">ON</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700 dark:border-white/10 dark:bg-[#030712]/70 dark:text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                    Export .XLSX / .CSV
                  </span>
                  <span className="text-sky-700 dark:text-[#00F0FF]">1–11</span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
