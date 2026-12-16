import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, MessageSquare, Zap } from 'lucide-react'
import GeoSquadAvatar from './GeoSquadAvatar.jsx'
import { AppleEmojiText, preloadAppleEmojis } from './AppleEmoji.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

/**
 * Clean Floating Glass Console (Apple / Linear / Stripe aesthetic)
 * - Frosted Glass Frame + 1px Traveling Luminous Border Beam (adaptive to active mascot)
 * - 8 Sleek Elevated Glass Tiles (4x2) with smooth mascot levitation & eye-tracking
 * - Precision Dark Terminal (IndoBERTweet • Live Preview) with integrated Signal pill & Live EQ
 * - 100% Firefox Anti-Blur (zero CSS 3D rotation / preserve-3d / persistent will-change on text)
 */
export const HERO_SHOWCASE = [
  {
    id: 'sapa',
    charId: 'sapa',
    name: 'Sapa',
    tileGradLight: 'linear-gradient(145deg, #DFFBF5 0%, #B8F5E8 100%)',
    tileGradDark: 'linear-gradient(145deg, #133A3B 0%, #1B4E50 100%)',
    headlineLight: '#0D9488',
    headlineDark: '#1CE3C8',
    headlineEmoji: '😊',
    emojiMotion: 'bounce',
    channel: 'Grup Diskusi • WhatsApp',
    utterance: 'Terima kasih banyak arahannya Kak, penjelasan tadi sangat membantu tim kami 🙏',
    triggerPhrase: 'Terima kasih banyak',
    signalShort: 'Apresiasi + Emoji 🙏',
    code: '01',
    category: 'Kesopanan Positif',
    polarity: 'Kesopanan',
    confidence: 96,
    accent: '#1CE3C8',
    accentText: '#141B38',
    cue: 'Apresiasi eksplisit + Emoji 🙏 membangun kehangatan relasional',
  },
  {
    id: 'rama',
    charId: 'rama',
    name: 'Rama',
    tileGradLight: 'linear-gradient(145deg, #E6F5FE 0%, #C4E7FD 100%)',
    tileGradDark: 'linear-gradient(145deg, #182F52 0%, #1F3F6E 100%)',
    headlineLight: '#0284C7',
    headlineDark: '#7DD3FC',
    headlineEmoji: '🙏',
    emojiMotion: 'bounce',
    channel: 'Chat Dosen • WhatsApp',
    utterance: 'Mohon maaf sebelumnya Pak, izin bertanya terkait jadwal revisi laporan 🙏',
    triggerPhrase: 'Mohon maaf sebelumnya',
    signalShort: 'Mitigasi Formal',
    code: '02',
    category: 'Kesopanan Negatif',
    polarity: 'Kesopanan',
    confidence: 98,
    accent: '#38BDF8',
    accentText: '#141B38',
    cue: 'Mitigasi formal ("mohon maaf, izin") + Emoji 🙏 melembutkan nada',
  },
  {
    id: 'sindi',
    charId: 'sindir',
    name: 'Sindi',
    tileGradLight: 'linear-gradient(145deg, #E7ECFF 0%, #CBD6FF 100%)',
    tileGradDark: 'linear-gradient(145deg, #1C2658 0%, #27357A 100%)',
    headlineLight: '#3B5BFF',
    headlineDark: '#818CF8',
    headlineEmoji: '🙃',
    emojiMotion: 'tilt',
    channel: 'Balasan Media Sosial X',
    utterance: 'Wah keren banget ya, baru datang pas semua tugasnya udah selesai 🙂',
    triggerPhrase: 'keren banget ya',
    signalShort: 'Pujian Terbalik + 🙂',
    code: '03',
    category: 'Sarkastik',
    polarity: 'Ketidaksopanan',
    confidence: 91,
    accent: '#3B5BFF',
    accentText: '#FFFFFF',
    cue: 'Kontras pujian literal ("keren banget") + Emoji 🙂 multitafsir',
  },
  {
    id: 'roni',
    charId: 'ironi',
    name: 'Roni',
    tileGradLight: 'linear-gradient(145deg, #EAEAFF 0%, #D3D3FF 100%)',
    tileGradDark: 'linear-gradient(145deg, #25255E 0%, #333380 100%)',
    headlineLight: '#4F46E5',
    headlineDark: '#A5B4FC',
    headlineEmoji: '🤨',
    emojiMotion: 'tilt',
    channel: 'Forum Komunitas Kampus',
    utterance: 'Katanya rapat "tepat waktu", tapi jam setengah sembilan baru buka laptop 😅',
    triggerPhrase: '"tepat waktu"',
    signalShort: 'Tanda Kutip Ironis',
    code: '05',
    category: 'Ironi',
    polarity: 'Ketidaksopanan',
    confidence: 87,
    accent: '#6F6EFF',
    accentText: '#FFFFFF',
    cue: 'Tanda kutip ironis menyoroti kontras janji vs realita',
  },
  {
    id: 'bara',
    charId: 'bentak',
    name: 'Bara',
    tileGradLight: 'linear-gradient(145deg, #FEE2E2 0%, #FECACA 100%)',
    tileGradDark: 'linear-gradient(145deg, #471C1F 0%, #63252A 100%)',
    headlineLight: '#DC2626',
    headlineDark: '#FB7185',
    headlineEmoji: '💢',
    emojiMotion: 'shake',
    channel: 'Grup Proyek Tim',
    utterance: 'KERJAIN SEKARANG JUGA BAGIANMU, JANGAN BIKIN SATU TIM KENA IMBASNYA!',
    triggerPhrase: 'KERJAIN SEKARANG JUGA',
    signalShort: 'CAPSLOCK Dominan',
    code: '06',
    category: 'Memarahi',
    polarity: 'Ketidaksopanan',
    confidence: 94,
    accent: '#EF4444',
    accentText: '#FFFFFF',
    cue: 'CAPSLOCK penuh (digital shouting) + kalimat imperatif keras',
  },
  {
    id: 'tegu',
    charId: 'tegur',
    name: 'Tegu',
    tileGradLight: 'linear-gradient(145deg, #FEF3C7 0%, #FDE68A 100%)',
    tileGradDark: 'linear-gradient(145deg, #473A15 0%, #614E1B 100%)',
    headlineLight: '#D97706',
    headlineDark: '#FBBF24',
    headlineEmoji: '⚠️',
    emojiMotion: 'shake',
    channel: 'Grup Kerja Organisasi',
    utterance: 'Tolong segera dilengkapi bagianmu sekarang, deadline tinggal 3 jam lagi!!!',
    triggerPhrase: '3 jam lagi!!!',
    signalShort: 'Tanda Seru !!!',
    code: '07',
    category: 'Teguran',
    polarity: 'Ketidaksopanan',
    confidence: 89,
    accent: '#F59E0B',
    accentText: '#141B38',
    cue: 'Tanda seru berulang (!!!) meningkatkan intensitas teguran publik',
  },
  {
    id: 'sambat',
    charId: 'keluh',
    name: 'Sambat',
    tileGradLight: 'linear-gradient(145deg, #F3E8FF 0%, #E9D5FF 100%)',
    tileGradDark: 'linear-gradient(145deg, #33205A 0%, #482C7D 100%)',
    headlineLight: '#7C3AED',
    headlineDark: '#C084FC',
    headlineEmoji: '😩',
    emojiMotion: 'sigh',
    channel: 'Komentar Layanan Publik',
    utterance: 'Capek banget dari pagi sistem error terus gak kelar-kelar, bikin stres deh!',
    triggerPhrase: 'Capek banget',
    signalShort: 'Muatan Emosional',
    code: '10',
    category: 'Keluhan/Emosional',
    polarity: 'Ketidaksopanan',
    confidence: 90,
    accent: '#A855F7',
    accentText: '#FFFFFF',
    cue: 'Ekspresi frustrasi emosional ("capek banget", "stres")',
  },
  {
    id: 'gema',
    charId: 'ulang',
    name: 'Gema',
    tileGradLight: 'linear-gradient(145deg, #FCE7F3 0%, #FBCFE8 100%)',
    tileGradDark: 'linear-gradient(145deg, #471A36 0%, #63244B 100%)',
    headlineLight: '#DB2777',
    headlineDark: '#F472B6',
    headlineEmoji: '🔁',
    emojiMotion: 'bounce',
    channel: 'Grup Chat Mahasiswa',
    utterance: 'WOY WOY WOY BALAS DONGGG PARAHHH BANGETTT SIH DIREAD DOANG!!!',
    triggerPhrase: 'WOY WOY WOY',
    signalShort: 'Pengulangan & !!!',
    code: '11',
    category: 'Bahasa Berulang',
    polarity: 'Ketidaksopanan',
    confidence: 95,
    accent: '#EC4899',
    accentText: '#FFFFFF',
    cue: 'Pengulangan kata + pemanjangan vokal + tanda seru berulang',
  },
]

