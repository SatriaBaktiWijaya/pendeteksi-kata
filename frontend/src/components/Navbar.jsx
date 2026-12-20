import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Gamepad2, LayoutDashboard, Menu, X } from 'lucide-react'
import AsikLogo from './AsikLogo.tsx'
import { ThemeToggleButton } from './motion/MotionPrimitives.jsx'

const navItems = [
  { label: 'Live Demo', href: '/#live-demo' },
  { label: 'Arsitektur', href: '/#pilar' },
  { label: 'Gabung PIN', to: '/join' },
  { label: 'Host Guru', to: '/guru/game' },
  { label: 'Masuk', to: '/login' },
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

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <>
      {/* Progressive Top-Edge Blur Veil behind floating navbar when scrolled */}
      <div
        aria-hidden="true"
        style={{
          maskImage: 'linear-gradient(to bottom, black 35%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 35%, transparent 100%)',
        }}
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 h-20 bg-gradient-to-b from-white/65 via-white/25 to-transparent backdrop-blur-md transition-opacity duration-300 ease-out sm:h-24 dark:from-[#0B1026]/75 dark:via-[#0B1026]/30 dark:to-transparent ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        className={`sticky top-0 z-50 transition-all duration-300 ease-out ${
          scrolled ? 'px-3 pt-3 sm:px-6' : 'px-0 pt-0'
        }`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[#3B5BFF] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Lewati ke konten utama
        </a>

        <header
          className={`mx-auto backdrop-blur-xl transition-all duration-300 ease-out ${
            scrolled
              ? 'max-w-[1040px] rounded-2xl border border-[#D6E5F2] bg-white/95 shadow-[0_12px_32px_-12px_rgba(26,35,71,0.12)] dark:border-white/15 dark:bg-[#1C254A]/95 dark:shadow-[0_14px_36px_-12px_rgba(8,12,28,0.65)]'
              : 'max-w-full border-b border-[#D6E5F2] bg-[#F7FCFF]/90 dark:border-white/10 dark:bg-[#141B38]/90'
          }`}
        >
          <div
            className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ease-out ${
              scrolled ? 'h-14 px-4 sm:px-6' : 'h-16 max-w-[1360px] px-5 sm:px-8 lg:px-10'
            }`}
          >
          {/* Brand Logo */}
          <Link
            to="/"
            className="group flex items-center transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99]"
          >
            <AsikLogo
              size="md"
              showText
              showSubtitle
              subtitle="Ruang Santun • Tel-U"
            />
          </Link>

          {/* Desktop & Tablet Nav (visible from md upward — zero dead-zone) */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-4 md:flex lg:gap-7">
            {navItems.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={location.pathname === item.to ? 'page' : undefined}
                  className={`relative py-1 text-xs font-semibold transition-colors hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8] ${
                    location.pathname === item.to
                      ? 'text-[#3B5BFF] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#3B5BFF] dark:text-[#1CE3C8] dark:after:bg-[#1CE3C8]'
                      : 'text-[#4B587C] dark:text-[#B8C5E6]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="py-1 text-xs font-semibold text-[#4B587C] transition-colors hover:text-[#3B5BFF] dark:text-[#B8C5E6] dark:hover:text-[#1CE3C8]"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>

          {/* Desktop CTAs + Theme Toggle */}
          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggleButton />

            <Link
              to="/quest"
              aria-current={location.pathname === '/quest' ? 'page' : undefined}
              className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Gamepad2 className="h-4 w-4" />
              Mainkan Quest
            </Link>

            <Link
              to="/dashboard"
              aria-current={location.pathname === '/dashboard' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                location.pathname === '/dashboard'
                  ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                  : 'border-[#D6E5F2] bg-white text-[#1A2347] hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
              Dashboard
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6E5F2] bg-white text-[#1A2347] transition active:scale-[0.96] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-[#D6E5F2] bg-white px-4 py-4 md:hidden dark:border-white/10 dark:bg-[#1C254A]">
            <div className="flex flex-col gap-2">
              {navItems.map((item) =>
                item.to ? (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-base font-medium text-[#1A2347] transition hover:bg-[#EEF6FB] dark:text-[#F7FCFF] dark:hover:bg-[#232E59]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-base font-medium text-[#1A2347] transition hover:bg-[#EEF6FB] dark:text-[#F7FCFF] dark:hover:bg-[#232E59]"
                  >
                    {item.label}
                  </a>
                ),
              )}

              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/quest"
                  onClick={() => setMobileOpen(false)}
                  className="btn-gradient-cyber inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Mainkan Quest
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-2.5 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF]"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
        </header>
      </div>
    </>
  )
}
