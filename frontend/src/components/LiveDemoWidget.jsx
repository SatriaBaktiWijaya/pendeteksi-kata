import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Flag,
  Loader2,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import {
  API_BASE_URL,
  TAXONOMY_11,
  getCategoryMeta,
  getThemeCategoryColor,
} from '../data/samples.js'
import { AiScanningOverlay, AnimatedCounter } from './motion/MotionPrimitives.jsx'
import { BahasaAsikTrigger, useBahasaAsikInfo } from './BahasaAsikModal.jsx'
import { AppleEmojiText } from './AppleEmoji.jsx'
import GeoSquadAvatar, {
  GEO_SQUAD_MAP,
  MOOD_LABELS,
  getGeoReactionForCode,
  getCharacterForMood,
  inferLiveTypingMood,
} from './GeoSquadAvatar.jsx'

const DEMO_PRESETS = [
  {
    label: 'Kesopanan Positif',
    text: 'Terima kasih banyak atas arahannya, sangat membantu tim kami!',
  },
  {
    label: 'Sarkastik',
    text: 'Wah hebat banget ya, baru datang pas semua kerjaan udah beres.',
  },
  {
    label: 'Keluhan/Emosional',
    text: 'Capek banget nunggu sistem error dari pagi gak kelar-kelar anjir.',
  },
  {
    label: 'Slang Baru (Uji ML)',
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

  if (!valid.length) return <AppleEmojiText text={text} />

  const regex = new RegExp(`(${valid.map(escapeRegExp).join('|')})`, 'gi')
  return (
    <>
      {text.split(regex).map((part, idx) => {
        const match = valid.some((p) => p.toLowerCase() === part.toLowerCase())
        if (!match) {
          return (
            <span key={idx}>
              <AppleEmojiText text={part} />
            </span>
          )
        }
        return (
          <mark
            key={idx}
            className="rounded px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `${color}20`,
              color,
              boxShadow: `inset 0 -1px 0 ${color}75`,
            }}
          >
            <AppleEmojiText text={part} />
          </mark>
        )
      })}
    </>
  )
}