function HighlightTriggerText({ text, trigger, accent }) {
  if (!trigger) return <AppleEmojiText text={text} />
  const idx = text.toLowerCase().indexOf(trigger.toLowerCase())
  if (idx === -1) return <AppleEmojiText text={text} />

  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + trigger.length)
  const after = text.slice(idx + trigger.length)

  return (
    <>
      <span>
        <AppleEmojiText text={before} />
      </span>
      <mark
        className="rounded-md px-1.5 py-0.5 font-bold"
        style={{
          backgroundColor: `${accent}2E`,
          color: '#FFFFFF',
          boxShadow: `inset 0 -2px 0 ${accent}`,
        }}
      >
        <AppleEmojiText text={match} />
      </mark>
      <span>
        <AppleEmojiText text={after} />
      </span>
    </>
  )
}

export default function HeroGeometricScene({
  activeIdx: controlledIdx,
  onChangeActiveIdx,
  layout = 'wide',
} = {}) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const prefersReduced = useReducedMotion()
  const [internalIdx, setInternalIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const activeIdx = typeof controlledIdx === 'number' ? controlledIdx : internalIdx
  const setActiveIdx = (nextOrUpdater) => {
    const resolved =
      typeof nextOrUpdater === 'function' ? nextOrUpdater(activeIdx) : nextOrUpdater
    if (onChangeActiveIdx) {
      onChangeActiveIdx(resolved)
    } else {
      setInternalIdx(resolved)
    }
  }

  useEffect(() => {
    preloadAppleEmojis([...HERO_SHOWCASE.map((item) => item.headlineEmoji), '🙂', '😅', '🙏'])
  }, [])

  useEffect(() => {
    if (prefersReduced || isPaused) return undefined
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SHOWCASE.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [prefersReduced, isPaused, activeIdx])

  const active = HERO_SHOWCASE[activeIdx]

  const isWide = layout === 'wide'

  return (
    <div className={`relative mx-auto w-full ${isWide ? 'max-w-5xl' : 'max-w-xl'}`}>
      {/* Subtle Breathing Ambient Glow Behind Console (-z-10, soft opacity-25) */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: active.accent }}
        className="asik-aura-breathe pointer-events-none absolute -inset-3 -z-10 rounded-[32px] opacity-25 blur-3xl transition-colors duration-700"
      />

      {/* OUTER 1.5px TRAVELING LUMINOUS BORDER BEAM WRAPPER */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative overflow-hidden rounded-[26px] p-[1.5px] shadow-[0_28px_70px_-16px_rgba(26,35,71,0.18),0_10px_28px_-8px_rgba(59,91,255,0.16)] dark:shadow-[0_32px_72px_-16px_rgba(0,0,0,0.72)]"
      >
        {/* Static Crisp Hairline Base Border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] bg-white/80 dark:bg-white/15"
        />

        {/* Animated Conic Border Light Beam (8s linear infinite, adaptive color) */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, transparent 275deg, ${active.accent} 325deg, #FFFFFF 345deg, transparent 360deg)`,
            }}
            className={`asik-border-beam pointer-events-none absolute top-1/2 left-1/2 ${
              isWide
                ? '-mt-[650px] -ml-[650px] h-[1300px] w-[1300px]'
                : '-mt-[420px] -ml-[420px] h-[840px] w-[840px]'
            }`}
          />
        )}

        {/* FLOATING FROSTED GLASS CONSOLE BODY (100% Static, Zero 3D Transform — Anti-Blur) */}
        <div className="relative z-10 overflow-hidden rounded-[24.5px] bg-white/90 p-4 backdrop-blur-xl sm:p-6 dark:bg-[#121936]/92">
          {/* Subtle Top Radial Tint Following Active Mascot */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(420px circle at 50% 0%, ${active.accent}${isDark ? '22' : '18'}, transparent 70%)`,
              transition: 'background 600ms ease',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-44"
          />

          {/* CLEAN CONSOLE TOP BAR */}
          <div className="relative z-10 mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  style={{ backgroundColor: active.accent }}
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 transition-colors duration-300"
                />
                <span
                  style={{ backgroundColor: active.accent }}
                  className="relative inline-flex h-2.5 w-2.5 rounded-full transition-colors duration-300"
                />
              </span>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                  Geo-Squad • Live Interactive
                </div>
                <div className="text-[10px] font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                  Klik karakter untuk uji deteksi
                </div>
              </div>
            </div>

            {/* Single Clean Active Mascot Status Pill */}
            <span
              style={{ borderColor: `${active.accent}66` }}
              className="allo-tnum inline-flex items-center gap-1.5 rounded-full border bg-[#F7FCFF] px-3 py-1 text-[11px] font-bold text-[#1A2347] shadow-xs transition-colors duration-300 dark:bg-[#1C254A] dark:text-[#F7FCFF]"
            >
              <span
                className="h-2 w-2 rounded-full transition-colors duration-300"
                style={{ backgroundColor: active.accent }}
              />
              {active.name} • [{active.code}]
            </span>
          </div>

          {/* MAIN CONSOLE BODY: 8 Tiles + Dark Live Terminal (side-by-side on lg in wide mode) */}
          <div className={isWide ? 'relative z-10 grid items-center gap-4 lg:grid-cols-12 lg:gap-5' : 'relative z-10'}>
          {/* 8 SLEEK ELEVATED GLASS TILES (4x2 Grid) */}
          <div className={`grid grid-cols-4 gap-2.5 ${isWide ? 'lg:col-span-5' : ''}`}>
            {HERO_SHOWCASE.map((item, idx) => {
              const isActive = idx === activeIdx
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Lihat deteksi live untuk ${item.name} (${item.category})`}
                  aria-pressed={isActive}
                  style={{
                    backgroundImage: isDark ? item.tileGradDark : item.tileGradLight,
                    borderColor: isActive
                      ? item.accent
                      : isDark
                        ? 'rgba(255, 255, 255, 0.10)'
                        : 'rgba(214, 229, 242, 0.85)',
                    outlineColor: item.accent,
                    boxShadow: isActive
                      ? `0 12px 24px -6px ${item.accent}${isDark ? '66' : '55'}, 0 0 0 1px ${item.accent}40`
                      : undefined,
                  }}
                  className={`group relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border-2 p-1.5 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isActive
                      ? 'z-20 -translate-y-1.5 opacity-100'
                      : 'z-0 opacity-85 hover:z-10 hover:-translate-y-1 hover:opacity-100 hover:shadow-md'
                  }`}
                >
                  {/* Subtle Top Glass Sheen */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-2xl bg-gradient-to-b from-white/40 to-transparent dark:from-white/12"
                  />

                  {/* Mascot SVG Avatar (smooth levitation + dynamic colored ring when active) */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className={`inline-flex aspect-square items-center justify-center rounded-full leading-none transition-shadow duration-300 ${
                        !prefersReduced
                          ? isActive
                            ? 'asik-keycap-levitate'
                            : 'asik-mascot-float'
                          : ''
                      }`}
                      style={{
                        ...(!prefersReduced && !isActive
                          ? { animationDelay: `${(idx % 4) * 0.35}s` }
                          : {}),
                        ...(isActive
                          ? {
                              boxShadow: `0 0 0 2.5px ${item.accent}, 0 6px 14px -3px ${item.accent}75`,
                            }
                          : {}),
                      }}
                    >
                      <GeoSquadAvatar
                        character={item.charId}
                        size={52}
                        isDark={isDark}
                        selected={false}
                        interactive
                        clickable={false}
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none -mt-1 h-1.5 w-8 rounded-full bg-[#1A2347]/25 blur-[2px] dark:bg-black/45 ${
                        isActive && !prefersReduced ? 'asik-keycap-shadow-sync' : ''
                      }`}
                    />
                  </div>

                  {/* Clean Frosted Name Pill */}
                  <span
                    className={`relative z-10 mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-none backdrop-blur-sm ${
                      isActive
                        ? 'bg-[#1A2347] text-white shadow-xs dark:bg-white dark:text-[#141B38]'
                        : 'bg-white/85 text-[#1A2347] dark:bg-[#141B38]/80 dark:text-[#F7FCFF]'
                    }`}
                  >
                    {item.name}
                  </span>
                </button>
              )
            })}
          </div>

          {/* PRECISION DARK TERMINAL (IndoBERTweet • Live Preview) */}
          <div className={isWide ? 'lg:col-span-7' : 'relative z-10 mt-4'}>
            <div
              style={{
                borderColor: `${active.accent}66`,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 12px 28px -10px ${active.accent}40`,
              }}
              className="relative overflow-hidden rounded-2xl border bg-[#0F172A] p-4 text-[#F7FCFF] transition-all duration-300 sm:p-5 dark:bg-[#0B1226]"
            >
              {/* Super-Thin Auto-Cycle Progress Bar (2px, 4.5s, pauses on hover) */}
              <div className="absolute inset-x-0 top-0 h-[2px] bg-white/10">
                {!prefersReduced && !isPaused ? (
                  <motion.div
                    key={`cycle-${activeIdx}`}
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                    style={{ backgroundColor: active.accent }}
                    className="h-full"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: active.accent, width: isPaused ? '55%' : '100%' }}
                    className="h-full opacity-75 transition-all duration-300"
                  />
                )}
              </div>

              {/* Terminal Header: Live Pulse + Mini Waveform + 8 Clickable Dots */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  style={{ color: active.headlineDark }}
                  className="inline-flex items-center gap-2 text-xs font-semibold transition-colors duration-300"
                >
                  <span className="relative flex h-2 w-2">
                    <span
                      style={{ backgroundColor: active.accent }}
                      className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 transition-colors duration-300"
                    />
                    <span
                      style={{ backgroundColor: active.accent }}
                      className="relative inline-flex h-2 w-2 rounded-full transition-colors duration-300"
                    />
                  </span>
                  <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
                    {[0, 0.2, 0.4, 0.15].map((delay, i) => (
                      <span
                        key={i}
                        style={{
                          height: i % 2 === 0 ? '9px' : '12px',
                          animationDelay: `${delay}s`,
                          backgroundColor: active.accent,
                        }}
                        className="asik-eq-bar w-[2px] rounded-full opacity-90 transition-colors duration-300"
                      />
                    ))}
                  </span>
                  <span>BahasaAsik • Live Preview</span>
                </div>

                <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih contoh simulasi">
                  {HERO_SHOWCASE.map((sample, idx) => {
                    const selected = idx === activeIdx
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={`Contoh ${sample.name} (${sample.category})`}
                        onClick={() => setActiveIdx(idx)}
                        style={selected ? { backgroundColor: active.accent } : undefined}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          selected
                            ? 'w-6'
                            : 'w-2 bg-white/25 hover:bg-white/55'
                        }`}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Crossfade Single-Cell Content (Snappy, Zero Flicker, Steady Height) */}
              <div className="mt-3.5 grid min-h-[178px]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={active.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="col-start-1 row-start-1"
                  >
                    {/* Channel + Integrated Signal Pill Row */}
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                        <MessageSquare
                          style={{ color: active.headlineDark }}
                          className="h-3.5 w-3.5 transition-colors duration-300"
                        />
                        <span>{active.channel}</span>
                      </div>

                      <span
                        style={{
                          borderColor: `${active.accent}4D`,
                          backgroundColor: `${active.accent}16`,
                        }}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold text-slate-100 transition-colors duration-300"
                      >
                        <Zap className="h-3 w-3 shrink-0" style={{ color: active.headlineDark }} />
                        <span>
                          Sinyal: <AppleEmojiText text={active.signalShort} />
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <motion.div
                        key={`avatar-${active.id}`}
                        initial={prefersReduced ? false : { scale: 0.88, y: 4 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                        style={{
                          border: `2px solid ${active.accent}`,
                          boxShadow: `0 0 14px -2px ${active.accent}66`,
                        }}
                        className="inline-flex aspect-square shrink-0 items-center justify-center rounded-full p-0.5 leading-none"
                      >
                        <GeoSquadAvatar
                          character={active.charId}
                          size="md"
                          isDark
                          selected={false}
                          interactive
                          clickable={false}
                        />
                      </motion.div>

                      {/* Message Box with Live AI Scan Shimmer & Paralinguistic Highlight */}
                      <div
                        style={{ borderColor: `${active.accent}52` }}
                        className="relative min-w-0 flex-1 overflow-hidden rounded-xl border bg-[#162038] p-3 transition-colors duration-300"
                      >
                        {!prefersReduced && (
                          <div
                            key={`scan-${active.id}-${activeIdx}`}
                            aria-hidden="true"
                            style={{
                              backgroundImage: `linear-gradient(90deg, transparent, ${active.accent}3D, transparent)`,
                            }}
                            className="asik-scan-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2"
                          />
                        )}
                        <p className="relative z-10 text-sm leading-relaxed font-medium text-white sm:text-[15px]">
                          &ldquo;
                          <HighlightTriggerText
                            text={active.utterance}
                            trigger={active.triggerPhrase}
                            accent={active.accent}
                          />
                          &rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Result Metadata Strip + Glowing Confidence Bar */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors duration-300"
                          style={{ backgroundColor: active.accent, color: active.accentText }}
                        >
                          [{active.code}] {active.category}
                        </span>
                        <span
                          style={{ borderColor: `${active.accent}40` }}
                          className="rounded-full border bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors duration-300"
                        >
                          {active.polarity}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          style={{ color: active.headlineDark }}
                          className="allo-tnum text-xs font-bold transition-colors duration-300"
                        >
                          {active.confidence}%
                        </span>
                        <div className="relative h-2 w-20 overflow-hidden rounded-full bg-white/15">
                          <motion.div
                            key={`bar-${active.id}`}
                            initial={prefersReduced ? { width: `${active.confidence}%` } : { width: '0%' }}
                            animate={{ width: `${active.confidence}%` }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="relative h-full rounded-full"
                            style={{
                              backgroundColor: active.accent,
                              boxShadow: `0 0 10px ${active.accent}`,
                            }}
                          >
                            <span
                              aria-hidden="true"
                              style={{ boxShadow: `0 0 8px 2px ${active.accent}` }}
                              className="absolute top-1/2 right-0 h-2 w-2 -translate-y-1/2 rounded-full bg-white"
                            />
                          </motion.div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5 text-xs text-slate-300">
                      <CheckCircle2
                        style={{ color: active.headlineDark }}
                        className="h-3.5 w-3.5 shrink-0 transition-colors duration-300"
                      />
                      <span>
                        <AppleEmojiText text={active.cue} />
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
          </div>

          {/* Micro Console Footer (Integrated Status — Zero Hanging Chips) */}
          <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-medium text-[#4B587C] dark:text-[#B8C5E6]">
            <span className="allo-tnum inline-flex items-center gap-1.5 font-semibold">
              <span
                style={{ backgroundColor: active.accent }}
                className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
              />
              8/11 Geo-Squad Live • BahasaAsik Ready
            </span>
            <span className="allo-tnum text-[10px] opacity-80">
              {isPaused ? 'Dijeda saat hover' : 'Auto-cycle 4,5 dtk'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
