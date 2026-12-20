import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Gamepad2,
  KeyRound,
  Loader2,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  User,
  Users,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import GeoSquadAvatar, { GEO_SQUAD_MEMBERS } from '../components/GeoSquadAvatar.jsx'
import GeoSquadFullBody from '../components/GeoSquadFullBody.jsx'
import ClassroomLeaderboard from '../components/ClassroomLeaderboard.jsx'
import { AppleEmojiText } from '../components/AppleEmoji.jsx'
import {
  DEFAULT_EQUIPPED,
  awardQuestCoins,
  loadGamificationState,
  saveGamificationState,
} from '../data/avatarCosmetics.js'
import { API_BASE_URL } from '../data/samples.js'

const COUNTDOWN_STEPS = [
  { value: '3', label: 'Siap-siap ya...', color: 'from-[#3B5BFF] to-[#6F6EFF]' },
  { value: '2', label: 'Fokus baca soalnya...', color: 'from-[#F59E0B] to-[#F97316]' },
  { value: '1', label: 'Hampir mulai!', color: 'from-[#EC4899] to-[#A855F7]' },
  { value: 'MULAI!', label: 'Semangat bermain!', color: 'from-[#10B981] to-[#1CE3C8]' },
]

export default function StudentJoinGamePage() {
  const [searchParams] = useSearchParams()
  const initialPin = (searchParams.get('pin') || '').replace(/\D/g, '').slice(0, 6)

  // Phases: 'enter_pin' | 'enter_name' | 'lobby' | 'countdown' | 'playing' | 'recap'
  const [phase, setPhase] = useState('enter_pin')
  const [pinInput, setPinInput] = useState(initialPin)
  const [displayName, setDisplayName] = useState('')
  const [selectedCharacterId, setSelectedCharacterId] = useState('sapa')

  const [gamificationState, setGamificationState] = useState(() => loadGamificationState())
  const equippedCosmetics = gamificationState?.equipped || DEFAULT_EQUIPPED

  const [room, setRoom] = useState(null)
  const [playerToken, setPlayerToken] = useState(null)
  const [myParticipant, setMyParticipant] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Countdown state
  const [countdownIdx, setCountdownIdx] = useState(0)

  // Playing state
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answering, setAnswering] = useState(false)
  const [lastFeedback, setLastFeedback] = useState(null)
  const [coinsAwarded, setCoinsAwarded] = useState(null)
  const questionShownAtRef = useRef(Date.now())

  const fetchRoomState = useCallback(async (pinToFetch) => {
    if (!pinToFetch) return null
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${pinToFetch}`)
      if (!res.ok) return null
      const data = await res.json()
      setRoom(data)
      return data
    } catch {
      return null
    }
  }, [])

  // Auto-verify PIN if passed via ?pin= query string
  useEffect(() => {
    if (!initialPin || initialPin.length < 4) return
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${initialPin}`)
        const data = await res.json()
        if (!active) return
        if (res.ok && data.status === 'waiting') {
          setRoom(data)
          setPhase('enter_name')
        } else if (res.ok && data.status !== 'waiting') {
          setError(
            data.status === 'active'
              ? 'Game dengan PIN ini sudah dimulai oleh Guru.'
              : 'Game dengan PIN ini sudah selesai.',
          )
        }
      } catch {
        // user can submit manually
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [initialPin])

  // Poll room state during lobby, playing, and recap
  useEffect(() => {
    if (!room?.pin) return undefined
    if (!['lobby', 'playing', 'recap'].includes(phase)) return undefined
    if (phase === 'recap' && room.status === 'finished') return undefined

    const intervalMs = phase === 'lobby' ? 1500 : 2500
    const timer = setInterval(async () => {
      const updated = await fetchRoomState(room.pin)
      if (!updated) return

      if (phase === 'lobby' && updated.status === 'active') {
        setCountdownIdx(0)
        setPhase('countdown')
      } else if (phase === 'playing' && updated.status === 'finished') {
        setPhase('recap')
      }
    }, intervalMs)

    return () => clearInterval(timer)
  }, [room?.pin, room?.status, phase, fetchRoomState])

  // Countdown 3 -> 2 -> 1 -> MULAI! -> playing
  useEffect(() => {
    if (phase !== 'countdown') return undefined
    if (countdownIdx < COUNTDOWN_STEPS.length - 1) {
      const t = setTimeout(() => setCountdownIdx((i) => i + 1), 900)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      questionShownAtRef.current = Date.now()
      setPhase('playing')
    }, 750)
    return () => clearTimeout(t)
  }, [phase, countdownIdx])

  // Award ASIK! coins once student reaches recap
  useEffect(() => {
    if (phase !== 'recap' || coinsAwarded !== null || !myParticipant) return
    const reward = awardQuestCoins(gamificationState, {
      alignedCount: myParticipant.aligned_count || 0,
      maxStreak: myParticipant.aligned_count || 0,
    })
    saveGamificationState(reward.state)
    setGamificationState(reward.state)
    setCoinsAwarded(reward.earned)
  }, [phase, coinsAwarded, myParticipant, gamificationState])

  const handleCheckPin = async (e) => {
    e.preventDefault()
    const cleanPin = pinInput.replace(/\s+/g, '').trim()
    if (cleanPin.length < 4) {
      setError('Masukkan PIN 6 digit dari Guru ya!')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${cleanPin}`)
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'PIN tidak ditemukan.')
      }
      if (data.status === 'active') {
        throw new Error('Yah, game ini sudah dimulai oleh Guru. Minta PIN baru ya!')
      }
      if (data.status === 'finished') {
        throw new Error('Game ini sudah selesai. Minta PIN baru ke Guru ya!')
      }
      setRoom(data)
      setPhase('enter_name')
    } catch (err) {
      setError(err.message || 'Gagal mengecek PIN. Pastikan server aktif.')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinLobby = async (e) => {
    e.preventDefault()
    const cleanName = displayName.trim()
    if (!cleanName) {
      setError('Tulis nama kamu dulu ya!')
      return
    }
    if (!room?.pin) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${room.pin}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: cleanName,
          character_id: selectedCharacterId,
          cosmetics: equippedCosmetics,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Gagal masuk ke Ruang Tunggu.')
      }
      setPlayerToken(data.player_token)
      setMyParticipant(data.participant)
      setRoom(data.room)
      setPhase('lobby')
    } catch (err) {
      setError(err.message || 'Gagal bergabung ke Ruang Tunggu.')
    } finally {
      setLoading(false)
    }
  }

  const currentQuestion = room?.questions?.[currentIdx] || null

  const handleAnswer = async (choice) => {
    if (!currentQuestion || !playerToken || !room?.pin || answering || lastFeedback) return
    setAnswering(true)
    setError(null)
    const elapsedMs = Math.max(400, Date.now() - questionShownAtRef.current)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${room.pin}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_token: playerToken,
          question_id: currentQuestion.id,
          user_choice: choice,
          response_time_ms: elapsedMs,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Gagal mengirim jawaban.')
      }
      setMyParticipant(data.participant)
      setLastFeedback({
        choice,
        pointsEarned: data.points_earned,
        comparison: data.comparison,
        isFinished: data.is_finished,
      })
      fetchRoomState(room.pin)
    } catch (err) {
      setError(err.message || 'Gagal mengirim jawaban.')
    } finally {
      setAnswering(false)
    }
  }

  const handleNextQuestion = () => {
    if (!lastFeedback) return
    if (lastFeedback.isFinished || currentIdx + 1 >= (room?.questions?.length || 0)) {
      setLastFeedback(null)
      setPhase('recap')
      fetchRoomState(room?.pin)
      return
    }
    setLastFeedback(null)
    setCurrentIdx((i) => i + 1)
    questionShownAtRef.current = Date.now()
  }

  const handleResetToPin = () => {
    setPhase('enter_pin')
    setRoom(null)
    setPlayerToken(null)
    setMyParticipant(null)
    setCurrentIdx(0)
    setLastFeedback(null)
    setCoinsAwarded(null)
    setError(null)
    setPinInput('')
  }

  // Keep myParticipant synced with latest room data for rank/recap
  const liveMe = useMemo(() => {
    if (!room?.participants || !myParticipant) return myParticipant
    return room.participants.find((p) => p.id === myParticipant.id) || myParticipant
  }, [room?.participants, myParticipant])

  return (
    <div className="bg-micro-grid min-h-screen text-[#1A2347] dark:text-[#F7FCFF]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
        {error && (
          <div
            role="alert"
            className="mx-auto mb-6 flex max-w-xl items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ───────── PHASE 1: INPUT PIN ───────── */}
        {phase === 'enter_pin' && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel mx-auto max-w-lg rounded-3xl p-7 text-center sm:p-9"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#3B5BFF] text-white shadow-lg shadow-[#3B5BFF]/25">
              <KeyRound className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-black sm:text-3xl">Gabung Game Kelas!</h1>
            <p className="mt-2 text-sm font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              Masukkan <strong>PIN 6 angka</strong> yang diberikan oleh Guru untuk masuk ke permainan.
            </p>

            <form onSubmit={handleCheckPin} className="mt-6 space-y-4">
              <input
                type="text"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/[^\d\s]/g, '').slice(0, 7))}
                placeholder="123456"
                autoFocus
                className="w-full rounded-2xl border-2 border-[#D6E5F2] bg-white px-4 py-4 text-center font-mono text-3xl font-black tracking-[0.28em] text-[#3B5BFF] outline-none transition focus:border-[#3B5BFF] focus:ring-4 focus:ring-[#3B5BFF]/15 dark:border-white/15 dark:bg-[#141B38] dark:text-[#1CE3C8] dark:focus:border-[#1CE3C8]"
              />

              <button
                type="submit"
                disabled={loading || pinInput.replace(/\s/g, '').length < 4}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3B5BFF] px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-[#3B5BFF]/25 transition hover:bg-[#2F4CE0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Mencari Ruangan...
                  </>
                ) : (
                  <>
                    Lanjut
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-[#D6E5F2] pt-4 text-xs text-[#4B587C] dark:border-white/10 dark:text-[#B8C5E6]">
              Ingin bermain sendiri tanpa PIN?{' '}
              <Link to="/quest" className="font-extrabold text-[#3B5BFF] hover:underline dark:text-[#1CE3C8]">
                Buka Mode Latihan Mandiri
              </Link>
            </div>
          </motion.section>
        )}

        {/* ───────── PHASE 2: INPUT NAMA & PILIH MASKOT ───────── */}
        {phase === 'enter_name' && room && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel mx-auto max-w-2xl rounded-3xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E5F2] pb-4 dark:border-white/10">
              <div>
                <span className="rounded-full bg-[#3B5BFF]/10 px-3 py-1 font-mono text-xs font-extrabold text-[#3B5BFF] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]">
                  PIN {room.pin}
                </span>
                <h1 className="mt-2 text-2xl font-black">{room.title}</h1>
                <p className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                  Guru: {room.host_name} • {room.question_count} Soal Seru
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPhase('enter_pin')
                  setError(null)
                }}
                className="rounded-xl border border-[#D6E5F2] px-3 py-1.5 text-xs font-bold text-[#4B587C] hover:bg-[#EEF6FB] dark:border-white/15 dark:text-[#B8C5E6] dark:hover:bg-white/10"
              >
                Ganti PIN
              </button>
            </div>

            <form onSubmit={handleJoinLobby} className="mt-6 space-y-6">
              {/* Preview & Name */}
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="flex shrink-0 flex-col items-center rounded-3xl border border-[#D6E5F2] bg-gradient-to-b from-[#EEF6FB] to-white px-5 py-3 dark:border-white/10 dark:from-[#1B254A] dark:to-[#141B38]">
                  <GeoSquadFullBody
                    character={selectedCharacterId}
                    mood="happy"
                    cosmetics={equippedCosmetics}
                    size={112}
                    animateFloat
                    showAura
                  />
                  <span className="mt-1 text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
                    Avatarmu
                  </span>
                </div>

                <div className="w-full flex-1 space-y-3">
                  <label className="flex items-center gap-1.5 text-sm font-extrabold">
                    <User className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                    Siapa Nama Kamu?
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Contoh: Budi, Siti, Raka..."
                    maxLength={40}
                    autoFocus
                    className="w-full rounded-2xl border-2 border-[#D6E5F2] bg-white px-4 py-3.5 text-lg font-extrabold text-[#1A2347] outline-none transition focus:border-[#3B5BFF] focus:ring-4 focus:ring-[#3B5BFF]/15 dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                  />
                  <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                    Kostum &amp; Aura yang sudah kamu pakai di Quest otomatis ikut tampil di Lobby!
                  </p>
                </div>
              </div>

              {/* Quick Mascot Picker */}
              <div>
                <div className="mb-2.5 text-sm font-extrabold">Pilih Maskot Geo-Squad Kamu</div>
                <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                  {GEO_SQUAD_MEMBERS.map((m) => {
                    const selected = selectedCharacterId === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedCharacterId(m.id)}
                        className={`flex flex-col items-center rounded-2xl border-2 p-2 transition ${
                          selected
                            ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 shadow-sm dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/15'
                            : 'border-[#D6E5F2] bg-white/85 hover:border-[#3B5BFF]/40 dark:border-white/10 dark:bg-[#141B38]/85'
                        }`}
                      >
                        <GeoSquadAvatar character={m.id} mood="happy" size={48} />
                        <span className="mt-1 truncate text-[11px] font-bold">{m.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !displayName.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Masuk ke Ruang Tunggu...
                  </>
                ) : (
                  <>
                    <Gamepad2 className="h-5 w-5" />
                    Masuk ke Ruang Tunggu (Lobby)
                  </>
                )}
              </button>
            </form>
          </motion.section>
        )}

        {/* ───────── PHASE 3: LOBBY (RUANG TUNGGU) ───────── */}
        {phase === 'lobby' && room && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="glass-panel rounded-3xl p-6 text-center sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-4 py-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                <Clock className="h-4 w-4 animate-spin" style={{ animationDuration: '5s' }} />
                Menunggu Guru menekan tombol Mulai...
              </span>
              <h1 className="mt-3 text-2xl font-black sm:text-3xl">{room.title}</h1>
              <p className="mt-1 text-sm font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                PIN <span className="font-mono font-extrabold text-[#3B5BFF] dark:text-[#1CE3C8]">{room.pin}</span> •{' '}
                {room.participant_count} teman sudah bergabung di Ruang Tunggu!
              </p>

              {/* Avatar Grid of everyone in Lobby */}
              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {room.participants.map((p) => {
                  const isMe = myParticipant && p.id === myParticipant.id
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`relative flex flex-col items-center rounded-2xl border-2 p-3.5 shadow-sm ${
                        isMe
                          ? 'border-[#3B5BFF] bg-[#3B5BFF]/8 dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12'
                          : 'border-[#D6E5F2] bg-white/90 dark:border-white/10 dark:bg-[#141B38]'
                      }`}
                    >
                      {isMe && (
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#3B5BFF] px-2 py-0.5 text-[10px] font-extrabold text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
                          Kamu
                        </span>
                      )}
                      <GeoSquadFullBody
                        character={p.character_id || 'sapa'}
                        mood="happy"
                        cosmetics={p.cosmetics || {}}
                        size={88}
                        animateFloat
                        showAura
                      />
                      <div className="mt-2 w-full truncate text-sm font-extrabold">{p.display_name}</div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.section>
        )}

        {/* ───────── PHASE 4: COUNTDOWN 3, 2, 1, MULAI! ───────── */}
        {phase === 'countdown' && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={countdownIdx}
                initial={{ opacity: 0, scale: 0.45, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 1.5 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="flex flex-col items-center"
              >
                <div
                  className={`flex h-44 w-44 items-center justify-center rounded-[2.5rem] bg-gradient-to-br ${COUNTDOWN_STEPS[countdownIdx].color} text-white shadow-2xl sm:h-52 sm:w-52`}
                >
                  <span className={COUNTDOWN_STEPS[countdownIdx].value.length > 2 ? 'text-4xl font-black tracking-wide sm:text-5xl' : 'text-7xl font-black sm:text-8xl'}>
                    {COUNTDOWN_STEPS[countdownIdx].value}
                  </span>
                </div>
                <p className="mt-6 text-xl font-extrabold text-[#1A2347] dark:text-[#F7FCFF]">
                  {COUNTDOWN_STEPS[countdownIdx].label}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ───────── PHASE 5: PLAYING (SELF-PACED QUIZ ARENA) ───────── */}
        {phase === 'playing' && room && currentQuestion && (
          <motion.section
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel mx-auto max-w-2xl rounded-3xl p-6 sm:p-8"
          >
            {/* Progress & Score bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-[#3B5BFF] px-3 py-1 text-xs font-extrabold text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
                  Soal {currentIdx + 1} / {room.questions.length}
                </span>
                <span className="rounded-xl bg-[#EEF6FB] px-3 py-1 text-xs font-bold text-[#4B587C] dark:bg-white/10 dark:text-[#B8C5E6]">
                  {currentQuestion.category === 'emoji' ? 'Tantangan Emoji' : 'Tantangan Caps Lock'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-amber-400/20 px-3 py-1 text-sm font-black text-amber-700 dark:text-amber-300">
                <Sparkles className="h-4 w-4" />
                {myParticipant?.score || 0} Poin
              </div>
            </div>

            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EEF6FB] dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B5BFF] to-[#1CE3C8] transition-all duration-300"
                style={{ width: `${Math.round(((currentIdx + (lastFeedback ? 1 : 0)) / Math.max(1, room.questions.length)) * 100)}%` }}
              />
            </div>

            {/* Question Prompt Bubble */}
            <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row">
              <div className="shrink-0">
                <GeoSquadFullBody
                  character={selectedCharacterId}
                  mood={lastFeedback ? 'happy' : 'calm'}
                  cosmetics={equippedCosmetics}
                  size={104}
                  animateFloat
                  showAura
                />
              </div>
              <div className="flex-1 rounded-3xl border-2 border-[#D6E5F2] bg-white p-5 shadow-sm dark:border-white/15 dark:bg-[#141B38]">
                <div className="text-xs font-bold uppercase tracking-wide text-[#4B587C] dark:text-[#B8C5E6]">
                  Menurutmu, pesan ini termasuk...
                </div>
                <p className="mt-2 text-lg font-extrabold leading-relaxed sm:text-xl">
                  “<AppleEmojiText text={currentQuestion.question_text} />”
                </p>
              </div>
            </div>

            {/* Answer Buttons */}
            {!lastFeedback ? (
              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={answering}
                  onClick={() => handleAnswer('Sopan')}
                  className="flex items-center justify-center gap-3 rounded-2xl border-2 border-emerald-400/50 bg-emerald-500 px-6 py-5 text-lg font-black text-white shadow-lg shadow-emerald-500/20 transition hover:scale-[1.02] hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-60"
                >
                  <ThumbsUp className="h-6 w-6" />
                  Sopan
                </button>
                <button
                  type="button"
                  disabled={answering}
                  onClick={() => handleAnswer('Tidak Sopan')}
                  className="flex items-center justify-center gap-3 rounded-2xl border-2 border-rose-400/50 bg-rose-500 px-6 py-5 text-lg font-black text-white shadow-lg shadow-rose-500/20 transition hover:scale-[1.02] hover:bg-rose-600 active:scale-[0.98] disabled:opacity-60"
                >
                  <ThumbsDown className="h-6 w-6" />
                  Tidak Sopan
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-4 rounded-2xl border border-[#3B5BFF]/25 bg-[#3B5BFF]/6 p-5 dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/10"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-base font-extrabold">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span>
                      Jawabanmu: <strong>{lastFeedback.choice}</strong>
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-[#1A2347]">
                    +{lastFeedback.pointsEarned} Poin!
                  </span>
                </div>

                {lastFeedback.comparison && (
                  <p className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Mayoritas peserta memilih <strong>{lastFeedback.comparison.majority_choice}</strong> (
                    {lastFeedback.comparison.sopan_percent}% Sopan • {lastFeedback.comparison.tidak_sopan_percent}% Tidak Sopan).
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3B5BFF] px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#2F4CE0]"
                >
                  {lastFeedback.isFinished || currentIdx + 1 >= room.questions.length
                    ? 'Lihat Hasil & Rekap!'
                    : 'Soal Berikutnya'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </motion.section>
        )}

        {/* ───────── PHASE 6: RECAP & CONDITIONAL LEADERBOARD ───────── */}
        {phase === 'recap' && room && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Personal Celebration Card */}
            <div className="glass-panel rounded-3xl p-6 text-center sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                <Trophy className="h-4 w-4" />
                Hebat! Kamu Menyelesaikan Kuis!
              </div>

              <div className="my-3 flex justify-center">
                <GeoSquadFullBody
                  character={selectedCharacterId}
                  mood="happy"
                  cosmetics={equippedCosmetics}
                  size={128}
                  animateFloat
                  showAura
                />
              </div>

              <h1 className="text-2xl font-black sm:text-3xl">{liveMe?.display_name || displayName}</h1>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                <span className="rounded-2xl bg-[#3B5BFF]/10 px-4 py-2 text-lg font-black text-[#3B5BFF] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]">
                  {liveMe?.score || 0} Poin
                </span>
                <span className="rounded-2xl bg-[#EEF6FB] px-4 py-2 text-sm font-extrabold text-[#4B587C] dark:bg-white/10 dark:text-[#B8C5E6]">
                  {liveMe?.aligned_count || 0}/{room.question_count} Selaras
                </span>
                {coinsAwarded > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400/20 px-4 py-2 text-sm font-black text-amber-700 dark:text-amber-300">
                    <Coins className="h-4 w-4" />
                    +{coinsAwarded} Koin ASIK!
                  </span>
                )}
              </div>

              {room.status !== 'finished' && room.participant_count > 1 && (
                <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                  <Users className="h-3.5 w-3.5" />
                  Menunggu teman lain selesai — papan peringkat di bawah terus diperbarui!
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetToPin}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#3B5BFF] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#2F4CE0]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Gabung Game Lain
                </button>
                <Link
                  to="/quest"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#D6E5F2] bg-white px-5 py-3 text-sm font-extrabold text-[#1A2347] transition hover:bg-[#EEF6FB] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                >
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Belanja Aura &amp; Kostum
                </Link>
              </div>
            </div>

            {/* Conditional Leaderboard: ONLY rendered if participants > 1 */}
            {room.show_leaderboard && (
              <div className="glass-panel rounded-3xl p-6 sm:p-7">
                <ClassroomLeaderboard
                  participants={room.participants}
                  questionCount={room.question_count}
                  highlightParticipantId={liveMe?.id}
                />
              </div>
            )}
          </motion.section>
        )}
      </main>
    </div>
  )
}
