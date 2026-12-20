import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Coins,
  Flame,
  Gamepad2,
  Lightbulb,
  Loader2,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  PenLine,
  Sparkles,
  Star,
  StickyNote,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react'
import AsikLogo from './AsikLogo.tsx'
import AppleEmoji, { AppleEmojiText } from './AppleEmoji.jsx'
import GeoSquadFullBody from './GeoSquadFullBody.jsx'
import { MOOD_LABELS, getGeoReactionForCode } from './GeoSquadAvatar.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { VARIANT_CONDITIONS } from '../data/questResearch.js'

// Tiny zero-dependency Web Audio synth for cheerful tactile game feedback
function playGameTone(type, muted) {
  if (muted || typeof window === 'undefined') return
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const playNote = (freq, start, dur, wave = 'sine', vol = 0.08) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = wave
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    }

    if (type === 'pop') {
      playNote(520, now, 0.09, 'triangle', 0.07)
      playNote(740, now + 0.04, 0.09, 'sine', 0.06)
    } else if (type === 'correct') {
      playNote(523.25, now, 0.12, 'triangle', 0.08)
      playNote(659.25, now + 0.09, 0.12, 'triangle', 0.08)
      playNote(783.99, now + 0.18, 0.22, 'sine', 0.09)
      playNote(1046.5, now + 0.28, 0.26, 'sine', 0.07)
    } else if (type === 'insight') {
      playNote(440, now, 0.12, 'triangle', 0.07)
      playNote(554.37, now + 0.1, 0.18, 'sine', 0.07)
    }
    setTimeout(() => ctx.close().catch(() => {}), 800)
  } catch {
    // Ignore if browser blocks audio
  }
}

const TWINKLE_STARS = [
  { top: '16%', left: '7.5%', size: 18, darkColor: '#FDE047', lightColor: '#F59E0B', delay: 0 },
  { top: '21%', right: '9%', size: 12, darkColor: '#93C5FD', lightColor: '#3B82F6', delay: 0.7 },
  { top: '56%', left: '2.5%', size: 11, darkColor: '#C4B5FD', lightColor: '#8B5CF6', delay: 1.2 },
  { top: '44%', right: '2.5%', size: 13, darkColor: '#F9A8D4', lightColor: '#EC4899', delay: 0.4 },
  { top: '82%', right: '6%', size: 14, darkColor: '#5EEAD4', lightColor: '#14B8A6', delay: 1.5 },
]

const CONFETTI_PIECES = [
  { x: '-40%', color: '#FDE047', rot: -24 },
  { x: '-24%', color: '#34D399', rot: 20 },
  { x: '-10%', color: '#F472B6', rot: -15 },
  { x: '10%', color: '#38BDF8', rot: 26 },
  { x: '24%', color: '#FB923C', rot: -18 },
  { x: '38%', color: '#C084FC', rot: 16 },
]

