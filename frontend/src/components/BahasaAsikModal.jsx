import { createContext, useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  BookOpen,
  Cpu,
  Database,
  Info,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { AppleEmojiText } from './AppleEmoji.jsx'
import GeoSquadAvatar from './GeoSquadAvatar.jsx'

const BahasaAsikInfoContext = createContext({
  openInfo: () => {},
  closeInfo: () => {},
})

export function useBahasaAsikInfo() {
  return useContext(BahasaAsikInfoContext)
}

const PIPELINE_STEPS = [
  {
    id: 'corpus',
    stepLabel: '01',
    title: 'Cek Kamus & Auto-Label',
    shortDesc: 'Mencocokkan frasa terhadap 3.441+ pola korpus riset & aturan terkurasi secara instan.',
    icon: Database,
    accent: '#1CE3C8',
    mascotCode: 2,
    demoBadge: 'Cek 3.441+ pola & aturan frasa',
    demoDetail: 'Jika kalimat cocok dengan pola terkurasi peneliti, label langsung terkunci dengan keyakinan 95–98%.',
  },
  {
    id: 'paralinguistic',
    stepLabel: '02',
    title: 'Baca Sinyal Paralinguistik',
    shortDesc: 'Mendeteksi huruf kapital penuh (CAPSLOCK), emoji, serta partikel percakapan Indonesia.',
    icon: Sparkles,
    accent: '#F59E0B',
    mascotCode: 5,
    demoBadge: 'Terdeteksi: "ya" + Emoji multitafsir 🙂',
    demoDetail: 'Berdasarkan riset kualitatif Bandung & Jakarta, emoji 🙂 atau partikel "sih/kok/doang" sering mengubah nada pujian menjadi sindiran.',
  },
  {
    id: 'inference',
    stepLabel: '03',
    title: 'Inferensi Model BahasaAsik',
    shortDesc: 'Menghitung probabilitas ke-11 kategori kesantunan & menampilkan ekspresi Geo-Squad.',
    icon: Cpu,
    accent: '#3B5BFF',
    mascotCode: 3,
    demoBadge: 'Hasil: Sarkastik (74%) • Ironi (18%)',
    demoDetail: 'Model Transformer BahasaAsik (berbasis IndoBERTweet fine-tuned) memprediksi distribusi probabilitas Top-3 secara lokal.',
  },
]

const RESEARCH_PILLARS = [
  {
    icon: BookOpen,
    title: 'Asal Data Riset',
    accent: '#3B5BFF',
    text: 'Dibangun dari korpus komentar media sosial X (Twitter) Bahasa Indonesia oleh tim riset Ruang Santun, Ilmu Komunikasi Telkom University (kajian kuantitatif & kualitatif Bandung–Jakarta).',
  },
  {
    icon: Cpu,
    title: 'Arsitektur Lokal',
    accent: '#0B7A6C',
    darkAccent: '#1CE3C8',
    text: 'Menggunakan model Transformer (IndoBERTweet) yang di-fine-tune khusus ke 11 taksonomi kesantunan resmi (akurasi uji ~71,9%) dan berjalan lokal tanpa API pihak ketiga.',
  },
  {
    icon: RefreshCw,
    title: 'Active Learning',
    accent: '#9333EA',
    darkAccent: '#F3A8F2',
    text: 'Koreksi label dari pengguna masuk ke antrean review peneliti untuk memperkaya aturan Auto-Label dan data latih versi BahasaAsik berikutnya.',
  },
]

export function BahasaAsikModal({ isOpen, onClose }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const prefersReduced = useReducedMotion()
  const [activeStep, setActiveStep] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  useEffect(() => {
    if (!isOpen) return undefined
    setActiveStep(0)
    setAutoPlay(true)

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen || !autoPlay || prefersReduced) return undefined
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % PIPELINE_STEPS.length)
    }, 3600)
    return () => clearInterval(timer)
  }, [isOpen, autoPlay, prefersReduced])

  if (typeof document === 'undefined') return null

  const currentStep = PIPELINE_STEPS[activeStep]
  const StepIcon = currentStep.icon

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bahasa-asik-modal-title"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D6E5F2] bg-white p-5 shadow-2xl sm:p-6 dark:border-white/15 dark:bg-[#141B38]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <GeoSquadAvatar
                  categoryCode={currentStep.mascotCode}
                  size="sm"
                  isDark={isDark}
                  interactive={false}
                  clickable={false}
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#3B5BFF]/25 bg-[#3B5BFF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3B5BFF] dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
                    <Cpu className="h-3 w-3" />
                    Mengenal Model Bahasa
                  </div>
                  <h2
                    id="bahasa-asik-modal-title"
                    className="mt-1 text-xl font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]"
                  >
                    Apa itu BahasaAsik?
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup penjelasan BahasaAsik"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
              <strong className="text-[#1A2347] dark:text-[#F7FCFF]">BahasaAsik</strong> adalah model
              klasifikasi kesantunan bahasa Indonesia milik platform ASIK! yang memahami konteks
              kalimat media sosial—mulai dari pujian tulus hingga sindiran sarkastik halus.
            </p>

            {/* Interactive Animated 3-Step Pipeline */}
            <div className="mt-5 rounded-2xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-4 dark:border-white/12 dark:bg-[#1C254A]/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold tracking-wide text-[#3B5BFF] uppercase dark:text-[#1CE3C8]">
                  Cara Kerja BahasaAsik (Klik tahap untuk inspeksi)
                </span>
                <span className="text-[11px] font-medium text-[#4B587C] dark:text-[#94A3B8]">
                  Contoh: &ldquo;Wah keren banget ya, baru datang pas tugasnya beres{' '}
                  <AppleEmojiText text="🙂" />
                  &rdquo;
                </span>
              </div>

              {/* Step Selector Pills */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {PIPELINE_STEPS.map((step, idx) => {
                  const Icon = step.icon
                  const isActive = idx === activeStep
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        setActiveStep(idx)
                        setAutoPlay(false)
                      }}
                      className={`relative overflow-hidden rounded-xl border px-3 py-2 text-left transition ${
                        isActive
                          ? 'border-[#3B5BFF] bg-white shadow-sm dark:border-[#1CE3C8] dark:bg-[#141B38]'
                          : 'border-[#D6E5F2] bg-white/55 text-[#4B587C] hover:bg-white dark:border-white/10 dark:bg-[#141B38]/50 dark:text-[#94A3B8] dark:hover:bg-[#141B38]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: isActive ? (isDark && step.accent === '#3B5BFF' ? '#1CE3C8' : step.accent) : undefined }}
                        />
                        <span className="allo-tnum text-[10px] font-bold opacity-70">
                          {step.stepLabel}
                        </span>
                      </div>
                      <div
                        className={`mt-1 truncate text-xs font-bold ${
                          isActive
                            ? 'text-[#1A2347] dark:text-[#F7FCFF]'
                            : 'text-[#4B587C] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {step.title}
                      </div>

                      {/* Animated Active Bottom Bar */}
                      {isActive && (
                        <motion.div
                          key={`progress-${step.id}-${autoPlay}`}
                          initial={{ scaleX: autoPlay && !prefersReduced ? 0 : 1 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: autoPlay && !prefersReduced ? 3.5 : 0.25,
                            ease: 'linear',
                          }}
                          style={{
                            backgroundColor: isDark && step.accent === '#3B5BFF' ? '#1CE3C8' : step.accent,
                          }}
                          className="absolute right-0 bottom-0 left-0 h-0.5 origin-left"
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Animated Step Detail Stage */}
              <div className="mt-3 min-h-[104px] rounded-xl border border-[#D6E5F2] bg-white p-3.5 dark:border-white/12 dark:bg-[#141B38]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.id}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-start gap-3.5"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${currentStep.accent}1A`,
                        color: isDark && currentStep.accent === '#3B5BFF' ? '#7DD3FC' : currentStep.accent,
                      }}
                    >
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                          {currentStep.title}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-0.5 text-[11px] font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#1CE3C8]">
                          <AppleEmojiText text={currentStep.demoBadge} />
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                        <AppleEmojiText text={currentStep.demoDetail} />
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* 3 Research Pillars */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {RESEARCH_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                const color = isDark && pillar.darkAccent ? pillar.darkAccent : pillar.accent
                return (
                  <div
                    key={pillar.title}
                    className="rounded-xl border border-[#D6E5F2] bg-[#F7FCFF] p-3.5 dark:border-white/12 dark:bg-[#1C254A]/65"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" style={{ color }} />
                      <h3 className="text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                      {pillar.text}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#D6E5F2] pt-4 dark:border-white/10">
              <span className="text-[11px] font-medium text-[#4B587C] dark:text-[#94A3B8]">
                Ruang Santun • Ilmu Komunikasi Telkom University
              </span>
              <button
                type="button"
                onClick={onClose}
                className="btn-gradient-cyber rounded-xl px-4 py-2 text-xs font-bold"
              >
                Mengerti, Lanjutkan
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}

export function BahasaAsikInfoProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <BahasaAsikInfoContext.Provider
      value={{
        openInfo: () => setIsOpen(true),
        closeInfo: () => setIsOpen(false),
      }}
    >
      {children}
      <BahasaAsikModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </BahasaAsikInfoContext.Provider>
  )
}

export function BahasaAsikTrigger({ children = 'BahasaAsik', className = '', showIcon = true }) {
  const { openInfo } = useBahasaAsikInfo()

  return (
    <button
      type="button"
      onClick={openInfo}
      title="Pelajari asal data & cara kerja model BahasaAsik"
      className={`inline-flex cursor-pointer items-center gap-1 rounded-md font-bold underline decoration-[#3B5BFF]/50 decoration-dotted underline-offset-4 transition hover:text-[#3B5BFF] hover:decoration-solid focus-visible:ring-2 focus-visible:ring-[#3B5BFF] focus-visible:outline-none dark:decoration-[#1CE3C8]/55 dark:hover:text-[#1CE3C8] dark:focus-visible:ring-[#1CE3C8] ${className}`}
    >
      <span>{children}</span>
      {showIcon && <Info className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />}
    </button>
  )
}
