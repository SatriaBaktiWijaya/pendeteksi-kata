import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Cpu,
  Database,
  Send,
} from 'lucide-react'
import AsikLogo from './AsikLogo.tsx'
import { API_BASE_URL, getCategoryMeta } from '../data/samples.js'
import { AiScanningOverlay, AnimatedCounter } from './motion/MotionPrimitives.jsx'

const DEMO_PRESETS = [
  {
    label: 'Kesopanan Positif',
    color: '#00FFA3',
    text: 'Terima kasih banyak atas arahannya, sangat membantu tim kami!',
  },
  {
    label: 'Sarkastik',
    color: '#FFB800',
    text: 'Wah hebat banget ya, baru datang pas semua kerjaan udah beres.',
  },
  {
    label: 'Keluhan/Emosional',
    color: '#A855F7',
    text: 'Capek banget nunggu sistem error dari pagi gak kelar-kelar anjir.',
  },
  {
    label: 'Slang Baru (Uji AI)',
    color: '#00F0FF',
    text: 'Argumennya beneran brainrot dan delulu banget sih.',
  },
]

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedPreview({ text, phrases, color }) {
  const valid = (phrases || [])
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  if (!valid.length) return <span>{text}</span>

  const regex = new RegExp(`(${valid.map(escapeRegExp).join('|')})`, 'gi')
  return (
    <>
      {text.split(regex).map((part, idx) => {
        const match = valid.some((p) => p.toLowerCase() === part.toLowerCase())
        if (!match) return <span key={idx}>{part}</span>
        return (
          <mark
            key={idx}
            className="rounded px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `${color}24`,
              color,
              boxShadow: `inset 0 -1px 0 ${color}80`,
            }}
          >
            {part}
          </mark>
        )
      })}
    </>
  )
}

export default function LiveDemoWidget() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const runDemoAnalyze = async (targetText) => {
    const cleaned = (targetText ?? text).trim()
    if (cleaned.length < 2) {
      setError('Masukkan minimal 2 karakter untuk diuji.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/demo/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned }),
      })

      if (!response.ok) {
        let message = `Gagal menganalisis (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) {
            message = typeof payload.detail === 'string' ? payload.detail : JSON.stringify(payload.detail)
          }
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Server backend belum dapat dihubungi. Pastikan layanan API sedang aktif.')
      } else {
        setError(err.message || 'Gagal menjalankan analisis demo.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    runDemoAnalyze(text)
  }

  const meta = result ? getCategoryMeta(result.category_code) : null

  return (
    <section id="live-demo" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, #00F0FF, #7C3AED, #00FFA3)' }}
          />
          <div aria-hidden="true" className="card-slow-sheen" />

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-[#00F0FF] uppercase">
                <AsikLogo size="xs" showText={false} />
                SIMULASI LIVE TEXT ASIK! • TANPA LOGIN
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Uji Langsung Detektor Kesantunan (IndoBERTweet)
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Ketik 1 kalimat atau pilih preset di bawah untuk mengecek kategori kesantunan (1–11)
                menggunakan model lokal{' '}
                <span className="font-semibold text-violet-300">IndoBERTweet</span> &amp; detektor{' '}
                <span className="font-semibold text-[#00F0FF]">Paralinguistik</span> secara real-time.
              </p>
            </div>

            <span className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700 dark:border-[#00F0FF]/20 dark:bg-[#030712]/80 dark:text-slate-300">
              {text.length}/280 karakter
            </span>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="mt-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                maxLength={280}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ketik 1 kalimat komentar Bahasa Indonesia untuk diuji..."
                className="flex-1 rounded-xl border border-[#00F0FF]/25 bg-[#030712]/80 px-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF]/40 focus:outline-none"
              />

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                disabled={loading || text.trim().length < 2}
                className="btn-gradient-cyber inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Uji Kalimat
              </motion.button>
            </div>

            {/* 4 Quick Presets */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-slate-400">Quick Preset:</span>
              {DEMO_PRESETS.map((preset) => (
                <motion.button
                  key={preset.label}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  disabled={loading}
                  onClick={() => {
                    setText(preset.text)
                    runDemoAnalyze(preset.text)
                  }}
                  className="rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold transition"
                  style={{
                    borderColor: `${preset.color}45`,
                    backgroundColor: `${preset.color}14`,
                    color: preset.color,
                  }}
                >
                  {preset.label}
                </motion.button>
              ))}
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#FF2A6D]/40 bg-[#FF2A6D]/12 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2A6D]" />
              <span>{error}</span>
            </div>
          )}

          {/* Scanning Animation OR Animated Result Card */}
          <div className="mt-5">
            <AnimatePresence mode="wait">
              {loading && (
                <AiScanningOverlay
                  key="scanning"
                  label="Memindai kesantunan & pola paralinguistik..."
                />
              )}

              {!loading && result && meta && (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 16, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="relative overflow-hidden rounded-2xl border border-[#00F0FF]/25 bg-[#030712]/75 p-5"
                >
                  <div
                    className="absolute inset-y-0 left-0 w-1"
                    style={{ backgroundColor: meta.color }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pl-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs font-bold"
                        style={{
                          backgroundColor: `${meta.color}1C`,
                          color: meta.color,
                          border: `1px solid ${meta.color}55`,
                        }}
                      >
                        [{result.category_code}] {result.category_name}
                      </span>

                      <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {result.main_category}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                          result.detection_source === 'dataset'
                            ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/45 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                            : 'border-violet-300 bg-violet-50 text-violet-700 dark:border-[#7C3AED]/55 dark:bg-[#7C3AED]/20 dark:text-violet-200'
                        }`}
                      >
                        {result.detection_source === 'dataset' ? (
                          <>
                            <Database className="h-3.5 w-3.5" />
                            Kamus Terverifikasi
                          </>
                        ) : (
                          <>
                            <Cpu className="h-3.5 w-3.5 text-violet-600 dark:text-[#00F0FF]" />
                            IndoBERTweet ML
                          </>
                        )}
                      </span>
                    </div>

                    <div className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      Confidence:{' '}
                      <span className="font-bold text-sky-700 dark:text-[#00F0FF]">
                        <AnimatedCounter value={result.confidence_score} suffix="%" />
                      </span>
                    </div>
                  </div>

                  {/* Highlighted Original Text */}
                  <p className="mt-4 pl-2 text-base leading-relaxed font-medium text-slate-900 dark:text-white sm:text-lg">
                    &ldquo;
                    <HighlightedPreview
                      text={result.original_text}
                      phrases={
                        result.highlighted_phrases?.length
                          ? result.highlighted_phrases
                          : result.detected_keywords
                      }
                      color={meta.color}
                    />
                    &rdquo;
                  </p>

                  {/* 1-Sentence Reasoning */}
                  <div className="mt-4 ml-2 rounded-xl border border-slate-200 bg-slate-100 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/70">
                    <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-sky-700 uppercase dark:text-[#00F0FF]">
                      <Cpu className="h-3.5 w-3.5" />
                      Analisis Model &amp; Paralinguistik
                    </div>
                    <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                      {result.reasoning}
                    </p>
                  </div>

                  {/* Bottom CTA to Dashboard */}
                  <div className="mt-4 flex justify-end pl-2">
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#00F0FF] transition hover:text-cyan-300"
                    >
                      Buka Analisis Batch &amp; Uji Chi-Square di Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
