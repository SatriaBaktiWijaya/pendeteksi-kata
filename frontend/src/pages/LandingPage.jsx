import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Gamepad2, LayoutDashboard, Play } from 'lucide-react'
import AsikLogo from '../components/AsikLogo.tsx'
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
        {/* HERO SECTION — Left Editorial Copy + Right 3D Spatial Neural Matrix */}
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
                  <AsikLogo size="xs" showText={false} />
                  <span className="font-mono text-xs font-semibold tracking-wide text-sky-700 dark:text-[#00F0FF]">
                    A Game by Ruang Santun • Telkom University
                  </span>
                </motion.div>

                <motion.h1
                  variants={fadeUpItem}
                  className="mt-6 text-4xl leading-[1.04] font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-[58px] dark:text-white"
                >
                  ASIK<span className="text-[#F59E0B]">!</span>{' '}
                  <span className="block text-2xl font-semibold tracking-tight text-slate-700 sm:text-3xl dark:text-slate-200">
                    Arena Simulasi Interaksi &amp; Komunikasi
                  </span>
                  <span className="text-gradient-cyber mt-2 block text-3xl sm:text-4xl lg:text-[44px]">
                    Beda Budaya, Tetap Asik.
                  </span>
                </motion.h1>

                <motion.p
                  variants={fadeUpItem}
                  className="mt-5 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300"
                >
                  Platform gamifikasi &amp; simulasi komunikasi berbasis AI (
                  <span className="font-semibold text-slate-950 dark:text-white">
                    IndoBERTweet ML &amp; Detektor Paralinguistik
                  </span>
                  ) untuk melatih kepekaan pragmatik dan kesantunan berbahasa di ruang digital
                  — lengkap dengan analisis 11 kategori resmi siap uji Chi-Square &amp; SPSS.
                </motion.p>

                {/* Primary CTAs: Mulai Simulasi / Mainkan Quest & Dashboard */}
                <motion.div variants={fadeUpItem} className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/quest"
                    className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-slate-950 sm:text-base"
                  >
                    <Gamepad2 className="h-4 w-4" />
                    Mulai Simulasi / Mainkan Quest
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href="#live-demo"
                    className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100"
                  >
                    <Play className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
                    Live Demo
                  </a>

                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs font-semibold text-slate-700 transition hover:text-sky-600 dark:text-slate-300 dark:hover:text-[#00F0FF]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard Analisis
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

              {/* Right 3D Spatial Neural Matrix & Floating Chat Stream */}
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <AsikLogo
              size="md"
              showText
              showSubtitle
              subtitle="Arena Simulasi Interaksi & Komunikasi"
            />

            <div className="flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
              <Link to="/quest" className="transition hover:text-sky-600 dark:hover:text-[#00F0FF]">
                Arena Simulasi Quest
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

            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              A Game by Ruang Santun • Telkom University
            </p>
          </div>

          {/* DEVELOPED BY GITHUB CREDITS */}
          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 sm:flex-row dark:border-white/10">
            <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 fill-current text-slate-700 dark:text-slate-300"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>Developed by</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://github.com/Ekorifki"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1 font-mono text-xs font-medium text-slate-700 transition hover:border-sky-400/60 hover:bg-sky-50 hover:text-sky-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#00F0FF]/40 dark:hover:bg-[#00F0FF]/10 dark:hover:text-[#00F0FF]"
              >
                <span>@Ekorifki</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>

              <span className="text-xs text-slate-400 dark:text-slate-600">&amp;</span>

              <a
                href="https://github.com/SatriaBaktiWijaya"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1 font-mono text-xs font-medium text-slate-700 transition hover:border-violet-400/60 hover:bg-violet-50 hover:text-violet-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-violet-400/50 dark:hover:bg-violet-500/15 dark:hover:text-violet-300"
              >
                <span>@SatriaBaktiWijaya</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
