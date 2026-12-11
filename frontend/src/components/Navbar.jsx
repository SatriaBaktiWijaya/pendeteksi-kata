import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Gamepad2, LayoutDashboard, Menu, ScanEye, X } from 'lucide-react'
import { ThemeToggleButton } from './motion/MotionPrimitives.jsx'

const navItems = [
  { label: 'Live Demo', href: '/#live-demo' },
  { label: 'Arsitektur', href: '/#pilar' },
  { label: '11 Kategori', href: '/#taksonomi' },
  { label: 'Login', to: '/login' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'px-3 pt-3 sm:px-6' : 'px-0 pt-0'
      }`}
    >
      <header
        className={`mx-auto transition-all duration-300 backdrop-blur-xl ${
          scrolled
            ? 'max-w-5xl rounded-2xl border border-slate-200/90 bg-white/85 shadow-[0_12px_40px_rgba(15,23,42,0.12)] dark:border-white/12 dark:bg-[#0B1120]/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_18px_45px_rgba(0,0,0,0.55)]'
            : 'max-w-full border-b border-slate-200/80 bg-white/75 dark:border-[#00F0FF]/15 dark:bg-[#0B1120]/70'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6 ${
            scrolled ? 'h-14' : 'h-16 max-w-7xl lg:px-8'
          }`}
        >
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-400/40 bg-gradient-to-br from-[#00F0FF]/20 to-[#7C3AED]/25 shadow-[0_0_20px_rgba(0,240,255,0.18)] transition-transform duration-200 group-hover:scale-105">
              <ScanEye className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Pragma<span className="text-sky-600 dark:text-[#00F0FF]">Lens</span>
              </span>
              <span className="font-mono text-[9px] tracking-wider text-slate-500 dark:text-slate-400">
                Telkom University
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-6 lg:flex">
            {navItems.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`text-xs font-semibold tracking-wide transition-colors hover:text-sky-600 dark:hover:text-[#00F0FF] ${
                    location.pathname === item.to
                      ? 'text-sky-600 dark:text-[#00F0FF]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-xs font-semibold tracking-wide text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-300 dark:hover:text-[#00F0FF]"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>

          {/* Desktop CTAs + Theme Toggle */}
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggleButton />

            <Link
              to="/quest"
              className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-950"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              Mainkan Quest
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-sky-400 hover:text-sky-700 dark:border-white/12 dark:bg-white/5 dark:text-slate-100 dark:hover:border-[#00F0FF]/45 dark:hover:text-[#00F0FF]"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-sky-600 dark:text-[#00F0FF]" />
              Dashboard
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 bg-white/90 text-slate-800 dark:border-[#00F0FF]/20 dark:bg-[#0B1120]/80 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-xl md:hidden dark:border-[#00F0FF]/15 dark:bg-[#0B1120]/95">
            <div className="flex flex-col gap-2">
              {navItems.map((item) =>
                item.to ? (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#00F0FF]/10"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#00F0FF]/10"
                  >
                    {item.label}
                  </a>
                ),
              )}

              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/quest"
                  onClick={() => setMobileOpen(false)}
                  className="btn-gradient-cyber inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-950"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Mainkan Quest
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-800 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                >
                  <LayoutDashboard className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  )
}
