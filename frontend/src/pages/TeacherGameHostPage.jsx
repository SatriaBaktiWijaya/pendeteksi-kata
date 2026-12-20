import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flag,
  Gamepad2,
  Link2,
  Loader2,
  Play,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import GeoSquadFullBody from '../components/GeoSquadFullBody.jsx'
import ClassroomLeaderboard from '../components/ClassroomLeaderboard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { API_BASE_URL } from '../data/samples.js'

const CATEGORY_OPTIONS = [
  { id: 'mixed', label: 'Campuran (Emoji + Caps Lock)', desc: 'Variasi soal santun digital paling lengkap untuk kelas' },
  { id: 'emoji', label: 'Fokus Emoji', desc: 'Mengenali makna kesantunan dari penggunaan emoji' },
  { id: 'capslock', label: 'Fokus Caps Lock', desc: 'Memahami efek huruf kapital dalam pesan chat' },
]

const QUESTION_COUNT_OPTIONS = [3, 5, 7, 10]

function formatPin(pin) {
  if (!pin) return ''
  return pin.length === 6 ? `${pin.slice(0, 3)} ${pin.slice(3)}` : pin
}

function statusBadge(status) {
  if (status === 'waiting') {
    return { label: 'Ruang Tunggu (Lobby)', cls: 'bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-400/40' }
  }
  if (status === 'active') {
    return { label: 'Sedang Berjalan', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40' }
  }
  return { label: 'Selesai', cls: 'bg-slate-400/20 text-slate-700 dark:text-slate-300 border-slate-400/35' }
}

export default function TeacherGameHostPage() {
  const { user, loading: authLoading } = useAuth()
  const isTeacher = user && (user.role === 'admin' || user.role === 'researcher')

  const [title, setTitle] = useState('Kuis Santun Kelas 5A')
  const [category, setCategory] = useState('mixed')
  const [questionCount, setQuestionCount] = useState(5)

  const [creating, setCreating] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copiedType, setCopiedType] = useState(null)

  const [roomsHistory, setRoomsHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [activeRoom, setActiveRoom] = useState(null)

  const fetchHistory = useCallback(async () => {
    if (!isTeacher) return
    setLoadingHistory(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms`, { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setRoomsHistory(Array.isArray(data) ? data : [])
      }
    } catch {
      // ignore transient network error
    } finally {
      setLoadingHistory(false)
    }
  }, [isTeacher])

  const fetchRoomDetail = useCallback(async (pin) => {
    if (!pin) return
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${pin}`, { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setActiveRoom(data)
      }
    } catch {
      // ignore polling hiccup
    }
  }, [])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  // Live polling every 2 seconds while hosting a waiting or active room
  useEffect(() => {
    if (!activeRoom?.pin || activeRoom.status === 'finished') return undefined
    const timer = setInterval(() => {
      fetchRoomDetail(activeRoom.pin)
    }, 2000)
    return () => clearInterval(timer)
  }, [activeRoom?.pin, activeRoom?.status, fetchRoomDetail])

  const handleCreateRoom = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Masukkan nama game atau kelas terlebih dahulu.')
      return
    }
    setCreating(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          category,
          question_count: questionCount,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Gagal membuat ruang game.')
      }
      setActiveRoom(data)
      fetchHistory()
    } catch (err) {
      setError(err.message || 'Gagal menghubungi server backend.')
    } finally {
      setCreating(false)
    }
  }

  const handleStartGame = async () => {
    if (!activeRoom?.pin) return
    setActionLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${activeRoom.pin}/start`, {
        method: 'POST',
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Gagal memulai game.')
      }
      setActiveRoom(data)
      fetchHistory()
    } catch (err) {
      setError(err.message || 'Gagal memulai game.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleFinishGame = async () => {
    if (!activeRoom?.pin) return
    setActionLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/quest/rooms/${activeRoom.pin}/finish`, {
        method: 'POST',
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Gagal mengakhiri game.')
      }
      setActiveRoom(data)
      fetchHistory()
    } catch (err) {
      setError(err.message || 'Gagal mengakhiri game.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCopy = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedType(type)
      setTimeout(() => setCopiedType(null), 2000)
    } catch {
      // clipboard fallback ignored
    }
  }

  const joinUrl = useMemo(() => {
    if (!activeRoom?.pin || typeof window === 'undefined') return ''
    return `${window.location.origin}/join?pin=${activeRoom.pin}`
  }, [activeRoom?.pin])

  const finishedCount = useMemo(() => {
    if (!activeRoom?.participants) return 0
    return activeRoom.participants.filter((p) => p.status === 'finished').length
  }, [activeRoom?.participants])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F7FCFF] dark:bg-[#0D132B]">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
        </div>
      </div>
    )
  }

  if (!isTeacher) {
    return (
      <div className="min-h-screen bg-[#F7FCFF] text-[#1A2347] dark:bg-[#0D132B] dark:text-[#F7FCFF]">
        <Navbar />
        <main className="mx-auto max-w-xl px-5 py-16">
          <div className="glass-panel rounded-3xl p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B5BFF]/12 text-[#3B5BFF] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold">Halaman Khusus Guru &amp; Peneliti</h1>
            <p className="mt-2 text-sm text-[#4B587C] dark:text-[#B8C5E6]">
              Silakan masuk terlebih dahulu menggunakan akun Guru/Peneliti (Admin atau Researcher) untuk membuat ruang game kelas dan memantau peserta didik.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#3B5BFF] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#2E4AE0]"
              >
                Masuk sebagai Guru
              </Link>
              <Link
                to="/join"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-5 py-2.5 text-sm font-bold text-[#1A2347] transition hover:bg-[#EEF6FB] dark:border-white/15 dark:bg-[#182042] dark:text-[#F7FCFF]"
              >
                <Gamepad2 className="h-4 w-4" />
                Saya Peserta Didik (Input PIN)
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="bg-micro-grid min-h-screen text-[#1A2347] dark:text-[#F7FCFF]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {activeRoom ? (
              <button
                type="button"
                onClick={() => {
                  setActiveRoom(null)
                  setError(null)
                  fetchHistory()
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2 text-xs font-bold text-[#1A2347] transition hover:bg-[#EEF6FB] dark:border-white/15 dark:bg-[#182042] dark:text-[#F7FCFF]"
              >
                <ArrowLeft className="h-4 w-4" />
                Daftar Game
              </button>
            ) : (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2 text-xs font-bold text-[#1A2347] transition hover:bg-[#EEF6FB] dark:border-white/15 dark:bg-[#182042] dark:text-[#F7FCFF]"
              >
                <ArrowLeft className="h-4 w-4" />
                Dashboard
              </Link>
            )}
            <div>
              <h1 className="text-xl font-extrabold sm:text-2xl">
                Mode Guru — Host Game Kelas
              </h1>
              <p className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                Halo, {user.full_name} • Buat ruangan kuis, bagikan PIN ke siswa, mulai bersama &amp; pantau live.
              </p>
            </div>
          </div>

          <Link
            to="/join"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-4 py-2 text-xs font-bold text-[#3B5BFF] transition hover:bg-[#3B5BFF]/15 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]"
          >
            <Gamepad2 className="h-4 w-4" />
            Buka Halaman Siswa (/join)
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ───────── VIEW 1: CREATE NEW GAME & HISTORY ───────── */}
        {!activeRoom && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Create Form */}
            <section className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3B5BFF] text-white shadow-md">
                  <PlusCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">Buat Game Baru</h2>
                  <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                    PIN 6 digit otomatis dibuat agar peserta didik SD mudah bergabung.
                  </p>
                </div>
              </div>

              <form onSubmit={handleCreateRoom} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#4B587C] dark:text-[#B8C5E6]">
                    Nama Sesi / Kelas
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Kuis Santun Kelas 5A"
                    maxLength={120}
                    className="w-full rounded-xl border border-[#D6E5F2] bg-white px-4 py-3 text-sm font-semibold text-[#1A2347] outline-none transition focus:border-[#3B5BFF] focus:ring-2 focus:ring-[#3B5BFF]/20 dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#4B587C] dark:text-[#B8C5E6]">
                    Kategori Soal
                  </label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {CATEGORY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCategory(opt.id)}
                        className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
                          category === opt.id
                            ? 'border-[#3B5BFF] bg-[#3B5BFF]/8 dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12'
                            : 'border-[#D6E5F2] bg-white/80 hover:border-[#3B5BFF]/40 dark:border-white/10 dark:bg-[#141B38]/80'
                        }`}
                      >
                        <div className="text-sm font-bold">{opt.label}</div>
                        <div className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#4B587C] dark:text-[#B8C5E6]">
                    Jumlah Soal
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {QUESTION_COUNT_OPTIONS.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setQuestionCount(num)}
                        className={`rounded-xl border-2 px-4 py-2 text-sm font-extrabold transition ${
                          questionCount === num
                            ? 'border-[#3B5BFF] bg-[#3B5BFF] text-white dark:border-[#1CE3C8] dark:bg-[#1CE3C8] dark:text-[#141B38]'
                            : 'border-[#D6E5F2] bg-white text-[#1A2347] hover:border-[#3B5BFF]/40 dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]'
                        }`}
                      >
                        {num} Soal
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3B5BFF] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#3B5BFF]/25 transition hover:bg-[#2F4CE0] disabled:opacity-60"
                >
                  {creating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Membuat Ruangan &amp; PIN...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Buat Game &amp; Generate PIN
                    </>
                  )}
                </button>
              </form>
            </section>

            {/* Recent Rooms */}
            <section className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold">Riwayat Ruang Game</h2>
                <button
                  type="button"
                  onClick={fetchHistory}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#4B587C] hover:bg-[#EEF6FB] dark:text-[#B8C5E6] dark:hover:bg-white/10"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                  Muat Ulang
                </button>
              </div>

              {roomsHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D6E5F2] p-6 text-center text-xs text-[#4B587C] dark:border-white/15 dark:text-[#B8C5E6]">
                  Belum ada ruang game yang dibuat. Buat game pertamamu di sebelah kiri!
                </div>
              ) : (
                <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                  {roomsHistory.map((rm) => {
                    const badge = statusBadge(rm.status)
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => fetchRoomDetail(rm.pin)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D6E5F2] bg-white/90 p-3.5 text-left transition hover:border-[#3B5BFF] dark:border-white/10 dark:bg-[#141B38]/90 dark:hover:border-[#1CE3C8]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold">{rm.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                            <span className="rounded-md bg-[#EEF6FB] px-1.5 py-0.5 font-mono font-bold text-[#3B5BFF] dark:bg-white/10 dark:text-[#1CE3C8]">
                              PIN {rm.pin}
                            </span>
                            <span>{rm.participant_count} siswa</span>
                            <span>•</span>
                            <span>{rm.question_count} soal</span>
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ───────── VIEW 2: ACTIVE ROOM (LOBBY / LIVE MONITOR / RECAP) ───────── */}
        {activeRoom && (
          <div className="space-y-6">
            {/* Room Hero Header with PIN & Primary Controls */}
            <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-7">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
                        statusBadge(activeRoom.status).cls
                      }`}
                    >
                      <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
                      {statusBadge(activeRoom.status).label}
                    </span>
                    <span className="rounded-full bg-[#EEF6FB] px-3 py-1 text-xs font-bold text-[#4B587C] dark:bg-white/10 dark:text-[#B8C5E6]">
                      {activeRoom.question_count} Soal •{' '}
                      {activeRoom.category === 'mixed'
                        ? 'Campuran'
                        : activeRoom.category === 'emoji'
                          ? 'Emoji'
                          : 'Caps Lock'}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-2xl font-black sm:text-3xl">{activeRoom.title}</h2>
                  <p className="mt-1 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                    Bagikan PIN di sebelah kanan ke peserta didik untuk masuk lewat halaman{' '}
                    <span className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">/join</span>.
                  </p>
                </div>

                {/* Big PIN Card */}
                <div className="flex flex-col items-center rounded-2xl border-2 border-[#3B5BFF]/30 bg-[#3B5BFF]/6 px-6 py-4 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/10">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4B587C] dark:text-[#B8C5E6]">
                    PIN GAME KELAS
                  </span>
                  <div className="mt-1 font-mono text-4xl font-black tracking-[0.18em] text-[#3B5BFF] sm:text-5xl dark:text-[#1CE3C8]">
                    {formatPin(activeRoom.pin)}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(activeRoom.pin, 'pin')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#1A2347] shadow-sm transition hover:bg-[#EEF6FB] dark:bg-[#141B38] dark:text-[#F7FCFF]"
                    >
                      {copiedType === 'pin' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedType === 'pin' ? 'PIN Disalin!' : 'Salin PIN'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(joinUrl, 'link')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#1A2347] shadow-sm transition hover:bg-[#EEF6FB] dark:bg-[#141B38] dark:text-[#F7FCFF]"
                    >
                      {copiedType === 'link' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
                      {copiedType === 'link' ? 'Link Disalin!' : 'Salin Link'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D6E5F2] pt-5 dark:border-white/10">
                <div className="flex items-center gap-4 text-sm font-bold">
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                    {activeRoom.participant_count} Peserta Didik
                  </span>
                  {activeRoom.status === 'active' && (
                    <span className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {finishedCount}/{activeRoom.participant_count} Selesai
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {activeRoom.status === 'waiting' && (
                    <button
                      type="button"
                      disabled={actionLoading || activeRoom.participant_count === 0}
                      onClick={handleStartGame}
                      className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                      Mulai Game ({activeRoom.participant_count} Siswa)
                    </button>
                  )}

                  {activeRoom.status === 'active' && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleFinishGame}
                      className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-600 disabled:opacity-60"
                    >
                      {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
                      Akhiri Game &amp; Lihat Rekap
                    </button>
                  )}

                  {activeRoom.status === 'finished' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoom(null)
                        setError(null)
                      }}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#3B5BFF] px-5 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#2F4CE0]"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Buat Game Baru
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* ── STATE A: LOBBY (WAITING) ── */}
            {activeRoom.status === 'waiting' && (
              <section className="glass-panel rounded-3xl p-6 sm:p-7">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold">Ruang Tunggu Peserta Didik</h3>
                    <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                      Avatar siswa akan muncul otomatis di sini begitu mereka memasukkan PIN.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                    <Clock className="h-3.5 w-3.5" />
                    Menunggu Mulai
                  </span>
                </div>

                {activeRoom.participants.length === 0 ? (
                  <div className="rounded-3xl border-2 border-dashed border-[#D6E5F2] py-14 text-center dark:border-white/15">
                    <Users className="mx-auto h-10 w-10 text-[#94A3B8]" />
                    <p className="mt-3 text-sm font-bold text-[#4B587C] dark:text-[#B8C5E6]">
                      Belum ada peserta didik yang masuk...
                    </p>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      Minta siswa membuka <span className="font-bold">/join</span> dan memasukkan PIN{' '}
                      <span className="font-mono font-extrabold text-[#3B5BFF] dark:text-[#1CE3C8]">
                        {activeRoom.pin}
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {activeRoom.participants.map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, scale: 0.88 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center rounded-2xl border border-[#D6E5F2] bg-white/95 p-3.5 text-center shadow-sm dark:border-white/10 dark:bg-[#141B38]"
                      >
                        <GeoSquadFullBody
                          character={p.character_id || 'sapa'}
                          mood="happy"
                          cosmetics={p.cosmetics || {}}
                          size={86}
                          animateFloat
                          showAura
                        />
                        <div className="mt-2 w-full truncate text-sm font-extrabold">{p.display_name}</div>
                        <span className="mt-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          Siap Bermain!
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ── STATE B: LIVE MONITORING (ACTIVE) ── */}
            {activeRoom.status === 'active' && (
              <section className="glass-panel rounded-3xl p-6 sm:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold">Live Monitoring Pekerjaan Peserta Didik</h3>
                    <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                      Progres pengerjaan diperbarui otomatis setiap 2 detik.
                    </p>
                  </div>
                  {finishedCount === activeRoom.participant_count && activeRoom.participant_count > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Semua siswa sudah selesai! Klik Akhiri Game untuk rekap final.
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeRoom.participants.map((p, idx) => {
                    const pct = Math.round((p.answered_count / Math.max(1, activeRoom.question_count)) * 100)
                    return (
                      <div
                        key={p.id}
                        className="flex items-center gap-4 rounded-2xl border border-[#D6E5F2] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#141B38]"
                      >
                        <div className="shrink-0">
                          <GeoSquadFullBody
                            character={p.character_id || 'sapa'}
                            mood={p.status === 'finished' ? 'happy' : 'calm'}
                            cosmetics={p.cosmetics || {}}
                            size={66}
                            animateFloat={false}
                            showAura
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              {activeRoom.show_leaderboard && (
                                <span className="rounded-lg bg-[#EEF6FB] px-2 py-0.5 text-xs font-black text-[#3B5BFF] dark:bg-white/10 dark:text-[#1CE3C8]">
                                  #{idx + 1}
                                </span>
                              )}
                              <span className="truncate text-sm font-extrabold">{p.display_name}</span>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                p.status === 'finished'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-[#3B5BFF]/12 text-[#3B5BFF] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                              }`}
                            >
                              {p.status === 'finished' ? 'Selesai' : `Soal ${Math.min(p.answered_count + 1, activeRoom.question_count)}/${activeRoom.question_count}`}
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EEF6FB] dark:bg-white/10">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                p.status === 'finished'
                                  ? 'bg-emerald-500'
                                  : 'bg-gradient-to-r from-[#3B5BFF] to-[#1CE3C8]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                            <span>
                              Terjawab: {p.answered_count}/{activeRoom.question_count} • Selaras: {p.aligned_count}
                            </span>
                            <span className="font-extrabold text-[#3B5BFF] dark:text-[#1CE3C8]">
                              {p.score} poin
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* ── STATE C: FINAL RECAP (FINISHED) ── */}
            {activeRoom.status === 'finished' && (
              <section className="glass-panel rounded-3xl p-6 sm:p-7">
                {activeRoom.show_leaderboard ? (
                  <ClassroomLeaderboard
                    participants={activeRoom.participants}
                    questionCount={activeRoom.question_count}
                  />
                ) : activeRoom.participants.length === 1 ? (
                  <div className="mx-auto max-w-md text-center">
                    <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF]/10 px-3.5 py-1 text-xs font-bold text-[#3B5BFF] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]">
                      <Trophy className="h-3.5 w-3.5" />
                      Rekap Individu (1 Peserta Didik)
                    </div>
                    <div className="my-2 flex justify-center">
                      <GeoSquadFullBody
                        character={activeRoom.participants[0].character_id || 'sapa'}
                        mood="happy"
                        cosmetics={activeRoom.participants[0].cosmetics || {}}
                        size={128}
                        animateFloat
                        showAura
                      />
                    </div>
                    <h3 className="text-2xl font-black">{activeRoom.participants[0].display_name}</h3>
                    <div className="mt-2 text-3xl font-black text-[#3B5BFF] dark:text-[#1CE3C8]">
                      {activeRoom.participants[0].score} Poin
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                      Menyelesaikan {activeRoom.participants[0].answered_count}/{activeRoom.question_count} soal •{' '}
                      {activeRoom.participants[0].aligned_count} selaras kesantunan
                    </p>
                  </div>
                ) : (
                  <div className="py-10 text-center text-sm font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Sesi berakhir tanpa peserta.
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