export default function LiveDemoWidget() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const { openInfo } = useBahasaAsikInfo()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  // User Correction / Active-Learning Feedback state
  const [correctionOpen, setCorrectionOpen] = useState(false)
  const [correctedCode, setCorrectedCode] = useState(3)
  const [correctionNote, setCorrectionNote] = useState('')
  const [submittingCorrection, setSubmittingCorrection] = useState(false)
  const [correctionSent, setCorrectionSent] = useState(false)
  const [correctionError, setCorrectionError] = useState(null)

  const runDemoAnalyze = async (targetText) => {
    const cleaned = (targetText ?? text).trim()
    if (cleaned.length < 2) {
      setError('Masukkan minimal 2 karakter untuk diuji.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    setCorrectionOpen(false)
    setCorrectionSent(false)
    setCorrectionError(null)
    setCorrectionNote('')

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
      // Default suggestion to Sarkastik [3] if model predicted Kesopanan, else next category
      setCorrectedCode(data.category_code === 3 ? 1 : 3)
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Tidak dapat terhubung ke server analisis. Pastikan backend aktif lalu coba lagi.')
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

  const handleSubmitCorrection = async (event) => {
    event.preventDefault()
    if (!result || submittingCorrection || correctionSent) return

    setSubmittingCorrection(true)
    setCorrectionError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_text: result.original_text,
          model_category_code: result.category_code,
          model_confidence: result.confidence_score,
          model_engine:
            result.detection_source === 'auto_label'
              ? 'AutoLabel'
              : result.detection_source === 'dataset'
                ? 'KnowledgeBase'
                : 'BahasaAsik',
          user_category_code: Number(correctedCode),
          user_note: correctionNote.trim() || null,
          source_page: 'live_demo',
        }),
      })
      if (!response.ok) {
        let message = `Gagal mengirim koreksi (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }
      setCorrectionSent(true)
      setCorrectionOpen(false)
    } catch (err) {
      setCorrectionError(err.message || 'Gagal menyimpan koreksi ke server.')
    } finally {
      setSubmittingCorrection(false)
    }
  }

  const meta = result ? getCategoryMeta(result.category_code) : null
  const activeColor = meta ? getThemeCategoryColor(meta, isDark) : null
  const resultReaction = result ? getGeoReactionForCode(result.category_code) : null
  const resultMember = resultReaction ? GEO_SQUAD_MAP[resultReaction.characterId] : null
  const typingMood = inferLiveTypingMood(text)
  const liveHeaderMood = loading
    ? 'thinking'
    : resultReaction
      ? resultReaction.mood
      : typingMood
  const liveHeaderChar = resultReaction
    ? resultReaction.characterId
    : getCharacterForMood(typingMood)

  return (
    <section id="live-demo" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <GeoSquadAvatar
                character={liveHeaderChar}
                mood={liveHeaderMood}
                size="md"
                isDark={isDark}
              />
              <div>
                <h2 className="type-heading text-[#1A2347] dark:text-[#F7FCFF]">
                  Uji Kalimat Secara Langsung
                </h2>
                <p className="prose-measure mt-1.5 text-base text-[#4B587C] dark:text-[#B8C5E6]">
                  Ketik satu kalimat atau pilih preset untuk melihat reaksi{' '}
                  <span className="font-bold text-[#1A2347] dark:text-[#F7FCFF]">Geo-Squad</span>{' '}
                  dan 11 kategori kesantunan{' '}
                  <BahasaAsikTrigger className="text-[#1A2347] dark:text-[#F7FCFF]">
                    BahasaAsik
                  </BahasaAsikTrigger>
                  .
                </p>
              </div>
            </div>

            <div className="allo-tnum flex items-center gap-2 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              <span>Tanpa Login</span>
              <span aria-hidden="true">•</span>
              <span className="rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-1 text-[#1A2347] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF]">
                {text.length}/280 karakter
              </span>
            </div>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="live-demo-input" className="sr-only">
                  Masukkan satu kalimat Bahasa Indonesia untuk dianalisis
                </label>
                <input
                  id="live-demo-input"
                  type="text"
                  maxLength={280}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value)
                    if (result) setResult(null)
                  }}
                  placeholder="Ketik satu kalimat komentar Bahasa Indonesia untuk diuji..."
                  className="w-full rounded-xl border border-[#D6E5F2] bg-[#F7FCFF] py-3.5 pr-10 pl-4 text-base text-[#1A2347] placeholder:text-[#4B587C]/70 focus:border-[#3B5BFF] focus:ring-2 focus:ring-[#3B5BFF]/20 focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8] dark:focus:ring-[#1CE3C8]/20"
                />
                {text.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setText('')
                      setError(null)
                    }}
                    aria-label="Hapus teks"
                    className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#4B587C] transition hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#232E59] dark:hover:text-[#F7FCFF]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading || text.trim().length < 2}
                className="btn-gradient-cyber inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Uji Kalimat
              </motion.button>
            </div>

            {/* 4 Quick Presets */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">Contoh cepat:</span>
              {DEMO_PRESETS.map((preset) => (
                <motion.button
                  key={preset.label}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={loading}
                  onClick={() => {
                    setText(preset.text)
                    runDemoAnalyze(preset.text)
                  }}
                  className="rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1.5 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
                >
                  {preset.label}
                </motion.button>
              ))}
            </div>
          </form>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Tutup pesan kesalahan"
                className="shrink-0 rounded-md p-0.5 text-rose-700 hover:bg-rose-200/70 dark:text-rose-200 dark:hover:bg-rose-500/25"
              >
                <X className="h-3.5 w-3.5" />
              </button>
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

              {!loading && result && meta && activeColor && (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-[#D6E5F2] bg-[#EEF6FB] p-5 dark:border-white/15 dark:bg-[#141B38]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: `${activeColor}1F`,
                          color: activeColor,
                          border: `1px solid ${activeColor}50`,
                        }}
                      >
                        [{result.category_code}] {result.category_name}
                      </span>

                      <span className="rounded-full border border-[#D6E5F2] bg-white px-3 py-1 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF]">
                        {result.main_category}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                          result.detection_source === 'auto_label'
                            ? 'border-[#6F6EFF]/40 bg-[#6F6EFF]/12 text-[#3B5BFF] dark:border-[#F3A8F2]/40 dark:bg-[#F3A8F2]/15 dark:text-[#F3A8F2]'
                            : result.detection_source === 'dataset'
                              ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/15 text-[#0B7A6C] dark:text-[#1CE3C8]'
                              : 'border-[#3B5BFF]/30 bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#7DD3FC]/35 dark:bg-[#7DD3FC]/12 dark:text-[#7DD3FC]'
                        }`}
                      >
                        {result.detection_source === 'auto_label' ? (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            Auto-Label Terkurasi
                          </>
                        ) : result.detection_source === 'dataset' ? (
                          <>
                            <Database className="h-3.5 w-3.5" />
                            Kamus Terverifikasi
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={openInfo}
                            title="Pelajari cara kerja model BahasaAsik"
                            className="inline-flex cursor-pointer items-center gap-1.5 underline decoration-dotted underline-offset-2 transition hover:opacity-80"
                          >
                            <Cpu className="h-3.5 w-3.5" />
                            BahasaAsik
                          </button>
                        )}
                      </span>
                    </div>

                    <div className="allo-tnum rounded-lg border border-[#D6E5F2] bg-white px-3 py-1 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF]">
                      Keyakinan:{' '}
                      <span className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                        <AnimatedCounter value={result.confidence_score} suffix="%" />
                      </span>
                    </div>
                  </div>

                  {/* Geo-Squad Reaction + Highlighted Original Text + Signal Chips */}
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3 sm:flex-col sm:gap-1.5 sm:text-center">
                      <GeoSquadAvatar
                        categoryCode={result.category_code}
                        size="lg"
                        isDark={isDark}
                      />
                      {resultMember && resultReaction && (
                        <div>
                          <div className="text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            {resultMember.name}
                          </div>
                          <div className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                            {MOOD_LABELS[resultReaction.mood]?.short}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-base leading-relaxed font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                        &ldquo;
                        <HighlightedPreview
                          text={result.original_text}
                          phrases={
                            result.highlighted_phrases?.length
                              ? result.highlighted_phrases
                              : result.detected_keywords
                          }
                          color={activeColor}
                        />
                        &rdquo;
                      </p>

                      {result.paralinguistic_signals?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {result.paralinguistic_signals.map((signal) => (
                            <span
                              key={signal}
                              className="inline-flex items-center rounded-full border border-[#D6E5F2] bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#4B587C] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#CBD5E1]"
                            >
                              <AppleEmojiText text={signal} />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Slim Top-3 Probability Distribution (ML Only) */}
                  {result.top_predictions?.length > 1 && (
                    <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-white px-4 py-3 dark:border-white/15 dark:bg-[#1C254A]">
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold tracking-wide text-[#4B587C] uppercase dark:text-[#94A3B8]">
                          Kemungkinan Kategori
                        </span>
                        <button
                          type="button"
                          onClick={openInfo}
                          title="Pelajari cara kerja model BahasaAsik"
                          className="cursor-pointer text-[11px] font-medium text-[#4B587C]/80 underline decoration-dotted underline-offset-2 transition hover:text-[#3B5BFF] dark:text-[#94A3B8]/80 dark:hover:text-[#1CE3C8]"
                        >
                          Top {result.top_predictions.length} BahasaAsik
                        </button>
                      </div>

                      <div className="space-y-2">
                        {result.top_predictions.map((pred, idx) => {
                          const predMeta = getCategoryMeta(pred.category_code)
                          const predColor = getThemeCategoryColor(predMeta, isDark)
                          const isTop = idx === 0
                          const barWidth = Math.max(2, Math.min(100, Number(pred.probability) || 0))

                          return (
                            <button
                              key={pred.category_code}
                              type="button"
                              onClick={() => {
                                if (!isTop && !correctionSent) {
                                  setCorrectedCode(pred.category_code)
                                  setCorrectionOpen(true)
                                }
                              }}
                              title={
                                isTop
                                  ? `Prediksi utama: ${pred.category_name}`
                                  : `Klik jika menurutmu lebih tepat sebagai ${pred.category_name}`
                              }
                              className={`group flex w-full items-center gap-3 rounded-lg px-1.5 py-1 text-left transition ${
                                isTop
                                  ? 'cursor-default'
                                  : 'cursor-pointer hover:bg-[#EEF6FB] dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="flex w-36 shrink-0 items-center gap-2 sm:w-44">
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: predColor, opacity: isTop ? 1 : 0.7 }}
                                />
                                <span
                                  className={`truncate text-xs ${
                                    isTop
                                      ? 'font-bold text-[#1A2347] dark:text-[#F7FCFF]'
                                      : 'font-medium text-[#4B587C] group-hover:text-[#1A2347] dark:text-[#B8C5E6] dark:group-hover:text-[#F7FCFF]'
                                  }`}
                                >
                                  {pred.category_name}
                                </span>
                              </div>

                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2EEF7] dark:bg-white/10">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${barWidth}%` }}
                                  transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                                  className="h-full rounded-full"
                                  style={{
                                    backgroundColor: predColor,
                                    opacity: isTop ? 1 : 0.65,
                                  }}
                                />
                              </div>

                              <span
                                className={`allo-tnum w-11 shrink-0 text-right text-xs ${
                                  isTop
                                    ? 'font-bold text-[#1A2347] dark:text-[#F7FCFF]'
                                    : 'font-semibold text-[#4B587C] dark:text-[#94A3B8]'
                                }`}
                              >
                                {Number(pred.probability).toFixed(1)}%
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Concise Summary Line (de-duplicated when probability bars are shown) */}
                  {(() => {
                    const cleanReasoning =
                      result.top_predictions?.length > 1
                        ? String(result.reasoning || '')
                            .replace(/\s*Alternatif terdekat:[^.]*\./i, '')
                            .trim()
                        : result.reasoning
                    if (!cleanReasoning) return null
                    return (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D6E5F2]/80 bg-white/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#4B587C] dark:border-white/10 dark:bg-[#1C254A]/70 dark:text-[#B8C5E6]">
                        <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                        <p>
                          <AppleEmojiText text={cleanReasoning} />
                        </p>
                      </div>
                    )
                  })()}

                  {/* User Correction / Active Learning Feedback Panel */}
                  <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-white p-4 dark:border-white/15 dark:bg-[#1C254A]">
                    {correctionSent ? (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B7A6C] dark:text-[#1CE3C8]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          Terima kasih! Koreksimu ({getCategoryMeta(correctedCode).category_name})
                          sudah masuk database Supabase untuk direview &amp; dijadikan auto-label
                          oleh peneliti.
                        </span>
                      </div>
                    ) : !correctionOpen ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                          Prediksi model kurang tepat (misalnya harusnya <strong>Sarkastik</strong>)?
                          Bantu latih sistem dengan mengirim koreksi.
                        </div>
                        <button
                          type="button"
                          onClick={() => setCorrectionOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B5BFF]/35 bg-[#3B5BFF]/10 px-3 py-1.5 text-xs font-bold text-[#3B5BFF] transition hover:bg-[#3B5BFF]/18 dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/20"
                        >
                          <Flag className="h-3.5 w-3.5" />
                          Koreksi Label
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitCorrection} className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            Kirim Koreksi Label ke Peneliti
                          </span>
                          <button
                            type="button"
                            onClick={() => setCorrectionOpen(false)}
                            className="text-xs font-semibold text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]"
                          >
                            Batal
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <div className="flex items-center gap-2.5 sm:col-span-6">
                            <GeoSquadAvatar
                              categoryCode={Number(correctedCode)}
                              size="xs"
                              isDark={isDark}
                              interactive={false}
                              clickable={false}
                            />
                            <div className="min-w-0 flex-1">
                              <label
                                htmlFor="demo-correction-code"
                                className="mb-1 block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]"
                              >
                                Seharusnya Kategori:
                              </label>
                              <select
                                id="demo-correction-code"
                                value={correctedCode}
                                onChange={(e) => setCorrectedCode(Number(e.target.value))}
                                className="w-full rounded-lg border border-[#D6E5F2] bg-[#F7FCFF] px-2.5 py-2 text-xs font-semibold text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                              >
                                {TAXONOMY_11.map((cat) => (
                                  <option key={cat.code} value={cat.code}>
                                    [{cat.code}] {cat.category_name} ({cat.main_category})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="sm:col-span-6">
                            <label
                              htmlFor="demo-correction-note"
                              className="mb-1 block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]"
                            >
                              Alasan Singkat (Opsional):
                            </label>
                            <input
                              id="demo-correction-note"
                              type="text"
                              maxLength={240}
                              value={correctionNote}
                              onChange={(e) => setCorrectionNote(e.target.value)}
                              placeholder="Mis. pujian sarkastik karena baru datang telat..."
                              className="w-full rounded-lg border border-[#D6E5F2] bg-[#F7FCFF] px-3 py-2 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                            />
                          </div>
                        </div>

                        {correctionError && (
                          <div
                            role="alert"
                            className="rounded-lg border border-[#E11D48]/35 bg-[#E11D48]/10 px-3 py-2 text-xs font-medium text-[#BE123C] dark:border-[#FB7185]/35 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
                          >
                            {correctionError}
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={submittingCorrection}
                            className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-50"
                          >
                            {submittingCorrection ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Menyimpan...
                              </>
                            ) : (
                              <>
                                <Send className="h-3.5 w-3.5" />
                                Kirim Koreksi ke Review
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Bottom CTA to Dashboard */}
                  <div className="mt-4 flex justify-end">
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#3B5BFF] transition hover:text-[#2F4CE6] dark:text-[#1CE3C8] dark:hover:text-[#7DD3FC]"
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
