import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Home,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Smile,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Type,
  Users,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { API_BASE_URL } from '../data/samples.js'

const STEPS_META = [
  { num: 1, label: 'Pilih Kategori' },
  { num: 2, label: '5 Ronde' },
  { num: 3, label: 'Ringkasan Riset' },
  { num: 4, label: 'Usulkan Soal' },
]

export default function QuestPage() {
  const [step, setStep] = useState(1) // 1 | 2 | 3 | 4 | 5 (thank you)
  const [selectedCategory, setSelectedCategory] = useState(null) // 'emoji' | 'capslock'
  const [sessionId, setSessionId] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentRound, setCurrentRound] = useState(0)
  const [answers, setAnswers] = useState([])
  const [submitResult, setSubmitResult] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Step 4 Proposal Form State
  const [proposeCategory, setProposeCategory] = useState('emoji')
  const [proposeText, setProposeText] = useState('')
  const [proposeAuthor, setProposeAuthor] = useState('')
  const [proposing, setProposing] = useState(false)

  const handleStartCategory = async (category) => {
    setLoading(true)
    setError(null)
    setSelectedCategory(category)
    setProposeCategory(category)

    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/start?category=${category}`)
      if (!response.ok) {
        let message = `Gagal memuat soal (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setSessionId(data.session_id)
      setQuestions(data.questions || [])
      setCurrentRound(0)
      setAnswers([])
      setSubmitResult(null)
      setStep(2)
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          'Tidak dapat terhubung ke backend FastAPI di http://localhost:8000. Pastikan server backend sedang berjalan.',
        )
      } else {
        setError(err.message || 'Gagal memulai sesi Paralinguistic Quest.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleChooseAnswer = async (choice) => {
    const activeQuestion = questions[currentRound]
    if (!activeQuestion || loading) return

    const updatedAnswers = [
      ...answers,
      { question_id: activeQuestion.id, user_choice: choice },
    ]
    setAnswers(updatedAnswers)

    if (currentRound + 1 < questions.length) {
      setCurrentRound((prev) => prev + 1)
      return
    }

    // Ronde terakhir selesai -> kirim ke /api/quest/submit
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          answers: updatedAnswers,
        }),
      })

      if (!response.ok) {
        let message = `Gagal menyimpan jawaban (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setSubmitResult(data)
      setStep(3)
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat mengirim jawaban.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitProposal = async (event) => {
    event.preventDefault()
    const trimmed = proposeText.trim()
    if (trimmed.length < 5) {
      setError('Teks usulan soal minimal 5 karakter.')
      return
    }

    setProposing(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/propose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: proposeCategory,
          question_text: trimmed,
          submitted_by: proposeAuthor.trim() || null,
        }),
      })

      if (!response.ok) {
        let message = `Gagal mengirim usulan soal (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      setProposeText('')
      setProposeAuthor('')
      setStep(5)
    } catch (err) {
      setError(err.message || 'Gagal mengirim usulan soal.')
    } finally {
      setProposing(false)
    }
  }

  const handlePlayAgain = () => {
    setStep(1)
    setSelectedCategory(null)
    setQuestions([])
    setAnswers([])
    setCurrentRound(0)
    setSubmitResult(null)
    setError(null)
  }

  const activeQuestion = questions[currentRound]
  const totalRounds = questions.length || 5
  const progressPercent = Math.round(((currentRound + 1) / totalRounds) * 100)

  return (
    <div className="bg-micro-grid flex min-h-screen flex-col text-slate-100">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Top Quest Header + Stepper */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00F0FF]/25 bg-[#0B1120]/80 px-4 py-1.5 font-mono text-xs font-medium text-[#00F0FF]">
            <Gamepad2 className="h-3.5 w-3.5" />
            PARALINGUISTIC QUEST • RISET ILMU KOMUNIKASI
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Uji Persepsi Kesantunan Digital Anda
          </h1>
        </div>

        {/* Step Indicator */}
        <div className="mx-auto mt-8 max-w-2xl">
          <div className="grid grid-cols-4 gap-2">
            {STEPS_META.map((item) => {
              const currentEffectiveStep = step === 5 ? 4 : step
              const isCompleted = currentEffectiveStep > item.num || step === 5
              const isActive = currentEffectiveStep === item.num && step !== 5
              return (
                <div
                  key={item.num}
                  className={`rounded-xl border px-3 py-2 text-center transition ${
                    isActive
                      ? 'border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#00F0FF]'
                      : isCompleted
                        ? 'border-[#00FFA3]/35 bg-[#00FFA3]/10 text-[#00FFA3]'
                        : 'border-slate-800 bg-[#0B1120]/60 text-slate-500'
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold">STEP 0{item.num}</div>
                  <div className="mt-0.5 truncate text-[11px] font-semibold">{item.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-auto mt-6 flex max-w-2xl items-start gap-2.5 rounded-xl border border-[#FF2A6D]/40 bg-[#FF2A6D]/12 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2A6D]" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: PILIH KATEGORI */}
        {step === 1 && (
          <section className="mt-10">
            <p className="text-center text-sm text-slate-300">
              Pilih arena paralinguistik untuk memulai 5 ronde penilaian cepat:
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {/* Card 1: Emoji */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartCategory('emoji')}
                className="glass-panel group relative overflow-hidden rounded-3xl p-7 text-left transition-all hover:-translate-y-1 hover:border-[#00F0FF]/55 hover:shadow-[0_0_38px_rgba(0,240,255,0.16)] disabled:opacity-60"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#00F0FF] to-[#00FFA3]" />
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00F0FF]/35 bg-[#00F0FF]/12 text-[#00F0FF] shadow-[0_0_24px_rgba(0,240,255,0.2)]">
                    <Smile className="h-7 w-7" />
                  </div>
                  <span className="rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#00F0FF]">
                    5 RONDE • EMOJI
                  </span>
                </div>

                <h2 className="mt-6 text-2xl font-bold text-white">
                  Paralinguistic Quest Emoji
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Apakah emoji senyum terbalik 🙃, jempol 👍, atau badut 🤡 mengubah kalimat biasa
                  menjadi sopan atau justru menyindir?
                </p>

                <div className="mt-5 rounded-xl border border-slate-800 bg-[#030712]/75 px-4 py-3 text-xs italic text-slate-300">
                  &ldquo;Oh gitu ya, bagus deh kalau menurut kamu udah maksimal 🙃&rdquo;
                </div>

                <div className="mt-6 inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#00F0FF]">
                  {loading && selectedCategory === 'emoji' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyiapkan 5 Soal...
                    </>
                  ) : (
                    <>
                      Mulai Quest Emoji
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </button>

              {/* Card 2: Capslock */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartCategory('capslock')}
                className="glass-panel group relative overflow-hidden rounded-3xl p-7 text-left transition-all hover:-translate-y-1 hover:border-[#7C3AED]/65 hover:shadow-[0_0_38px_rgba(124,58,237,0.22)] disabled:opacity-60"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#7C3AED] to-[#FF2A6D]" />
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7C3AED]/45 bg-[#7C3AED]/15 text-violet-300 shadow-[0_0_24px_rgba(124,58,237,0.24)]">
                    <Type className="h-7 w-7" />
                  </div>
                  <span className="rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3 py-1 font-mono text-[11px] font-semibold text-violet-200">
                    5 RONDE • CAPSLOCK
                  </span>
                </div>

                <h2 className="mt-6 text-2xl font-bold text-white">
                  Paralinguistic Quest Capslock
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Apakah teks berhuruf kapital penuh selalu dianggap membentak, atau bisa menjadi
                  ekspresi antusiasme dan dukungan?
                </p>

                <div className="mt-5 rounded-xl border border-slate-800 bg-[#030712]/75 px-4 py-3 text-xs italic text-slate-300">
                  &ldquo;TOLONG DONG DIBACA LAGI PENGUMUMANNYA SEBELUM NANYA!&rdquo;
                </div>

                <div className="mt-6 inline-flex items-center gap-2 font-mono text-xs font-semibold text-violet-300">
                  {loading && selectedCategory === 'capslock' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyiapkan 5 Soal...
                    </>
                  ) : (
                    <>
                      Mulai Quest Capslock
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: PERMAINAN 5 RONDE */}
        {step === 2 && activeQuestion && (
          <section className="mx-auto mt-10 max-w-2xl">
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              {/* Progress Bar Header */}
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1 font-mono text-xs font-semibold text-[#00F0FF] uppercase">
                  Quest {selectedCategory}
                </span>
                <span className="font-mono text-sm font-bold text-white">
                  Ronde {currentRound + 1}/{totalRounds}
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  className="h-full rounded-full"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    backgroundImage: 'linear-gradient(90deg, #00F0FF, #7C3AED)',
                  }}
                />
              </div>

              {/* Stimulus Frosted Glass Card with Slide + Fade transition per round */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeQuestion.id}
                  initial={{ opacity: 0, x: 28, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -28, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-7 rounded-2xl border border-[#00F0FF]/20 bg-[#030712]/80 p-6 text-center sm:p-8"
                >
                  <div className="font-mono text-[11px] tracking-widest text-slate-400 uppercase">
                    Bagaimana persepsi Anda terhadap pesan ini?
                  </div>
                  <p className="mt-4 text-xl leading-relaxed font-semibold text-white sm:text-2xl">
                    &ldquo;{activeQuestion.question_text}&rdquo;
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* 2 Big Choice Buttons with tactile micro-interaction */}
              {loading ? (
                <div className="mt-8 flex items-center justify-center gap-2 py-4 font-mono text-sm text-[#00F0FF]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Menghitung perbandingan dengan seluruh partisipan...
                </div>
              ) : (
                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.025, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleChooseAnswer('Sopan')}
                    className="group flex items-center justify-center gap-3 rounded-2xl border border-[#00FFA3]/45 bg-[#00FFA3]/12 px-6 py-5 text-lg font-bold text-[#00FFA3] transition hover:bg-[#00FFA3]/22 hover:shadow-[0_0_28px_rgba(0,255,163,0.28)]"
                  >
                    <ThumbsUp className="h-6 w-6 transition-transform group-hover:scale-110" />
                    Sopan
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.025, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleChooseAnswer('Tidak Sopan')}
                    className="group flex items-center justify-center gap-3 rounded-2xl border border-[#FF2A6D]/45 bg-[#FF2A6D]/12 px-6 py-5 text-lg font-bold text-[#FF2A6D] transition hover:bg-[#FF2A6D]/22 hover:shadow-[0_0_28px_rgba(255,42,109,0.28)]"
                  >
                    <ThumbsDown className="h-6 w-6 transition-transform group-hover:scale-110" />
                    Tidak Sopan
                  </motion.button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* STEP 3: HASIL & RINGKASAN RISET */}
        {step === 3 && submitResult && (
          <section className="mt-10 space-y-6">
            {/* Hero Summary Banner */}
            <div className="glass-panel rounded-3xl p-6 text-center sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#00FFA3]/35 bg-[#00FFA3]/10 px-3.5 py-1 font-mono text-xs font-semibold text-[#00FFA3]">
                <Users className="h-3.5 w-3.5" />
                RINGKASAN PERBANDINGAN RISET
              </div>

              <div className="mt-4 font-mono text-5xl font-bold text-gradient-cyber sm:text-6xl">
                {submitResult.alignment_rate_percent}%
              </div>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {submitResult.summary_text}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setStep(4)
                  }}
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-950"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  Usulkan Soal Baru (Step 4)
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-200"
                >
                  <RotateCcw className="h-4 w-4 text-[#00F0FF]" />
                  Main Kategori Lain
                </button>
              </div>
            </div>

            {/* Per-Question Comparison List */}
            <div className="space-y-4">
              {submitResult.comparisons.map((comp, idx) => (
                <div key={comp.question_id} className="glass-panel rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-400">
                      RONDE {idx + 1} • {comp.total_responses} partisipan
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                          comp.user_choice === 'Sopan'
                            ? 'border-[#00FFA3]/40 bg-[#00FFA3]/12 text-[#00FFA3]'
                            : 'border-[#FF2A6D]/40 bg-[#FF2A6D]/12 text-[#FF2A6D]'
                        }`}
                      >
                        Jawaban Anda: {comp.user_choice}
                      </span>

                      <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-[11px] font-medium text-slate-800 dark:border-[#00F0FF]/25 dark:bg-slate-800 dark:text-slate-100">
                        Mayoritas: {comp.majority_choice}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm font-medium text-white sm:text-base">
                    &ldquo;{comp.question_text}&rdquo;
                  </p>

                  {/* Dual Percentage Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                      <span className="text-[#00FFA3]">Sopan {comp.sopan_percent}%</span>
                      <span className="text-[#FF2A6D]">
                        Tidak Sopan {comp.tidak_sopan_percent}%
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-[#00FFA3] transition-all duration-500"
                        style={{ width: `${comp.sopan_percent}%` }}
                      />
                      <div
                        className="h-full bg-[#FF2A6D] transition-all duration-500"
                        style={{ width: `${comp.tidak_sopan_percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 4: PARTISIPASI SOAL BARU */}
        {step === 4 && (
          <section className="mx-auto mt-10 max-w-2xl">
            <form onSubmit={handleSubmitProposal} className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#00F0FF]">
                <Sparkles className="h-4 w-4" />
                KONTRIBUSI KORPUS PARALINGUISTIK
              </div>
              <h2 className="mt-2 text-2xl font-bold text-white">
                Ajukan Contoh Pesan Baru untuk Riset
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Punya contoh pesan chat dengan emoji atau CAPSLOCK yang sering memicu salah paham?
                Usulan Anda akan ditinjau oleh peneliti sebelum masuk bank soal.
              </p>

              {/* Category Toggle */}
              <div className="mt-6">
                <label className="mb-2 block font-mono text-xs font-semibold text-slate-300 uppercase">
                  Kategori Paralinguistik
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProposeCategory('emoji')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                      proposeCategory === 'emoji'
                        ? 'border-[#00F0FF]/60 bg-[#00F0FF]/15 text-[#00F0FF]'
                        : 'border-slate-700 bg-[#030712]/70 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Smile className="h-4 w-4" />
                    Emoji
                  </button>
                  <button
                    type="button"
                    onClick={() => setProposeCategory('capslock')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                      proposeCategory === 'capslock'
                        ? 'border-[#7C3AED]/65 bg-[#7C3AED]/20 text-violet-200'
                        : 'border-slate-700 bg-[#030712]/70 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Type className="h-4 w-4" />
                    Capslock
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="mt-5">
                <label
                  htmlFor="propose-text"
                  className="mb-2 block font-mono text-xs font-semibold text-slate-300 uppercase"
                >
                  Teks Soal / Contoh Pesan
                </label>
                <textarea
                  id="propose-text"
                  rows={3}
                  required
                  value={proposeText}
                  onChange={(e) => setProposeText(e.target.value)}
                  placeholder={
                    proposeCategory === 'emoji'
                      ? 'Contoh: Oke deh terserah kamu aja 🙃🙂'
                      : 'Contoh: KENAPA BARU NGABARIN SEKARANG SIH?!'
                  }
                  className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712]/80 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
                />
              </div>

              {/* Optional Author */}
              <div className="mt-4">
                <label
                  htmlFor="propose-author"
                  className="mb-2 block font-mono text-xs font-semibold text-slate-300 uppercase"
                >
                  Nama / Inisial / Prodi (Opsional)
                </label>
                <input
                  id="propose-author"
                  type="text"
                  value={proposeAuthor}
                  onChange={(e) => setProposeAuthor(e.target.value)}
                  placeholder="Contoh: Mahasiswa Ilkom Telkom 2024"
                  className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712]/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#00F0FF]/15 pt-5">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Kembali ke Ringkasan
                </button>

                <button
                  type="submit"
                  disabled={proposing}
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50"
                >
                  {proposing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Kirim Usulan Soal
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* STEP 5: TERIMA KASIH */}
        {step === 5 && (
          <section className="mx-auto mt-10 max-w-xl">
            <div className="glass-panel rounded-3xl p-8 text-center sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00FFA3]/40 bg-[#00FFA3]/12 text-[#00FFA3] shadow-[0_0_32px_rgba(0,255,163,0.22)]">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-white sm:text-3xl">
                Terima Kasih atas Partisipasi Anda
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Jawaban dan usulan soal Anda telah tercatat untuk mendukung riset kesantunan bahasa
                digital Ilmu Komunikasi Telkom University. Usulan soal Anda kini menunggu moderasi
                tim peneliti.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/"
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-slate-950"
                >
                  <Home className="h-4 w-4" />
                  Kembali ke Halaman Awal
                </Link>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-200"
                >
                  <RotateCcw className="h-4 w-4 text-[#00F0FF]" />
                  Main Lagi
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
