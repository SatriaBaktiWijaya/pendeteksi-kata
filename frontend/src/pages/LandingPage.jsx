import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Gamepad2, LayoutDashboard, Sparkles, ScanEye } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Hero3DScene from '../components/Hero3DScene.jsx'
import LiveDemoWidget from '../components/LiveDemoWidget.jsx'
import BentoShowcase from '../components/BentoShowcase.jsx'
import TaxonomyExplorer from '../components/TaxonomyExplorer.jsx'
import {
  AmbientAuroraBackground,
  TaxonomyMarqueeStrip,
} from '../components/motion/AmbientMotion.jsx'
import { ScrollProgressBar } from '../components/motion/SaasPrimitives.jsx'

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const fadeUpItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function LandingPage() {
  return (
    <div className="bg-micro-grid relative min-h-screen text-slate-900 dark:text-slate-100">
      {/* Top Glowing Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Subtle Tactile SVG Grain Overlay (2-3% opacity) */}
      <div aria-hidden="true" className="bg-noise-overlay fixed inset-0 z-10" />

      <Navbar />

      <main className="relative z-20 overflow-x-clip">
        {/* HERO SECTION — Left Editorial Copy + Right 3D Spatial Pragmatic Lens */}
        <section className="relative overflow-hidden pt-12 pb-12 sm:pt-16 sm:pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
              {/* Left Editorial Copy */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="lg:col-span-6"
              >
                <motion.div
                  variants={fadeUpItem}
                  className="inline-flex items-center gap-2.5 rounded-full border border-slate-300/90 bg-white/90 px-4 py-1.5 shadow-sm backdrop-blur-md dark:border-[#00F0FF]/25 dark:bg-[#0B1120]/85"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-[#00FFA3]" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#00FFA3]" />
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-wide text-sky-700 dark:text-[#00F0FF]">
                    Hybrid Dataset-First + Gemini AI • Telkom University
                  </span>
                </motion.div>

                <motion.h1
                  variants={fadeUpItem}
                  className="mt-6 text-4xl leading-[1.04] font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-[58px] dark:text-white"
                >
                  Pahami Nuansa Kesantunan Bahasa di{' '}
                  <span className="text-gradient-cyber">Ruang Digital.</span>
                </motion.h1>

                <motion.p
                  variants={fadeUpItem}
                  className="mt-6 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300"
                >
                  Platform riset{' '}
                  <span className="font-semibold text-slate-950 dark:text-white">
                    Ilmu Komunikasi Telkom University
                  </span>{' '}
                  yang memadukan eksperimen partisipatif <em>Paralinguistic Quest</em> (Emoji &amp;
                  Capslock) dengan mesin klasifikasi 11 kategori resmi siap uji statistik Chi-Square
                  &amp; ekspor SPSS.
                </motion.p>

                {/* Primary CTAs: Mainkan Quest & Live Demo */}
                <motion.div variants={fadeUpItem} className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/quest"
                    className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-slate-950 sm:text-base"
                  >
                    <Gamepad2 className="h-4 w-4" />
                    Mainkan Quest
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href="#live-demo"
                    className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100"
                  >
                    <Sparkles className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
                    Live Demo
                  </a>

                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs font-semibold text-slate-700 transition hover:text-sky-600 dark:text-slate-300 dark:hover:text-[#00F0FF]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard Peneliti
                  </Link>
                </motion.div>

                {/* Research Telemetry Strip */}
                <motion.div
                  variants={fadeUpItem}
                  className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-300/80 pt-6 dark:border-white/10"
                >
                  <div>
                    <div className="font-mono text-xl font-bold text-sky-700 sm:text-2xl dark:text-[#00F0FF]">
                      11 Kode
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Taksonomi Resmi
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-xl font-bold text-emerald-600 sm:text-2xl dark:text-[#00FFA3]">
                      3.441+
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Pola Knowledge Base
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                      χ² Ready
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Chi-Square &amp; SPSS
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right 3D Spatial Pragmatic Lens & Floating Chat Stream */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <Hero3DScene />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Below-Hero Ambient Aurora + Sections */}
        <div className="relative">
          <AmbientAuroraBackground />

          {/* SMOOTH INFINITE MARQUEE STRIP */}
          <TaxonomyMarqueeStrip />

          {/* INTERACTIVE LIVE TEXT DEMO (PUBLIC, TANPA LOGIN) */}
          <LiveDemoWidget />

          {/* ASYMMETRIC BENTO GRID WITH MOUSE-TRACKING SPOTLIGHT */}
          <BentoShowcase />

          {/* INTERACTIVE 11-CATEGORY EXPLORER */}
          <TaxonomyExplorer />
        </div>
      </main>

      {/* MINIMALIST FOOTER */}
      <footer className="relative z-20 border-t border-slate-200 bg-white/80 py-10 backdrop-blur-lg dark:border-white/10 dark:bg-[#0B1120]/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-50 dark:border-[#00F0FF]/30 dark:bg-[#00F0FF]/10">
              <ScanEye className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Pragma<span className="text-sky-600 dark:text-[#00F0FF]">Lens</span> — Telkom
                University
              </div>
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Sistem Analisis Kesantunan Bahasa &amp; Paralinguistic Quest
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Link to="/quest" className="transition hover:text-sky-600 dark:hover:text-[#00F0FF]">
              Paralinguistic Quest
            </Link>
            <Link
              to="/dashboard"
              className="transition hover:text-sky-600 dark:hover:text-[#00F0FF]"
            >
              Dashboard Peneliti
            </Link>
            <Link to="/login" className="transition hover:text-sky-600 dark:hover:text-[#00F0FF]">
              Login Admin
            </Link>
          </div>

          <p className="font-mono text-xs text-slate-500">
            © 2026 Ilmu Komunikasi • Telkom University
          </p>
        </div>
      </footer>
    </div>
  )
}
