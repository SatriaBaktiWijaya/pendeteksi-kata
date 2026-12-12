import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  Gamepad2,
  Globe2,
  Home,
  Lightbulb,
  Loader2,
  MessageSquare,
  MessageSquarePlus,
  PenLine,
  RotateCcw,
  Send,
  Smile,
  Target,
  ThumbsDown,
  ThumbsUp,
  Type,
  UserCheck,
  Users,
} from 'lucide-react'
import AsikLogo from '../components/AsikLogo.tsx'
import Navbar from '../components/Navbar.jsx'
import { API_BASE_URL, getCategoryMeta } from '../data/samples.js'
import {
  BATCH_PRESETS,
  RESPONDENT_PROFILE_OPTIONS,
  VARIANT_CONDITIONS,
  appendQuestTelemetryRecords,
  buildControlledQuestRounds,
  buildEducationalFeedback,
  enrichBackendQuestion,
  localHeuristicClassify,
} from '../data/questResearch.js'

const STEPS_META = [
  { num: 1, label: 'Sesi & Arena' },
  { num: 2, label: '5 Ronde' },
  { num: 3, label: 'Ringkasan' },
  { num: 4, label: 'Usulkan Soal' },
]

export default function QuestPage() {
  const [step, setStep] = useState(1) // 1 | 2 | 3 | 4 | 5
  const [selectedArena, setSelectedArena] = useState(null) // 'controlled' | 'emoji' | 'capslock'
  const [sessionMode, setSessionMode] = useState('riset') // 'riset' | 'bebas'
  const [batchCode, setBatchCode] = useState('IKOM-2026-A')
  const [respondentProfile, setRespondentProfile] = useState({
    age_group: '20–24 tahun',
    cultural_background: 'Jawa',
    role: 'Mahasiswa',
  })

  const [sessionId, setSessionId] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentRound, setCurrentRound] = useState(0)
  const [answers, setAnswers] = useState([]) // for backend /api/quest/submit
  const [sessionTelemetry, setSessionTelemetry] = useState([])
  const [submitResult, setSubmitResult] = useState(null)

  // Per-round interaction state
  const [inputMode, setInputMode] = useState('choice') // 'choice' | 'free_text'
  const [selectedPerception, setSelectedPerception] = useState(null) // 'Sopan' | 'Tidak Sopan'
  const [selectedReplyOption, setSelectedReplyOption] = useState(null)
  const [freeTextReply, setFreeTextReply] = useState('')
  const [rationaleNote, setRationaleNote] = useState('')
  const [answerChanges, setAnswerChanges] = useState(0)
  const [roundFeedback, setRoundFeedback] = useState(null)
  const [evaluatingRound, setEvaluatingRound] = useState(false)

  const roundStartRef = useRef(0)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Step 4 Proposal Form State
  const [proposeCategory, setProposeCategory] = useState('emoji')
  const [proposeText, setProposeText] = useState('')
  const [proposeAuthor, setProposeAuthor] = useState('')
  const [proposing, setProposing] = useState(false)

  const activeQuestion = questions[currentRound]
  const totalRounds = questions.length || 5
  const progressPercent = Math.round(((currentRound + 1) / totalRounds) * 100)
  const effectiveBatchCode =
    sessionMode === 'riset' ? batchCode.trim().toUpperCase() || 'RISET-UMUM' : 'BEBAS'

  // Reset per-round state & start response timer whenever round changes
  useEffect(() => {
    if (step === 2 && activeQuestion) {
      roundStartRef.current = performance.now()
      setInputMode('choice')
      setSelectedPerception(null)
      setSelectedReplyOption(null)
      setFreeTextReply('')
      setRationaleNote('')
      setAnswerChanges(0)
      setRoundFeedback(null)
    }
  }, [step, currentRound, activeQuestion])

  const handleStartArena = async (arena) => {
    setLoading(true)
    setError(null)
    setSelectedArena(arena)
    if (arena === 'emoji' || arena === 'capslock') {
      setProposeCategory(arena)
    }

    if (arena === 'controlled') {
      const rounds = buildControlledQuestRounds()
      setSessionId(`asik-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`)
      setQuestions(rounds)
      setCurrentRound(0)
      setAnswers([])
      setSessionTelemetry([])
      setSubmitResult(null)
      setStep(2)
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/start?category=${arena}`)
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
      const enriched = (data.questions || []).map((q, idx) => enrichBackendQuestion(q, idx))
      setSessionId(data.session_id)
      setQuestions(enriched)
      setCurrentRound(0)
      setAnswers([])
      setSessionTelemetry([])
      setSubmitResult(null)
      setStep(2)
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          'Tidak dapat terhubung ke server backend. Anda tetap bisa memainkan arena "Simulasi Lintas Budaya Terkontrol" secara langsung.',
        )
      } else {
        setError(err.message || 'Gagal memulai sesi Paralinguistic Quest.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSelectPerception = (choice) => {
    if (roundFeedback || evaluatingRound) return
    if (selectedPerception && selectedPerception !== choice) {
      setAnswerChanges((prev) => prev + 1)
    }
    setSelectedPerception(choice)
  }

  const handleSelectReplyOption = (option) => {
    if (roundFeedback || evaluatingRound) return
    if (selectedReplyOption && selectedReplyOption.id !== option.id) {
      setAnswerChanges((prev) => prev + 1)
    }
    setSelectedReplyOption(option)
    setSelectedPerception(option.perception)
  }

  const handleSubmitRound = async () => {
    if (!activeQuestion || evaluatingRound || roundFeedback) return

    const trimmedFree = freeTextReply.trim()
    if (inputMode === 'free_text' && trimmedFree.length < 3) {
      setError('Tulis balasan minimal 3 karakter sebelum mengirim, atau pilih opsi respons.')
      return
    }
    if (inputMode === 'choice' && !selectedPerception) {
      setError('Pilih penilaian atau opsi respons terlebih dahulu.')
      return
    }

    setError(null)
    setEvaluatingRound(true)
    const responseTimeMs = Math.max(150, Math.round(performance.now() - roundStartRef.current))

    let detectedCode =
      selectedReplyOption?.category_code ||
      activeQuestion.baseline_category_code ||
      (selectedPerception === 'Sopan' ? 1 : 3)
    let detectedName = getCategoryMeta(detectedCode).category_name
    let confidenceScore = 88
    let perceptionLabel = selectedPerception || 'Sopan'

    const selectedTextOrChoice =
      inputMode === 'free_text'
        ? trimmedFree
        : selectedReplyOption
          ? `[${selectedReplyOption.label}] ${selectedReplyOption.text}`
          : perceptionLabel

    // If free_text, classify live via backend /api/demo/analyze (IndoBERTweet / Hybrid)
    if (inputMode === 'free_text') {
      try {
        const res = await fetch(`${API_BASE_URL}/api/demo/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmedFree }),
        })
        if (res.ok) {
          const aiData = await res.json()
          detectedCode = Number(aiData.category_code) || detectedCode
          detectedName = aiData.category_name || getCategoryMeta(detectedCode).category_name
          confidenceScore = Number(aiData.confidence_score) || 85
          perceptionLabel = detectedCode === 1 || detectedCode === 2 ? 'Sopan' : 'Tidak Sopan'
        } else {
          const heuristic = localHeuristicClassify(trimmedFree, activeQuestion.baseline_category_code)
          detectedCode = heuristic.category_code
          detectedName = heuristic.category_name
          confidenceScore = heuristic.confidence_score
          perceptionLabel = detectedCode === 1 || detectedCode === 2 ? 'Sopan' : 'Tidak Sopan'
        }
      } catch {
        const heuristic = localHeuristicClassify(trimmedFree, activeQuestion.baseline_category_code)
        detectedCode = heuristic.category_code
        detectedName = heuristic.category_name
        confidenceScore = heuristic.confidence_score
        perceptionLabel = detectedCode === 1 || detectedCode === 2 ? 'Sopan' : 'Tidak Sopan'
      }
    }

    const telemetryRecord = {
      id: `tel-${Date.now()}-${currentRound}`,
      timestamp: new Date().toISOString(),
      session_id: sessionId,
      mode: sessionMode,
      batch_code: effectiveBatchCode,
      arena: selectedArena,
      respondent_profile: { ...respondentProfile },
      scenario_id: activeQuestion.scenario_id,
      interlocutor: activeQuestion.interlocutor,
      channel: activeQuestion.channel,
      goal: activeQuestion.goal,
      cultural_nuance: activeQuestion.cultural_nuance,
      variant_condition: activeQuestion.variant_condition,
      input_mode: inputMode,
      selected_choice_or_input: selectedTextOrChoice,
      rationale_note: rationaleNote.trim(),
      perception_label: perceptionLabel,
      detected_category_code: detectedCode,
      detected_category_name: detectedName,
      confidence_score: confidenceScore,
      response_time_ms: responseTimeMs,
      answer_changes: answerChanges,
    }

    // Silent background persistence without blocking UI
    appendQuestTelemetryRecords([telemetryRecord])
    setSessionTelemetry((prev) => [...prev, telemetryRecord])
    setAnswers((prev) => [
      ...prev,
      { question_id: activeQuestion.id, user_choice: perceptionLabel },
    ])

    const insightText = buildEducationalFeedback({
      variantCondition: activeQuestion.variant_condition,
      interlocutor: activeQuestion.interlocutor,
      channel: activeQuestion.channel,
      userChoice: perceptionLabel,
      detectedCode,
      customInsight: activeQuestion.educational_insight,
    })

    setRoundFeedback({
      record: telemetryRecord,
      insight: insightText,
      categoryMeta: getCategoryMeta(detectedCode),
    })
    setEvaluatingRound(false)
  }

  const handleNextRound = async () => {
    if (currentRound + 1 < questions.length) {
      setCurrentRound((prev) => prev + 1)
      return
    }

    // Final round finished
    if (selectedArena === 'controlled') {
      const total = sessionTelemetry.length || 1
      const sopanCount = sessionTelemetry.filter((t) => t.perception_label === 'Sopan').length
      const avgRt = Math.round(
        sessionTelemetry.reduce((s, t) => s + (t.response_time_ms || 0), 0) / total,
      )
      setSubmitResult({
        isControlledSummary: true,
        alignment_rate_percent: Math.round((sopanCount / total) * 100),
        avg_response_time_ms: avgRt,
        summary_text: `Sesi simulasi terkontrol (${effectiveBatchCode}) selesai! ${sopanCount} dari ${total} respons Anda terpetakan sebagai santun/konstruktif dengan rata-rata waktu respons ${(avgRt / 1000).toFixed(1)} detik. Seluruh telemetri paralinguistik telah tercatat otomatis untuk analisis di Dashboard.`,
        comparisons: sessionTelemetry.map((t, idx) => ({
          question_id: t.id,
          question_text: questions[idx]?.question_text || t.scenario_id,
          user_choice: t.perception_label,
          majority_choice: t.detected_category_name,
          sopan_percent: t.perception_label === 'Sopan' ? t.confidence_score : 100 - t.confidence_score,
          tidak_sopan_percent:
            t.perception_label === 'Tidak Sopan' ? t.confidence_score : 100 - t.confidence_score,
          total_responses: 1,
          telemetry: t,
        })),
      })
      setStep(3)
      return
    }

    // Backend Emoji / Capslock arena -> submit to /api/quest/submit
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          answers,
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
      setSubmitResult({
        ...data,
        comparisons: (data.comparisons || []).map((c, idx) => ({
          ...c,
          telemetry: sessionTelemetry[idx] || null,
        })),
      })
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
    setSelectedArena(null)
    setQuestions([])
    setAnswers([])
    setSessionTelemetry([])
    setCurrentRound(0)
    setSubmitResult(null)
    setRoundFeedback(null)
    setError(null)
  }

  const avgSessionRtMs = sessionTelemetry.length
    ? Math.round(
        sessionTelemetry.reduce((s, t) => s + (t.response_time_ms || 0), 0) / sessionTelemetry.length,
      )
    : 0
  const totalAnswerChanges = sessionTelemetry.reduce((s, t) => s + (t.answer_changes || 0), 0)

  return (
    <div className="bg-micro-grid flex min-h-screen flex-col text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {/* Top Quest Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/70 bg-white/90 px-4 py-1.5 font-mono text-xs font-semibold text-sky-700 shadow-sm dark:border-[#00F0FF]/25 dark:bg-[#0B1120]/80 dark:text-[#00F0FF]">
            <AsikLogo size="xs" showText={false} />
            ASIK! ARENA SIMULASI • PARALINGUISTIC &amp; LINTAS BUDAYA
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Beda Budaya, Tetap Asik — Simulasi Pragmatik Digital
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Uji kepekaan kesantunan berbahasa lintas relasi, tanda paralinguistik (emoji, tanda
            seru, CAPSLOCK), dan norma budaya dengan telemetri riset otomatis.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mx-auto mt-7 max-w-2xl">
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
                      ? 'border-sky-500/60 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/55 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                      : isCompleted
                        ? 'border-emerald-400/60 bg-emerald-50 text-emerald-700 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/10 dark:text-[#00FFA3]'
                        : 'border-slate-200 bg-white/75 text-slate-500 dark:border-slate-800 dark:bg-[#0B1120]/60 dark:text-slate-500'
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
          <div className="mx-auto mt-5 flex max-w-3xl items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-[#FF2A6D]/40 dark:bg-[#FF2A6D]/12 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-[#FF2A6D]" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: SETUP SESI RISET & PILIH ARENA */}
        {step === 1 && (
          <section className="mt-8 space-y-7">
            {/* Session Mode & Respondent Profile Panel */}
            <div className="glass-panel rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-sky-700 uppercase dark:text-[#00F0FF]">
                    <FlaskConical className="h-3.5 w-3.5" />
                    Pengaturan Sesi &amp; Kelompok Uji
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    Pisahkan data eksperimen kelas/dosen dari latihan bebas menggunakan Kode Room /
                    Batch.
                  </p>
                </div>

                {/* Mode Switcher */}
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-[#030712]/80">
                  <button
                    type="button"
                    onClick={() => setSessionMode('riset')}
                    className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                      sessionMode === 'riset'
                        ? 'bg-sky-600 text-white shadow-sm dark:bg-[#00F0FF] dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Mode Riset (Batch)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionMode('bebas')}
                    className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                      sessionMode === 'bebas'
                        ? 'bg-violet-600 text-white shadow-sm dark:bg-violet-500 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Mode Bebas
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                {/* Batch / Room Code */}
                <div className="md:col-span-5">
                  <label
                    htmlFor="batch-code"
                    className="block font-mono text-[11px] font-semibold text-slate-700 uppercase dark:text-slate-300"
                  >
                    {sessionMode === 'riset' ? 'Kode Room / Batch Riset' : 'Tag Sesi (Otomatis)'}
                  </label>
                  <input
                    id="batch-code"
                    type="text"
                    disabled={sessionMode === 'bebas'}
                    value={sessionMode === 'riset' ? batchCode : 'BEBAS'}
                    onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: IKOM-2026-A"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none disabled:opacity-60 dark:border-[#00F0FF]/25 dark:bg-[#030712]/80 dark:text-[#00F0FF] dark:focus:border-[#00F0FF]"
                  />
                  {sessionMode === 'riset' && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {BATCH_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBatchCode(preset)}
                          className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold transition ${
                            batchCode === preset
                              ? 'border-sky-500 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/60 dark:bg-[#00F0FF]/15 dark:text-[#00F0FF]'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Anonymous Respondent Profile */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-7">
                  <div>
                    <label
                      htmlFor="resp-age"
                      className="block font-mono text-[11px] font-semibold text-slate-700 uppercase dark:text-slate-300"
                    >
                      Usia (Anonim)
                    </label>
                    <select
                      id="resp-age"
                      value={respondentProfile.age_group}
                      onChange={(e) =>
                        setRespondentProfile((p) => ({ ...p, age_group: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/80 dark:text-slate-100"
                    >
                      {RESPONDENT_PROFILE_OPTIONS.ageGroups.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="resp-culture"
                      className="block font-mono text-[11px] font-semibold text-slate-700 uppercase dark:text-slate-300"
                    >
                      Latar Budaya
                    </label>
                    <select
                      id="resp-culture"
                      value={respondentProfile.cultural_background}
                      onChange={(e) =>
                        setRespondentProfile((p) => ({ ...p, cultural_background: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/80 dark:text-slate-100"
                    >
                      {RESPONDENT_PROFILE_OPTIONS.culturalBackgrounds.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="resp-role"
                      className="block font-mono text-[11px] font-semibold text-slate-700 uppercase dark:text-slate-300"
                    >
                      Peran
                    </label>
                    <select
                      id="resp-role"
                      value={respondentProfile.role}
                      onChange={(e) =>
                        setRespondentProfile((p) => ({ ...p, role: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/80 dark:text-slate-100"
                    >
                      {RESPONDENT_PROFILE_OPTIONS.roles.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Arena Cards */}
            <div className="grid gap-5 lg:grid-cols-3">
              {/* Arena 1 (Featured): Simulasi Lintas Budaya & Paralinguistik Terkontrol */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartArena('controlled')}
                className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition-all hover:-translate-y-1 hover:border-amber-500/60 hover:shadow-[0_0_36px_rgba(245,158,11,0.18)] disabled:opacity-60"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#06B6D4] via-[#7C3AED] to-[#F59E0B]" />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/12 text-amber-600 dark:text-amber-300">
                      <Globe2 className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-amber-400/45 bg-amber-50 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      EKSPERIMEN TERKONTROL
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                    Simulasi Lintas Budaya &amp; Paralinguistik
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    5 skenario nyata bersama Dosen, Teman, Atasan, &amp; Kenalan Lintas Budaya
                    dengan variasi terkontrol (🙏, 😅, 🙂, tanpa emoji, !!!, CAPSLOCK) + opsi
                    balasan bebas.
                  </p>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] italic text-slate-700 dark:border-slate-800 dark:bg-[#030712]/75 dark:text-slate-300">
                    &ldquo;Baik, nanti saya kabari lagi ya jadwalnya 🙂&rdquo; — Dosen Pembimbing
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
                  Mulai Simulasi Terkontrol
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>

              {/* Arena 2: Emoji (Backend Bank Soal) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartArena('emoji')}
                className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition-all hover:-translate-y-1 hover:border-sky-500/60 hover:shadow-[0_0_36px_rgba(0,240,255,0.16)] disabled:opacity-60"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#00F0FF] to-[#00FFA3]" />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/40 bg-sky-500/12 text-sky-600 dark:text-[#00F0FF]">
                      <Smile className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-sky-700 dark:border-[#00F0FF]/30 dark:bg-[#00F0FF]/10 dark:text-[#00F0FF]">
                      5 RONDE • EMOJI
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                    Paralinguistic Quest: Emoji
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Apakah emoji 🙃, 👍, 🙏, atau 😅 melembutkan kalimat atau justru memicu tafsir
                    sarkastik? Terhubung ke Quick Count live.
                  </p>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] italic text-slate-700 dark:border-slate-800 dark:bg-[#030712]/75 dark:text-slate-300">
                    &ldquo;Oh gitu ya, bagus deh kalau menurut kamu udah maksimal 🙃&rdquo;
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 font-mono text-xs font-bold text-sky-700 dark:text-[#00F0FF]">
                  {loading && selectedArena === 'emoji' ? (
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

              {/* Arena 3: Capslock (Backend Bank Soal) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartArena('capslock')}
                className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition-all hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-[0_0_36px_rgba(124,58,237,0.2)] disabled:opacity-60"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#7C3AED] to-[#FF2A6D]" />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/40 bg-violet-500/12 text-violet-700 dark:text-violet-300">
                      <Type className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-violet-700 dark:border-[#7C3AED]/40 dark:bg-[#7C3AED]/15 dark:text-violet-200">
                      5 RONDE • CAPSLOCK
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                    Paralinguistic Quest: Capslock
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Uji apakah teks kapital penuh &amp; tanda seru berulang (!!!) selalu terasa
                    membentak atau bisa bermakna antusiasme.
                  </p>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] italic text-slate-700 dark:border-slate-800 dark:bg-[#030712]/75 dark:text-slate-300">
                    &ldquo;TOLONG DONG DIBACA LAGI PENGUMUMANNYA SEBELUM NANYA!!!&rdquo;
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 font-mono text-xs font-bold text-violet-700 dark:text-violet-300">
                  {loading && selectedArena === 'capslock' ? (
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

        {/* STEP 2: PERMAINAN 5 RONDE DENGAN KONTEKS, VARIAN, & FEEDBACK EDUKATIF */}
        {step === 2 && activeQuestion && (
          <section className="mx-auto mt-8 max-w-3xl">
            <div className="glass-panel rounded-3xl p-5 sm:p-8">
              {/* Top Progress & Batch Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-sky-300 bg-sky-50 px-3 py-1 font-mono text-[11px] font-semibold text-sky-700 uppercase dark:border-[#00F0FF]/30 dark:bg-[#00F0FF]/10 dark:text-[#00F0FF]">
                    {selectedArena === 'controlled' ? 'Simulasi Terkontrol' : `Quest ${selectedArena}`}
                  </span>
                  <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200">
                    {sessionMode === 'riset' ? `Batch: ${effectiveBatchCode}` : 'Mode Bebas'}
                  </span>
                </div>

                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  Ronde {currentRound + 1}/{totalRounds}
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <motion.div
                  className="h-full rounded-full"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundImage: 'linear-gradient(90deg, #06B6D4, #7C3AED, #F59E0B)' }}
                />
              </div>

              {/* Scenario Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeQuestion.scenario_id}-${currentRound}`}
                  initial={{ opacity: 0, x: 24, scale: 0.99 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24, scale: 0.99 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/90 p-5 sm:p-6 dark:border-[#00F0FF]/20 dark:bg-[#030712]/80"
                >
                  {/* Context Metadata Badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/12 dark:text-sky-200">
                      <UserCheck className="h-3.5 w-3.5" />
                      Lawan Bicara: {activeQuestion.interlocutor}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/12 dark:text-violet-200">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {activeQuestion.channel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-200">
                      <Target className="h-3.5 w-3.5" />
                      {activeQuestion.goal}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-200">
                      <Compass className="h-3.5 w-3.5" />
                      {activeQuestion.cultural_nuance}
                    </span>
                  </div>

                  {activeQuestion.context_story && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {activeQuestion.context_story}
                    </p>
                  )}

                  {/* Stimulus Bubble */}
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0B1120]/90">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                        Pesan yang Diterima
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-300">
                        Kondisi:{' '}
                        {VARIANT_CONDITIONS[activeQuestion.variant_condition]?.short ||
                          activeQuestion.variant_condition}
                      </span>
                    </div>
                    <p className="mt-3 text-lg leading-relaxed font-semibold text-slate-900 sm:text-xl dark:text-white">
                      &ldquo;{activeQuestion.question_text}&rdquo;
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Response Interaction Area (before feedback) */}
              {!roundFeedback ? (
                <div className="mt-6 space-y-5">
                  {/* Response Mode Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-600 uppercase dark:text-slate-400">
                      Cara Merespons
                    </span>
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-[#030712]/80">
                      <button
                        type="button"
                        onClick={() => setInputMode('choice')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[11px] font-semibold transition ${
                          inputMode === 'choice'
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-[#00F0FF]/15 dark:text-[#00F0FF]'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Gamepad2 className="h-3.5 w-3.5" />
                        Pilih Opsi
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputMode('free_text')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[11px] font-semibold transition ${
                          inputMode === 'free_text'
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-violet-500/20 dark:text-violet-200'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        Tulis Balasan Bebas
                      </button>
                    </div>
                  </div>

                  {inputMode === 'choice' ? (
                    <div className="space-y-4">
                      {/* Perception Buttons (Sopan vs Tidak Sopan) */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelectPerception('Sopan')}
                          className={`flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-4 text-base font-bold transition ${
                            selectedPerception === 'Sopan'
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 ring-2 ring-emerald-500/30 dark:border-[#00FFA3] dark:bg-[#00FFA3]/20 dark:text-[#00FFA3]'
                              : 'border-emerald-300 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100/80 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/8 dark:text-[#00FFA3] dark:hover:bg-[#00FFA3]/15'
                          }`}
                        >
                          <ThumbsUp className="h-5 w-5" />
                          Terasa Sopan / Wajar
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelectPerception('Tidak Sopan')}
                          className={`flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-4 text-base font-bold transition ${
                            selectedPerception === 'Tidak Sopan'
                              ? 'border-rose-500 bg-rose-500/15 text-rose-700 ring-2 ring-rose-500/30 dark:border-[#FF2A6D] dark:bg-[#FF2A6D]/20 dark:text-[#FF2A6D]'
                              : 'border-rose-300 bg-rose-50/70 text-rose-700 hover:bg-rose-100/80 dark:border-[#FF2A6D]/35 dark:bg-[#FF2A6D]/8 dark:text-[#FF2A6D] dark:hover:bg-[#FF2A6D]/15'
                          }`}
                        >
                          <ThumbsDown className="h-5 w-5" />
                          Kurang Sopan / Berisiko
                        </motion.button>
                      </div>

                      {/* Optional Situational Reply Options (for Controlled Scenarios) */}
                      {activeQuestion.reply_options && (
                        <div className="space-y-2">
                          <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            Atau Pilih Contoh Balasan Kamu (Opsional)
                          </div>
                          <div className="grid gap-2">
                            {activeQuestion.reply_options.map((opt) => {
                              const active = selectedReplyOption?.id === opt.id
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => handleSelectReplyOption(opt)}
                                  className={`rounded-xl border p-3 text-left transition ${
                                    active
                                      ? 'border-sky-500 bg-sky-50 text-slate-900 dark:border-[#00F0FF]/60 dark:bg-[#00F0FF]/12 dark:text-white'
                                      : 'border-slate-200 bg-white/80 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#030712]/60 dark:text-slate-300 dark:hover:border-slate-600'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[11px] font-bold text-sky-700 dark:text-[#00F0FF]">
                                      {opt.label}
                                    </span>
                                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                      {opt.perception}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs leading-relaxed">&ldquo;{opt.text}&rdquo;</p>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="free-text-reply"
                        className="block font-mono text-[11px] font-semibold text-slate-700 uppercase dark:text-slate-300"
                      >
                        Tulis Balasan Kamu Sendiri (Akan Dianalisis Otomatis)
                      </label>
                      <textarea
                        id="free-text-reply"
                        rows={3}
                        maxLength={280}
                        value={freeTextReply}
                        onChange={(e) => setFreeTextReply(e.target.value)}
                        placeholder={`Tulis cara kamu membalas ${activeQuestion.interlocutor} di ${activeQuestion.channel}...`}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-[#00F0FF]/25 dark:bg-[#030712]/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00F0FF]"
                      />
                    </div>
                  )}

                  {/* Optional Short Rationale Note */}
                  <div>
                    <label
                      htmlFor="rationale-note"
                      className="block font-mono text-[11px] font-semibold text-slate-600 uppercase dark:text-slate-400"
                    >
                      Alasan / Interpretasi Singkat (Opsional untuk Riset)
                    </label>
                    <input
                      id="rationale-note"
                      type="text"
                      maxLength={180}
                      value={rationaleNote}
                      onChange={(e) => setRationaleNote(e.target.value)}
                      placeholder="Contoh: Emoji 🙂 terasa agak dingin untuk konteks dosen..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00F0FF]"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={evaluatingRound}
                      onClick={handleSubmitRound}
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-slate-950 disabled:opacity-50"
                    >
                      {evaluatingRound ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Menganalisis Respons...
                        </>
                      ) : (
                        <>
                          Kirim &amp; Lihat Insight
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                /* NON-JUDGMENTAL EDUCATIONAL FEEDBACK PANEL */
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 rounded-2xl border border-sky-300 bg-sky-50/90 p-5 dark:border-[#00F0FF]/35 dark:bg-[#0B1120]/95"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-sky-800 dark:text-[#00F0FF]">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      INSIGHT PRAGMATIK (NON-JUDGMENTAL)
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-800 dark:border-white/15 dark:bg-slate-800 dark:text-slate-100">
                        [{roundFeedback.categoryMeta.code}] {roundFeedback.categoryMeta.category_name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/15 dark:bg-slate-800 dark:text-slate-300">
                        <Clock className="h-3 w-3" />
                        {(roundFeedback.record.response_time_ms / 1000).toFixed(1)} dtk
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {roundFeedback.insight}
                  </p>

                  {roundFeedback.record.rationale_note && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300">
                      <strong className="font-semibold text-slate-800 dark:text-slate-100">
                        Catatanmu:
                      </strong>{' '}
                      &ldquo;{roundFeedback.record.rationale_note}&rdquo;
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      Confidence: {roundFeedback.record.confidence_score}% • Tercatat ke telemetri
                    </span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleNextRound}
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Menyusun Ringkasan...
                        </>
                      ) : currentRound + 1 < totalRounds ? (
                        <>
                          Lanjut Ronde {currentRound + 2}
                          <ArrowRight className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          Lihat Ringkasan Sesi
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </section>
        )}

        {/* STEP 3: HASIL & RINGKASAN RISET */}
        {step === 3 && submitResult && (
          <section className="mt-8 space-y-6">
            <div className="glass-panel rounded-3xl p-6 text-center sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 font-mono text-xs font-semibold text-emerald-700 dark:border-[#00FFA3]/35 dark:bg-[#00FFA3]/10 dark:text-[#00FFA3]">
                <Users className="h-3.5 w-3.5" />
                RINGKASAN SESI • {effectiveBatchCode}
              </div>

              <div className="mt-4 font-mono text-5xl font-bold text-gradient-cyber sm:text-6xl">
                {submitResult.alignment_rate_percent}%
              </div>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                {submitResult.summary_text}
              </p>

              {/* Session Telemetry Mini KPIs */}
              <div className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#030712]/70">
                  <div className="font-mono text-[10px] text-slate-500 uppercase dark:text-slate-400">
                    Rata-rata RT
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-sky-700 dark:text-[#00F0FF]">
                    {(avgSessionRtMs / 1000).toFixed(1)}s
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#030712]/70">
                  <div className="font-mono text-[10px] text-slate-500 uppercase dark:text-slate-400">
                    Ganti Pilihan
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-violet-700 dark:text-violet-300">
                    {totalAnswerChanges}x
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#030712]/70">
                  <div className="font-mono text-[10px] text-slate-500 uppercase dark:text-slate-400">
                    Kode Batch
                  </div>
                  <div className="mt-1 truncate font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {effectiveBatchCode}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/dashboard"
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-slate-950"
                >
                  <BarChart3 className="h-4 w-4" />
                  Rekap &amp; Ekspor SPSS di Dashboard
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setStep(4)
                  }}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  <MessageSquarePlus className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
                  Usulkan Soal Baru
                </button>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                  Main Arena Lain
                </button>
              </div>
            </div>

            {/* Per-Round Telemetry & Comparison Review */}
            <div className="space-y-4">
              {submitResult.comparisons.map((comp, idx) => {
                const tel = comp.telemetry
                return (
                  <div key={comp.question_id} className="glass-panel rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                        RONDE {idx + 1}
                        {tel?.variant_condition
                          ? ` • ${VARIANT_CONDITIONS[tel.variant_condition]?.short || tel.variant_condition}`
                          : ''}
                        {tel?.response_time_ms
                          ? ` • ${(tel.response_time_ms / 1000).toFixed(1)} dtk`
                          : ''}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                            comp.user_choice === 'Sopan'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-[#00FFA3]/40 dark:bg-[#00FFA3]/12 dark:text-[#00FFA3]'
                              : 'border-rose-300 bg-rose-50 text-rose-700 dark:border-[#FF2A6D]/40 dark:bg-[#FF2A6D]/12 dark:text-[#FF2A6D]'
                          }`}
                        >
                          Persepsi: {comp.user_choice}
                        </span>

                        {tel && (
                          <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-[11px] font-semibold text-slate-800 dark:border-[#00F0FF]/25 dark:bg-slate-800 dark:text-slate-100">
                            [{tel.detected_category_code}] {tel.detected_category_name}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
                      &ldquo;{comp.question_text}&rdquo;
                    </p>

                    {tel?.rationale_note && (
                      <p className="mt-2 text-xs italic text-slate-600 dark:text-slate-300">
                        Catatan alasan: &ldquo;{tel.rationale_note}&rdquo;
                      </p>
                    )}

                    {!submitResult.isControlledSummary && (
                      <div className="mt-4">
                        <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                          <span className="text-emerald-700 dark:text-[#00FFA3]">
                            Sopan {comp.sopan_percent}%
                          </span>
                          <span className="text-rose-700 dark:text-[#FF2A6D]">
                            Tidak Sopan {comp.tidak_sopan_percent}%
                          </span>
                        </div>
                        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-500 dark:bg-[#00FFA3]"
                            style={{ width: `${comp.sopan_percent}%` }}
                          />
                          <div
                            className="h-full bg-rose-500 transition-all duration-500 dark:bg-[#FF2A6D]"
                            style={{ width: `${comp.tidak_sopan_percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* STEP 4: PARTISIPASI SOAL BARU */}
        {step === 4 && (
          <section className="mx-auto mt-8 max-w-2xl">
            <form onSubmit={handleSubmitProposal} className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-sky-700 dark:text-[#00F0FF]">
                <AsikLogo size="xs" showText={false} />
                KONTRIBUSI KORPUS ASIK!
              </div>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                Ajukan Contoh Pesan Baru untuk Riset
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Punya contoh pesan chat dengan emoji, tanda seru, atau CAPSLOCK yang sering memicu
                salah paham? Usulan Anda akan ditinjau oleh peneliti sebelum masuk bank soal.
              </p>

              <div className="mt-6">
                <label className="mb-2 block font-mono text-xs font-semibold text-slate-700 uppercase dark:text-slate-300">
                  Kategori Paralinguistik
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProposeCategory('emoji')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                      proposeCategory === 'emoji'
                        ? 'border-sky-500 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/60 dark:bg-[#00F0FF]/15 dark:text-[#00F0FF]'
                        : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-[#030712]/70 dark:text-slate-400 dark:hover:text-slate-200'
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
                        ? 'border-violet-500 bg-violet-50 text-violet-700 dark:border-[#7C3AED]/65 dark:bg-[#7C3AED]/20 dark:text-violet-200'
                        : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-[#030712]/70 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Type className="h-4 w-4" />
                    Capslock
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="propose-text"
                  className="mb-2 block font-mono text-xs font-semibold text-slate-700 uppercase dark:text-slate-300"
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
                  className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-[#00F0FF]/20 dark:bg-[#030712]/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00F0FF]"
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="propose-author"
                  className="mb-2 block font-mono text-xs font-semibold text-slate-700 uppercase dark:text-slate-300"
                >
                  Nama / Inisial / Prodi (Opsional)
                </label>
                <input
                  id="propose-author"
                  type="text"
                  value={proposeAuthor}
                  onChange={(e) => setProposeAuthor(e.target.value)}
                  placeholder="Contoh: Mahasiswa Ilkom Telkom 2024"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-[#00F0FF]/20 dark:bg-[#030712]/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00F0FF]"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-[#00F0FF]/15">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  Kembali ke Ringkasan
                </button>

                <button
                  type="submit"
                  disabled={proposing}
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50"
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
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/50 bg-emerald-50 text-emerald-600 dark:border-[#00FFA3]/40 dark:bg-[#00FFA3]/12 dark:text-[#00FFA3]">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Terima Kasih atas Partisipasi Anda
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Jawaban, telemetri, dan usulan soal Anda telah tercatat untuk mendukung riset
                kesantunan bahasa digital ASIK! — Ruang Santun • Telkom University.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/"
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-slate-950"
                >
                  <Home className="h-4 w-4" />
                  Kembali ke Halaman Awal
                </Link>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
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
