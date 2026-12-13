import { Link } from 'react-router-dom'
import { AppleEmojiText } from './AppleEmoji.jsx'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Cpu,
  Database,
  FileSpreadsheet,
  Lock,
  Zap,
} from 'lucide-react'
import { SpotlightCard } from './motion/SaasPrimitives.jsx'
import { useBahasaAsikInfo } from './BahasaAsikModal.jsx'

const CHI_BARS = [
  { label: 'K1', h: 0.68, color: '#1CE3C8' },
  { label: 'K2', h: 0.42, color: '#7DD3FC' },
  { label: 'K3', h: 0.86, color: '#3B5BFF' },
  { label: 'K4', h: 0.52, color: '#F3A8F2' },
  { label: 'K10', h: 0.78, color: '#6F6EFF' },
  { label: 'K11', h: 0.36, color: '#1A2347' },
]

export default function BentoShowcase() {
  const prefersReduced = useReducedMotion()
  const { openInfo } = useBahasaAsikInfo()

  return (
    <section id="pilar" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.38 }}
          className="max-w-2xl"
        >
          <h2 className="type-heading text-[#1A2347] dark:text-[#F7FCFF]">
            Akurasi Riset &amp; Simulasi
          </h2>
          <p className="prose-measure mt-3 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
            Dirancang untuk presisi ilmiah dan pengalaman kelas produksi — memadukan korpus Telkom
            University, model lokal BahasaAsik, simulasi lintas budaya, dan statistik siap publikasi.
          </p>
        </motion.div>

        {/* ASYMMETRIC BENTO GRID */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* CARD 1 (col-span-2): Kamus Riset & IndoBERTweet */}
          <SpotlightCard className="p-6 sm:p-7 lg:col-span-2">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]">
                  Kamus Riset &amp; BahasaAsik
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                  Komentar dicocokkan lebih dulu ke 3.441+ pola korpus riset secara instan. Kosakata
                  slang baru otomatis dianalisis model lokal BahasaAsik lalu disimpan sebagai
                  memori riset baru.
                </p>
              </div>

              {/* Pipeline Visualization */}
              <div className="space-y-3 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-4 dark:border-white/12 dark:bg-[#141B38]">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                    <Database className="h-3.5 w-3.5 text-[#3B5BFF] dark:text-[#7DD3FC]" />
                    Korpus (3.441+ pola)
                  </span>

                  <ArrowRight className="h-4 w-4 text-[#4B587C]" aria-hidden="true" />

                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1CE3C8]/25 px-2.5 py-1.5 font-bold text-[#0B7A6C] dark:bg-[#1CE3C8]/20 dark:text-[#1CE3C8]">
                    <Zap className="h-3.5 w-3.5" />
                    Cocok Instan (~12 ms)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 font-medium text-[#1A2347] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                    Slang Baru (&ldquo;delulu&rdquo;)
                  </span>

                  <ArrowRight className="h-4 w-4 text-[#4B587C]" aria-hidden="true" />

                  <button
                    type="button"
                    onClick={openInfo}
                    title="Pelajari asal data & cara kerja model BahasaAsik"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#3B5BFF] px-2.5 py-1.5 font-bold text-white transition hover:bg-[#2F4CE6] dark:bg-[#6F6EFF] dark:hover:bg-[#5E5DF0]"
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    BahasaAsik
                  </button>

                  <ArrowRight className="h-4 w-4 text-[#4B587C]" aria-hidden="true" />

                  <span className="rounded-lg bg-[#F3A8F2]/35 px-2.5 py-1.5 font-bold text-[#1A2347] dark:bg-[#F3A8F2]/20 dark:text-[#F3A8F2]">
                    Tersimpan di Memori
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 2 (col-span-1): Uji Chi-Square Otomatis */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]">
                  Uji Chi-Square Otomatis
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                  Hitung Observed N, Expected N, Residual, χ², dan p-value secara real-time via{' '}
                  <code className="font-semibold text-[#3B5BFF] dark:text-[#1CE3C8]">scipy.stats</code>.
                </p>
              </div>

              <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-4 dark:border-white/12 dark:bg-[#141B38]">
                <div className="flex h-24 items-end justify-between gap-2">
                  {CHI_BARS.map((bar, idx) => (
                    <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                      <motion.div
                        className="h-20 w-full origin-bottom rounded-t-md"
                        style={{ backgroundColor: bar.color }}
                        initial={{ scaleY: bar.h }}
                        animate={
                          prefersReduced
                            ? { scaleY: bar.h }
                            : { scaleY: [bar.h * 0.8, bar.h, bar.h * 0.88] }
                        }
                        transition={
                          prefersReduced
                            ? undefined
                            : {
                                duration: 3.4 + idx * 0.35,
                                repeat: Infinity,
                                repeatType: 'mirror',
                                ease: 'easeInOut',
                              }
                        }
                      />
                      <span className="allo-tnum text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="allo-tnum mt-3 flex items-center justify-between border-t border-[#D6E5F2] pt-2 text-xs font-semibold text-[#4B587C] dark:border-white/10 dark:text-[#B8C5E6]">
                  <span>χ² = 28.41 • df = 10</span>
                  <span className="font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">p &lt; 0.05</span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 3 (col-span-2): Eksperimen Persepsi Emoji & Capslock */}
          <SpotlightCard className="p-6 sm:p-7 lg:col-span-2">
            <div className="grid h-full items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-6">
                <h3 className="text-2xl font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]">
                  Eksperimen Persepsi Emoji &amp; Capslock
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                  5 ronde cepat untuk mengukur apakah simbol emoji dan huruf kapital dimaknai Sopan
                  atau Tidak Sopan oleh generasi digital, lengkap dengan Quick Count Admin.
                </p>

                <Link
                  to="/quest"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#3B5BFF] transition hover:text-[#2F4CE6] dark:text-[#1CE3C8] dark:hover:text-[#7DD3FC]"
                >
                  Coba Arena Quest Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-6">
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-4 dark:border-white/12 dark:bg-[#141B38]">
                  <div className="text-xs font-bold text-[#3B5BFF] dark:text-[#7DD3FC]">
                    Quest Emoji
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                    &ldquo;
                    <AppleEmojiText text="Oke terserah kamu aja deh 🙃" />
                    &rdquo;
                  </p>
                  <div className="allo-tnum mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded bg-[#1CE3C8]/25 px-2 py-0.5 text-[#0B7A6C] dark:bg-[#1CE3C8]/18 dark:text-[#1CE3C8]">
                      Sopan 18%
                    </span>
                    <span className="rounded bg-rose-100 px-2 py-0.5 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200">
                      Tdk Sopan 82%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-4 dark:border-white/12 dark:bg-[#141B38]">
                  <div className="text-xs font-bold text-[#A21CAF] dark:text-[#F3A8F2]">
                    Quest Capslock
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                    &ldquo;KEREN BANGET PRESENTASINYA!&rdquo;
                  </p>
                  <div className="allo-tnum mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded bg-[#1CE3C8]/25 px-2 py-0.5 text-[#0B7A6C] dark:bg-[#1CE3C8]/18 dark:text-[#1CE3C8]">
                      Sopan 74%
                    </span>
                    <span className="rounded bg-rose-100 px-2 py-0.5 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200">
                      Tdk Sopan 26%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 4 (col-span-1): Siap Audit & Ekspor SPSS */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]">
                  Siap Audit &amp; Ekspor SPSS
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                  Dilengkapi kontrol akses RBAC JWT HttpOnly, pembatasan laju, proteksi injeksi CSV,
                  dan ekspor kode numerik 1–11.
                </p>
              </div>

              <div className="space-y-2 text-xs font-semibold">
                <div className="flex items-center justify-between rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-2 text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-[#3B5BFF] dark:text-[#7DD3FC]" />
                    Log Audit &amp; RBAC
                  </span>
                  <span className="font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">Aktif</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-2 text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                  <span className="inline-flex items-center gap-1.5">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#3B5BFF] dark:text-[#F3A8F2]" />
                    Ekspor .XLSX / .CSV
                  </span>
                  <span className="allo-tnum font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">Kode 1–11</span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
