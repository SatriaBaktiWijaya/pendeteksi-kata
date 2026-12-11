import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ScanEye,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, loginAsGuest } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [guestLoading, setGuestLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Tidak dapat terhubung ke server backend (http://localhost:8000).')
      } else {
        setError(err.message || 'Gagal login.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGuestMode = async () => {
    setGuestLoading(true)
    setError(null)
    try {
      await loginAsGuest()
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Gagal masuk Mode Demo / Tamu.')
    } finally {
      setGuestLoading(false)
    }
  }

  return (
    <div className="bg-micro-grid flex min-h-screen flex-col items-center justify-center px-4 py-12 text-slate-100">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-slate-400 transition hover:text-[#00F0FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>

        <div className="glass-panel relative overflow-hidden rounded-3xl p-7 sm:p-8">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, #00F0FF, #7C3AED, #00FFA3)' }}
          />

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#00F0FF]/35 bg-gradient-to-br from-[#00F0FF]/20 to-[#7C3AED]/25 shadow-[0_0_20px_rgba(0,240,255,0.2)]">
              <ScanEye className="h-6 w-6 text-[#00F0FF]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Login Peneliti &amp; Admin</h1>
              <p className="font-mono text-[11px] text-slate-400">
                PragmaLens • Telkom University Bandung
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FF2A6D]/40 bg-[#FF2A6D]/12 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2A6D]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block font-mono text-xs font-semibold text-slate-300 uppercase"
              >
                Email Institusi
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@telkomuniversity.ac.id"
                  className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712]/80 py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block font-mono text-xs font-semibold text-slate-300 uppercase"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712]/80 py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || guestLoading}
              className="btn-gradient-cyber mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memverifikasi Kredensial...
                </>
              ) : (
                <>
                  Masuk ke Dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-800" />
            <span className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
              atau akses publik
            </span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          {/* Mode Demo / Tamu (Read-Only) */}
          <button
            type="button"
            disabled={loading || guestLoading}
            onClick={handleGuestMode}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#00F0FF]/30 bg-[#030712]/75 px-4 py-3 text-xs font-semibold text-slate-100 transition hover:border-[#00F0FF]/60 hover:text-[#00F0FF] disabled:opacity-50"
          >
            {guestLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#00F0FF]" />
            ) : (
              <Eye className="h-4 w-4 text-[#00F0FF]" />
            )}
            Masuk Mode Demo / Tamu (Read-Only)
          </button>

          {/* Quick-fill Credentials for Audit/Demo */}
          <div className="mt-5 rounded-xl border border-slate-800 bg-[#030712]/65 p-3">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold text-slate-400 uppercase">
              <KeyRound className="h-3 w-3 text-[#00F0FF]" />
              Akun Uji RBAC (Klik untuk isi otomatis)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@telkomuniversity.ac.id')
                  setPassword('AdminTelkom2026!')
                }}
                className="rounded-lg border border-[#00FFA3]/25 bg-[#00FFA3]/8 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#00FFA3] hover:bg-[#00FFA3]/15"
              >
                Admin (Full RBAC)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('peneliti@telkomuniversity.ac.id')
                  setPassword('PenelitiTelkom2026!')
                }}
                className="rounded-lg border border-[#7C3AED]/35 bg-[#7C3AED]/12 px-2.5 py-1.5 font-mono text-[11px] font-medium text-violet-200 hover:bg-[#7C3AED]/22"
              >
                Peneliti (Riset)
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#00F0FF]/15 pt-4 font-mono text-[10px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-[#00FFA3]">
              <ShieldCheck className="h-3.5 w-3.5" />
              JWT HttpOnly • OWASP Hardened
            </span>
            <span>SameSite=Strict</span>
          </div>
        </div>
      </div>
    </div>
  )
}