function ArenaAtmosphereBackdrop({ isDark, prefersReducedMotion }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Soft ambient sky/nebula glows */}
      <div
        className={`absolute -top-24 left-[15%] h-80 w-80 rounded-full blur-3xl ${
          isDark ? 'opacity-28' : 'opacity-35'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(circle, #6366F1 0%, transparent 70%)'
            : 'radial-gradient(circle, #93C5FD 0%, transparent 70%)',
        }}
      />
      <div
        className={`absolute top-[12%] right-[8%] h-96 w-96 rounded-full blur-3xl ${
          isDark ? 'opacity-22' : 'opacity-30'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(circle, #38BDF8 0%, transparent 70%)'
            : 'radial-gradient(circle, #DDD6FE 0%, transparent 70%)',
        }}
      />
      <div
        className={`absolute -bottom-24 left-[35%] h-80 w-[34rem] rounded-full blur-3xl ${
          isDark ? 'opacity-22' : 'opacity-32'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(circle, #2DD4BF 0%, transparent 70%)'
            : 'radial-gradient(circle, #99F6E4 0%, transparent 70%)',
        }}
      />

      {/* Soft puffy cloud silhouettes */}
      <motion.svg
        viewBox="0 0 320 130"
        className={`absolute top-[17%] left-[-2%] w-56 sm:w-72 ${
          isDark ? 'opacity-[0.11]' : 'opacity-70'
        }`}
        animate={prefersReducedMotion ? undefined : { x: [0, 12, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M42 108 H266 C290 108 308 92 308 70 C308 50 292 36 272 34 C264 14 242 2 218 4 C202 -4 176 0 164 16 C146 6 122 12 112 28 C92 22 70 32 62 52 C40 54 22 68 22 86 C22 98 30 108 42 108 Z"
          fill={isDark ? '#C7D2FE' : '#FFFFFF'}
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 320 130"
        className={`absolute top-[20%] right-[-3%] w-56 sm:w-72 ${
          isDark ? 'opacity-[0.10]' : 'opacity-65'
        }`}
        animate={prefersReducedMotion ? undefined : { x: [0, -12, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M42 108 H266 C290 108 308 92 308 70 C308 50 292 36 272 34 C264 14 242 2 218 4 C202 -4 176 0 164 16 C146 6 122 12 112 28 C92 22 70 32 62 52 C40 54 22 68 22 86 C22 98 30 108 42 108 Z"
          fill={isDark ? '#BAE6FD' : '#FFFFFF'}
        />
      </motion.svg>

      {/* Subtle twinkling 4-point stars */}
      {TWINKLE_STARS.map((sp, idx) => (
        <motion.svg
          key={idx}
          width={sp.size}
          height={sp.size}
          viewBox="0 0 24 24"
          style={{
            position: 'absolute',
            top: sp.top,
            left: sp.left,
            right: sp.right,
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : { opacity: [0.35, 0.9, 0.35], scale: [0.85, 1.15, 0.85] }
          }
          transition={{
            duration: 3.4,
            repeat: Infinity,
            delay: sp.delay,
            ease: 'easeInOut',
          }}
        >
          <path
            d="M12 1.5L14.5 9.5L22.5 12L14.5 14.5L12 22.5L9.5 14.5L1.5 12L9.5 9.5L12 1.5Z"
            fill={isDark ? sp.darkColor : sp.lightColor}
          />
        </motion.svg>
      ))}
    </div>
  )
}

export default function QuestGameArena({
  selectedArena,
  sessionMode,
  effectiveBatchCode,
  activeQuestion,
  currentRound,
  totalRounds,
  progressPercent,
  currentStreak,
  coins,
  activeAvatar,
  currentRoundMood,
  equippedCosmetics,
  inputMode,
  setInputMode,
  selectedPerception,
  setHoveredChoice,
  handleSelectPerception,
  selectedReplyOption,
  handleSelectReplyOption,
  freeTextReply,
  setFreeTextReply,
  rationaleNote,
  setRationaleNote,
  evaluatingRound,
  handleSubmitRound,
  roundFeedback,
  loading,
  handleNextRound,
  handleExitToLobby,
  prefersReducedMotion,
}) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showRationaleBox, setShowRationaleBox] = useState(false)
  const [soundMuted, setSoundMuted] = useState(false)

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  useEffect(() => {
    if (!roundFeedback) return
    playGameTone(roundFeedback.isCorrect ? 'correct' : 'insight', soundMuted)
  }, [roundFeedback, soundMuted])

  const onPickChoice = useCallback(
    (choice) => {
      playGameTone('pop', soundMuted)
      handleSelectPerception(choice)
    },
    [handleSelectPerception, soundMuted]
  )

  // Keyboard shortcuts: 1 = Sopan, 2 = Tidak Sopan, Enter = Submit / Next Round
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (!roundFeedback && inputMode === 'choice') {
        if (e.key === '1') {
          e.preventDefault()
          onPickChoice('Sopan')
        } else if (e.key === '2') {
          e.preventDefault()
          onPickChoice('Tidak Sopan')
        } else if (e.key === 'Enter' && selectedPerception && !evaluatingRound) {
          e.preventDefault()
          handleSubmitRound()
        }
      } else if (roundFeedback && e.key === 'Enter' && !loading) {
        e.preventDefault()
        handleNextRound()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    roundFeedback,
    inputMode,
    selectedPerception,
    evaluatingRound,
    loading,
    onPickChoice,
    handleSubmitRound,
    handleNextRound,
  ])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  const canSubmit =
    !evaluatingRound &&
    (inputMode === 'free_text' ? freeTextReply.trim().length >= 3 : Boolean(selectedPerception))

  const feedbackMood = roundFeedback
    ? roundFeedback.isCorrect
      ? 'happy'
      : getGeoReactionForCode(roundFeedback.categoryMeta.code).mood
    : currentRoundMood

  const companionBubble = roundFeedback
    ? roundFeedback.isCorrect
      ? 'Yey! Kamu jago banget nebaknya! 🎉'
      : 'Wah, jawaban seru! Yuk baca tipsnya! 💡'
    : selectedPerception === 'Sopan'
      ? 'Asik! Menurutmu ini sopan & ramah ya 😊'
      : selectedPerception === 'Tidak Sopan'
        ? 'Waduh, terasa agak ketus ya? 👀'
        : 'Menurutmu pesan ini sopan nggak ya? 🤔'

  const variantTag =
    VARIANT_CONDITIONS[activeQuestion.variant_condition]?.short ||
    activeQuestion.variant_condition

  return (
    <div
      style={{
        backgroundImage: isDark
          ? 'linear-gradient(155deg, #1E1F4B 0%, #273270 46%, #24407E 78%, #1C2E60 100%)'
          : 'linear-gradient(155deg, #EFF6FF 0%, #E0F2FE 38%, #F5F3FF 72%, #ECFDF5 100%)',
      }}
      className={`fixed inset-0 z-50 flex flex-col overflow-y-auto select-none lg:overflow-hidden ${
        isDark ? 'text-white' : 'text-[#1A2347]'
      }`}
    >
      {/* Adaptive Sky / Cosmic Clouds & Stars Backdrop */}
      <ArenaAtmosphereBackdrop isDark={isDark} prefersReducedMotion={prefersReducedMotion} />

      {/* Sleek Top Rainbow Progress Accent Bar */}
      <div className={`relative z-10 h-1.5 w-full ${isDark ? 'bg-white/10' : 'bg-[#CBD5E1]/60'}`}>
        <motion.div
          className="h-full w-full origin-left rounded-r-full bg-gradient-to-r from-[#34D399] via-[#FDE047] to-[#F472B6]"
          initial={false}
          animate={{ scaleX: progressPercent / 100 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* MAIN CONTAINER */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col gap-4 px-4 py-3.5 sm:px-6 sm:py-4">
        {/* TOP FLOATING FROSTED GLASS HUD CAPSULE */}
        <header
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 backdrop-blur-md sm:px-5 ${
            isDark
              ? 'border-white/18 bg-white/[0.08] shadow-xl'
              : 'border-white/90 bg-white/85 shadow-[0_8px_24px_rgba(26,35,71,0.08)]'
          }`}
        >
          {/* Left: ASIK! Icon + Streak Pill + Coin Pill */}
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ${
                isDark ? 'bg-white/12 ring-white/20' : 'bg-[#EEF6FB] ring-[#CBD5E1]'
              }`}
            >
              <AsikLogo size="xs" showText={false} />
            </div>

            <motion.div
              key={currentStreak}
              initial={prefersReducedMotion ? false : { scale: 0.88 }}
              animate={{ scale: 1 }}
              className={`allo-tnum inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold ${
                currentStreak >= 2
                  ? 'border-amber-300 bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-md'
                  : isDark
                    ? 'border-white/20 bg-white/10 text-white'
                    : 'border-orange-200 bg-orange-50 text-orange-800'
              }`}
            >
              <Flame
                className={`h-3.5 w-3.5 ${
                  currentStreak >= 2
                    ? 'fill-amber-200 text-amber-100'
                    : isDark
                      ? 'fill-amber-400 text-amber-300'
                      : 'fill-orange-400 text-orange-500'
                }`}
              />
              <span>{currentStreak >= 2 ? `${currentStreak}x COMBO` : `${currentStreak}x`}</span>
            </motion.div>

            <div
              className={`allo-tnum inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold ${
                isDark
                  ? 'border-amber-300/50 bg-amber-400/15 text-[#FDE68A]'
                  : 'border-amber-300 bg-amber-50 text-amber-800'
              }`}
            >
              <Coins className={`h-3.5 w-3.5 ${isDark ? 'text-[#FBBF24]' : 'text-amber-500'}`} />
              <span>{coins}</span>
            </div>
          </div>

          {/* Center: SOAL X/5 + 5 Stars + 5 Segmented Mini Progress Bars */}
          <div
            className={`flex flex-col items-center gap-1.5 rounded-xl border px-4 py-1.5 ${
              isDark
                ? 'border-white/15 bg-white/[0.08]'
                : 'border-[#E2E8F0] bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`allo-tnum text-xs font-black tracking-wide ${
                  isDark ? 'text-white/95' : 'text-[#1A2347]'
                }`}
              >
                SOAL{' '}
                <span className={isDark ? 'text-[#FDE047]' : 'text-[#3B5BFF]'}>
                  {currentRound + 1}/{totalRounds}
                </span>
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalRounds }).map((_, i) => {
                  const filled = i <= currentRound
                  return (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        filled
                          ? 'fill-[#FBBF24] text-[#F59E0B]'
                          : isDark
                            ? 'text-white/35'
                            : 'text-slate-300'
                      }`}
                    />
                  )
                })}
              </div>
            </div>

            {/* 5 Segmented Progress Bars */}
            <div className="flex items-center gap-1">
              {Array.from({ length: totalRounds }).map((_, i) => {
                const isDone = i < currentRound || (i === currentRound && Boolean(roundFeedback))
                const isCurrent = i === currentRound && !roundFeedback
                return (
                  <div
                    key={i}
                    className={`h-1.5 w-7 rounded-full transition-all duration-300 ${
                      isDone
                        ? 'bg-gradient-to-r from-[#10B981] to-[#34D399]'
                        : isCurrent
                          ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]'
                          : isDark
                            ? 'bg-white/15'
                            : 'bg-slate-200'
                    }`}
                  />
                )
              })}
            </div>
          </div>

          {/* Right: Theme Toggle, Sound, Ganti Misi, Fullscreen */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Ganti ke White Mode (Terang)' : 'Ganti ke Dark Mode (Gelap)'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isDark
                  ? 'border-white/18 bg-white/10 text-amber-200 hover:bg-white/20'
                  : 'border-[#CBD5E1] bg-white text-[#3B5BFF] hover:bg-[#F1F5F9]'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              title={soundMuted ? 'Nyalakan Efek Suara' : 'Matikan Efek Suara'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isDark
                  ? 'border-white/18 bg-white/10 text-white/90 hover:bg-white/20'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9]'
              }`}
            >
              {soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleExitToLobby}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isDark
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[#CBD5E1] bg-white text-[#1A2347] hover:bg-[#F1F5F9]'
              }`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Ganti Misi</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              className={`hidden h-9 w-9 items-center justify-center rounded-xl border transition sm:inline-flex ${
                isDark
                  ? 'border-white/18 bg-white/10 text-white/90 hover:bg-white/20'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9]'
              }`}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* 2-COLUMN SPLIT BODY (Left Frosted Story + Companion Sidebar | Right Question + Choices + Controls) */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT SIDEBAR: KARTU CERITA + LIVING COMPANION MASCOT */}
          <aside
            className={`flex flex-col justify-between rounded-[24px] border p-5 backdrop-blur-md lg:col-span-4 ${
              isDark
                ? 'border-white/18 bg-white/[0.08] shadow-2xl'
                : 'border-white/90 bg-white/88 shadow-[0_12px_32px_rgba(26,35,71,0.08)]'
            }`}
          >
            <div>
              {/* Top Badges Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-gradient-to-r from-[#5B6CFF] to-[#8B5CF6] px-3.5 py-1 text-[11px] font-black tracking-wide text-white shadow-sm">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>KARTU CERITA</span>
                </span>
                <span className="rounded-full border border-amber-200 bg-[#FEF3C7] px-3 py-1 text-[11px] font-extrabold text-[#92400E] shadow-xs">
                  <AppleEmojiText text={variantTag} />
                </span>
              </div>

              {/* Interlocutor & Channel Pills */}
              <div className="mt-3.5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50 px-3 py-1 text-[11px] font-extrabold text-sky-900">
                  <AppleEmoji emoji="👥" />
                  <span>{activeQuestion.interlocutor}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/80 bg-purple-50 px-3 py-1 text-[11px] font-extrabold text-purple-900">
                  <AppleEmoji emoji="💬" />
                  <span>{activeQuestion.channel}</span>
                </span>
              </div>

              {/* Story Inner Glass Box */}
              <div
                className={`mt-4 rounded-2xl border p-4 ${
                  isDark
                    ? 'border-white/15 bg-white/[0.08]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <h2
                  className={`text-sm font-extrabold ${
                    isDark ? 'text-white' : 'text-[#1A2347]'
                  }`}
                >
                  {activeQuestion.goal || 'Situasi Komunikasi'}
                </h2>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isDark ? 'text-sky-100/85' : 'text-[#475569]'
                  }`}
                >
                  {activeQuestion.context_story ||
                    `Pesan diterima melalui ${activeQuestion.channel} dari ${activeQuestion.interlocutor}.`}
                </p>
                {sessionMode === 'riset' && (
                  <div
                    className={`mt-2.5 flex items-center gap-1.5 text-[10px] font-bold ${
                      isDark ? 'text-sky-200/65' : 'text-slate-400'
                    }`}
                  >
                    <span>
                      {selectedArena === 'controlled' ? 'Simulasi Terkontrol' : `Quest ${selectedArena}`}
                    </span>
                    <span>•</span>
                    <span>{effectiveBatchCode}</span>
                  </div>
                )}
              </div>

              {/* Subtle Book Divider */}
              <div className={`my-5 flex items-center gap-3 ${isDark ? 'opacity-45' : 'opacity-65'}`}>
                <div
                  className={`h-px flex-1 bg-gradient-to-r from-transparent to-transparent ${
                    isDark ? 'via-white/50' : 'via-slate-300'
                  }`}
                />
                <BookOpen className={`h-4 w-4 ${isDark ? 'text-white' : 'text-slate-400'}`} />
                <div
                  className={`h-px flex-1 bg-gradient-to-r from-transparent to-transparent ${
                    isDark ? 'via-white/50' : 'via-slate-300'
                  }`}
                />
              </div>
            </div>

            {/* Bottom of Left Card: Customized Geo-Squad Companion + Speech Bubble */}
            <div className="flex items-end gap-3 pt-2">
              <div className="flex h-20 w-16 shrink-0 items-end justify-center overflow-visible">
                <GeoSquadFullBody
                  character={activeAvatar.id}
                  mood={feedbackMood}
                  equipped={equippedCosmetics}
                  size={68}
                  showAura
                  animateFloat
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className={`text-xs font-black ${
                      isDark ? 'text-white' : 'text-[#1A2347]'
                    }`}
                  >
                    {activeAvatar.name}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      isDark
                        ? 'bg-[#2DD4BF]/20 text-[#99F6E4]'
                        : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    {MOOD_LABELS[feedbackMood]?.short || 'Siap!'}
                  </span>
                </div>
                <div
                  className={`rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs leading-snug font-bold shadow-sm ${
                    isDark
                      ? 'bg-white text-[#1A2347]'
                      : 'border border-sky-200 bg-[#EFF6FF] text-[#1A2347]'
                  }`}
                >
                  <AppleEmojiText text={companionBubble} />
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT MAIN INTERACTION STAGE */}
          <section className="flex min-h-0 flex-col justify-between gap-4 lg:col-span-8">
            {/* TOP: MINT LABEL + SLEEK WHITE SPEECH BUBBLE */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeQuestion.scenario_id}-${currentRound}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold shadow-xs ${
                    isDark
                      ? 'bg-gradient-to-r from-[#A7F3D0] to-[#99F6E4] text-[#0F3D3E]'
                      : 'border border-emerald-200 bg-emerald-100 text-emerald-900'
                  }`}
                >
                  <AppleEmoji emoji="💌" />
                  <span>Ada Pesan Masuk Nih! Coba Baca Ya:</span>
                </div>

                <div
                  className={`relative rounded-[22px] border-2 px-6 py-5 text-center text-[#161D3D] sm:px-8 sm:py-6 ${
                    isDark
                      ? 'border-white/80 bg-[#F3F6FF] shadow-[0_14px_34px_rgba(10,16,45,0.3)]'
                      : 'border-white bg-white shadow-[0_12px_30px_rgba(26,35,71,0.09)]'
                  }`}
                >
                  {/* Left-pointing comic speech tail toward Kartu Cerita */}
                  <svg
                    viewBox="0 0 20 26"
                    className="pointer-events-none absolute top-1/2 -left-3.5 hidden h-6 w-4 -translate-y-1/2 lg:block"
                    aria-hidden="true"
                  >
                    <path d="M20 0 L0 13 L20 26 Z" fill={isDark ? '#F3F6FF' : '#FFFFFF'} />
                  </svg>

                  <p className="text-lg leading-relaxed font-semibold tracking-normal text-[#25325C] sm:text-xl lg:text-[23px]">
                    &ldquo;
                    <AppleEmojiText text={activeQuestion.question_text} />
                    &rdquo;
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* MIDDLE: 2 SOFT-GLOW CHOICE CARDS + 3 GLASS REPLY CHIPS OR FEEDBACK */}
            {!roundFeedback ? (
              <div className="flex min-h-0 flex-1 flex-col justify-center gap-3.5">
                {inputMode === 'choice' ? (
                  <>
                    {/* 2 COMPACT TACTILE CHOICE CARDS (Vivid & crisp in both Light & Dark!) */}
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {/* CARD 1: SOPAN & RAMAH */}
                      <motion.button
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.01 }}
                        whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.99 }}
                        onMouseEnter={() => setHoveredChoice('Sopan')}
                        onMouseLeave={() => setHoveredChoice(null)}
                        onFocus={() => setHoveredChoice('Sopan')}
                        onBlur={() => setHoveredChoice(null)}
                        onClick={() => onPickChoice('Sopan')}
                        style={{
                          backgroundImage:
                            'linear-gradient(155deg, #4ADE80 0%, #22C58B 48%, #0D9488 100%)',
                        }}
                        className={`group relative flex min-h-[142px] flex-col items-center justify-center overflow-hidden rounded-[22px] border border-white/40 px-5 py-4 text-center text-white shadow-[0_12px_24px_rgba(13,148,136,0.26)] transition ${
                          selectedPerception === 'Sopan'
                            ? 'ring-4 ring-[#FDE047] shadow-[0_0_28px_rgba(250,204,21,0.48)]'
                            : 'hover:brightness-105'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-6 -left-6 h-20 w-20 rounded-full bg-white/15"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-5 -bottom-5 h-20 w-20 rounded-full bg-white/12"
                        />

                        <span
                          className={`allo-tnum absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black transition ${
                            selectedPerception === 'Sopan'
                              ? 'bg-[#FDE047] text-[#161D3D] shadow-md'
                              : 'border border-white/35 bg-white/15 text-white'
                          }`}
                        >
                          {selectedPerception === 'Sopan' ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : '1'}
                        </span>

                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/25 text-2xl shadow-inner ring-2 ring-white/35 transition-transform duration-300 group-hover:scale-110">
                          <AppleEmoji emoji="😊" />
                        </div>
                        <span className="text-lg font-bold tracking-normal sm:text-xl">
                          Sopan &amp; Ramah!
                        </span>
                        <span className="mt-0.5 text-xs font-medium text-white/90">
                          Enak dibaca, sopan, dan bikin hati adem
                        </span>
                      </motion.button>

                      {/* CARD 2: KURANG SOPAN / KETUS */}
                      <motion.button
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.01 }}
                        whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.99 }}
                        onMouseEnter={() => setHoveredChoice('Tidak Sopan')}
                        onMouseLeave={() => setHoveredChoice(null)}
                        onFocus={() => setHoveredChoice('Tidak Sopan')}
                        onBlur={() => setHoveredChoice(null)}
                        onClick={() => onPickChoice('Tidak Sopan')}
                        style={{
                          backgroundImage:
                            'linear-gradient(155deg, #FF7B7B 0%, #F4516C 48%, #E11D48 100%)',
                        }}
                        className={`group relative flex min-h-[142px] flex-col items-center justify-center overflow-hidden rounded-[22px] border border-white/40 px-5 py-4 text-center text-white shadow-[0_12px_24px_rgba(225,29,72,0.26)] transition ${
                          selectedPerception === 'Tidak Sopan'
                            ? 'ring-4 ring-[#FDE047] shadow-[0_0_28px_rgba(250,204,21,0.48)]'
                            : 'hover:brightness-105'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-6 -left-6 h-20 w-20 rounded-full bg-white/15"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-5 -bottom-5 h-20 w-20 rounded-full bg-white/12"
                        />

                        <span
                          className={`allo-tnum absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black transition ${
                            selectedPerception === 'Tidak Sopan'
                              ? 'bg-[#FDE047] text-[#161D3D] shadow-md'
                              : 'border border-white/35 bg-white/15 text-white'
                          }`}
                        >
                          {selectedPerception === 'Tidak Sopan' ? (
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          ) : (
                            '2'
                          )}
                        </span>

                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/25 text-2xl shadow-inner ring-2 ring-white/35 transition-transform duration-300 group-hover:scale-110">
                          <AppleEmoji emoji="😠" />
                        </div>
                        <span className="text-lg font-bold tracking-normal sm:text-xl">
                          Kurang Sopan / Ketus!
                        </span>
                        <span className="mt-0.5 text-xs font-medium text-white/90">
                          Terasa nyindir, ngegas, atau bisa bikin tersinggung
                        </span>
                      </motion.button>
                    </div>

                    {/* 3 SLEEK REPLY OPTION CARDS (Adaptive White / Frosted Glass) */}
                    {activeQuestion.reply_options && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {activeQuestion.reply_options.map((opt, idx) => {
                          const active = selectedReplyOption?.id === opt.id
                          const chipEmojis = ['🛡️', '🤝', '⚡']
                          const isSopanOpt = opt.perception === 'Sopan'
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                playGameTone('pop', soundMuted)
                                handleSelectReplyOption(opt)
                              }}
                              className={`rounded-2xl border p-3.5 text-left backdrop-blur-md transition ${
                                active
                                  ? isDark
                                    ? 'border-[#34D399] bg-white/20 ring-2 ring-[#34D399]/60 shadow-lg'
                                    : 'border-[#10B981] bg-white ring-2 ring-[#34D399]/50 shadow-md'
                                  : isDark
                                    ? 'border-white/16 bg-white/[0.09] hover:border-white/30 hover:bg-white/[0.14]'
                                    : 'border-white/90 bg-white/85 shadow-xs hover:border-[#3B5BFF]/45 hover:bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                                    isDark ? 'text-white' : 'text-[#1A2347]'
                                  }`}
                                >
                                  <AppleEmoji emoji={chipEmojis[idx % 3]} />
                                  <span className="truncate">{opt.label}</span>
                                </span>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white ${
                                    isSopanOpt ? 'bg-emerald-500' : 'bg-rose-500'
                                  }`}
                                >
                                  {opt.perception}
                                </span>
                              </div>
                              <p
                                className={`mt-1.5 line-clamp-2 text-[11px] leading-snug ${
                                  isDark ? 'text-sky-100/85' : 'text-[#475569]'
                                }`}
                              >
                                &ldquo;<AppleEmojiText text={opt.text} />&rdquo;
                              </p>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  /* FREE-TEXT RESPONSE MODE */
                  <div
                    className={`flex flex-1 flex-col justify-center rounded-[24px] border p-5 backdrop-blur-md ${
                      isDark
                        ? 'border-white/20 bg-white/[0.10]'
                        : 'border-white/90 bg-white/90 shadow-md'
                    }`}
                  >
                    <label
                      htmlFor="arena-free-text"
                      className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                        isDark ? 'text-[#99F6E4]' : 'text-[#3B5BFF]'
                      }`}
                    >
                      <AppleEmoji emoji="✏️" />
                      <span>Tulis Balasan Versi Kamu Sendiri (Akan Dianalisis AI)</span>
                    </label>
                    <textarea
                      id="arena-free-text"
                      rows={4}
                      maxLength={280}
                      value={freeTextReply}
                      onChange={(e) => setFreeTextReply(e.target.value)}
                      placeholder={`Coba tulis cara kamu membalas ${activeQuestion.interlocutor} dengan asik...`}
                      className={`mt-2.5 w-full rounded-2xl border p-4 text-sm font-semibold focus:outline-none sm:text-base ${
                        isDark
                          ? 'border-white/25 bg-[#161D45]/75 text-white placeholder:text-sky-200/45 focus:border-[#34D399]'
                          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#1A2347] placeholder:text-slate-400 focus:border-[#3B5BFF]'
                      }`}
                    />
                  </div>
                )}

                {/* Collapsible Optional Rationale Box */}
                {showRationaleBox && (
                  <div
                    className={`rounded-xl border px-4 py-2.5 backdrop-blur-md ${
                      isDark
                        ? 'border-amber-300/45 bg-white/[0.12]'
                        : 'border-amber-300 bg-white/95 shadow-xs'
                    }`}
                  >
                    <input
                      type="text"
                      maxLength={180}
                      value={rationaleNote}
                      onChange={(e) => setRationaleNote(e.target.value)}
                      placeholder="Tulis alasan singkatmu di sini (opsional untuk riset)..."
                      className={`w-full bg-transparent text-xs font-semibold focus:outline-none ${
                        isDark
                          ? 'text-white placeholder:text-sky-100/55'
                          : 'text-[#1A2347] placeholder:text-slate-400'
                      }`}
                    />
                  </div>
                )}
              </div>
            ) : (
              /* CELEBRATORY FEEDBACK PANEL (Adaptive Light & Dark Glass) */
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-[24px] border p-6 backdrop-blur-md ${
                  isDark
                    ? 'border-white/25 bg-white/[0.12] shadow-2xl'
                    : 'border-white/90 bg-white/92 shadow-[0_14px_34px_rgba(26,35,71,0.1)]'
                }`}
              >
                {roundFeedback.isCorrect && !prefersReducedMotion && (
                  <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center overflow-hidden">
                    {CONFETTI_PIECES.map((c, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ y: -8, x: 0, opacity: 1, rotate: 0 }}
                        animate={{ y: 46, x: c.x, opacity: 0, rotate: c.rot }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                        style={{ backgroundColor: c.color }}
                        className="mx-1 h-2.5 w-2.5 rounded-sm"
                      />
                    ))}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-black text-white shadow-sm ${
                        roundFeedback.isCorrect
                          ? 'bg-gradient-to-r from-[#34D399] to-[#0D9488]'
                          : 'bg-gradient-to-r from-[#5B6CFF] to-[#8B5CF6]'
                      }`}
                    >
                      <AppleEmoji emoji={roundFeedback.isCorrect ? '🎉' : '💡'} />
                      <span>
                        {roundFeedback.isCorrect
                          ? 'KEREN BANGET! Tebakanmu Pas!'
                          : 'WAH, MENARIK! Yuk Baca Tipsnya!'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {roundFeedback.isCorrect && (
                        <span
                          className={`allo-tnum inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                            isDark
                              ? 'bg-amber-400/25 text-[#FDE68A]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <Sparkles
                            className={`h-3.5 w-3.5 ${isDark ? 'text-[#FDE047]' : 'text-amber-500'}`}
                          />
                          +Koin &amp; Streak!
                        </span>
                      )}
                      <span
                        className={`allo-tnum rounded-full border px-3 py-1 text-xs font-extrabold ${
                          isDark
                            ? 'border-white/20 bg-white/12 text-white'
                            : 'border-indigo-200 bg-indigo-50 text-indigo-900'
                        }`}
                      >
                        [{roundFeedback.categoryMeta.code}] {roundFeedback.categoryMeta.category_name}
                      </span>
                      <span
                        className={`allo-tnum inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          isDark
                            ? 'bg-white/10 text-sky-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {(roundFeedback.record.response_time_ms / 1000).toFixed(1)} dtk
                      </span>
                    </div>
                  </div>

                  {roundFeedback.companionDialogue && (
                    <div
                      className={`mt-4 rounded-2xl border px-4 py-3 text-xs font-bold sm:text-sm ${
                        isDark
                          ? 'border-[#34D399]/35 bg-[#34D399]/15 text-white'
                          : 'border-teal-200 bg-teal-50 text-teal-950'
                      }`}
                    >
                      <span className={isDark ? 'text-[#6EE7B7]' : 'text-teal-700'}>
                        {activeAvatar.name} bilang:
                      </span>{' '}
                      &ldquo;
                      <AppleEmojiText text={roundFeedback.companionDialogue} />
                      &rdquo;
                    </div>
                  )}

                  <div
                    className={`mt-4 flex items-start gap-2.5 text-sm leading-relaxed sm:text-base ${
                      isDark ? 'text-sky-100' : 'text-[#334155]'
                    }`}
                  >
                    <Lightbulb
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        isDark ? 'text-[#FDE047]' : 'text-amber-500'
                      }`}
                    />
                    <p>
                      <AppleEmojiText text={roundFeedback.insight} />
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
                    isDark ? 'border-white/15' : 'border-slate-200'
                  }`}
                >
                  <span
                    className={`allo-tnum text-xs font-semibold ${
                      isDark ? 'text-sky-200/80' : 'text-slate-500'
                    }`}
                  >
                    Keyakinan AI: {roundFeedback.record.confidence_score}%
                  </span>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      playGameTone('pop', soundMuted)
                      handleNextRound()
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#34D399] to-[#10B981] px-6 py-2.5 text-sm font-black text-white shadow-lg transition hover:brightness-105 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menyiapkan Hadiah...
                      </>
                    ) : currentRound + 1 < totalRounds ? (
                      <>
                        Lanjut Soal {currentRound + 2}
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Lihat Kartu Hadiah
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* BOTTOM ACTION & MODE BAR (Aligned cleanly under Right Stage!) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {!roundFeedback ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playGameTone('pop', soundMuted)
                      setInputMode('choice')
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold backdrop-blur-md transition ${
                      inputMode === 'choice'
                        ? isDark
                          ? 'border-[#34D399] bg-[#34D399]/20 text-white shadow-[0_0_16px_rgba(52,211,153,0.3)]'
                          : 'border-[#10B981] bg-emerald-50 text-emerald-900 shadow-xs'
                        : isDark
                          ? 'border-white/18 bg-white/[0.08] text-white/85 hover:bg-white/15'
                          : 'border-[#CBD5E1] bg-white/85 text-[#334155] hover:bg-white'
                    }`}
                  >
                    <Gamepad2
                      className={`h-3.5 w-3.5 ${isDark ? 'text-[#6EE7B7]' : 'text-emerald-600'}`}
                    />
                    Pilih Kartu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playGameTone('pop', soundMuted)
                      setInputMode('free_text')
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold backdrop-blur-md transition ${
                      inputMode === 'free_text'
                        ? isDark
                          ? 'border-fuchsia-400 bg-fuchsia-500/25 text-white shadow-[0_0_16px_rgba(232,121,249,0.3)]'
                          : 'border-fuchsia-400 bg-fuchsia-50 text-fuchsia-900 shadow-xs'
                        : isDark
                          ? 'border-white/18 bg-white/[0.08] text-white/85 hover:bg-white/15'
                          : 'border-[#CBD5E1] bg-white/85 text-[#334155] hover:bg-white'
                    }`}
                  >
                    <PenLine
                      className={`h-3.5 w-3.5 ${isDark ? 'text-fuchsia-300' : 'text-fuchsia-600'}`}
                    />
                    Tulis Sendiri
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playGameTone('pop', soundMuted)
                      setShowRationaleBox((v) => !v)
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold backdrop-blur-md transition ${
                      showRationaleBox || rationaleNote
                        ? isDark
                          ? 'border-amber-300 bg-amber-400/20 text-white'
                          : 'border-amber-400 bg-amber-50 text-amber-900 shadow-xs'
                        : isDark
                          ? 'border-white/18 bg-white/[0.08] text-white/85 hover:bg-white/15'
                          : 'border-[#CBD5E1] bg-white/85 text-[#334155] hover:bg-white'
                    }`}
                  >
                    <StickyNote
                      className={`h-3.5 w-3.5 ${isDark ? 'text-amber-300' : 'text-amber-600'}`}
                    />
                    Catatan
                  </button>
                </div>
              ) : (
                <span
                  className={`text-xs font-semibold ${
                    isDark ? 'text-sky-200/80' : 'text-slate-600'
                  }`}
                >
                  Tekan{' '}
                  <kbd
                    className={`rounded-md px-1.5 py-0.5 ${
                      isDark ? 'bg-white/15 text-white' : 'bg-white text-[#1A2347] ring-1 ring-slate-300'
                    }`}
                  >
                    Enter
                  </kbd>{' '}
                  untuk lanjut
                </span>
              )}

              {!roundFeedback && (
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={handleSubmitRound}
                  className={`ml-auto inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-black transition active:scale-[0.99] ${
                    canSubmit
                      ? 'bg-gradient-to-r from-[#34D399] to-[#10B981] text-white shadow-[0_8px_22px_rgba(16,185,129,0.38)] hover:brightness-105'
                      : isDark
                        ? 'cursor-not-allowed bg-white/15 text-white/45'
                        : 'cursor-not-allowed bg-slate-200 text-slate-400'
                  }`}
                >
                  {evaluatingRound ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengecek...
                    </>
                  ) : (
                    <>
                      <span>Kirim Jawaban!</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
