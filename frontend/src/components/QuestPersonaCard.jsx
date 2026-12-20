import { useEffect, useId, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { Download, Flame, Loader2, RotateCcw } from 'lucide-react'
import AsikLogo from './AsikLogo.tsx'
import { AppleEmojiText } from './AppleEmoji.jsx'
import GeoSquadAvatar, { GEO_SQUAD_BY_CODE } from './GeoSquadAvatar.jsx'

// Calibrated 11-Mascot Vivid Palette (Primary + Deep Accent, zero washed-out pastels)
export const MASCOT_PERSONA_PALETTE = {
  1: { primary: '#0D9488', deep: '#0F766E' }, // Sapa — Teal Segar
  2: { primary: '#0284C7', deep: '#0369A1' }, // Rama — Sky Blue Cerah
  3: { primary: '#2563EB', deep: '#1D4ED8' }, // Sindi — Royal Blue
  4: { primary: '#E11D48', deep: '#BE123C' }, // Cemo — Crimson Red
  5: { primary: '#4F46E5', deep: '#4338CA' }, // Roni — Indigo
  6: { primary: '#DC2626', deep: '#B91C1C' }, // Bara — Fiery Red
  7: { primary: '#D97706', deep: '#B45309' }, // Tegu — Vivid Amber/Gold
  8: { primary: '#C026D3', deep: '#A21CAF' }, // Ceci — Fuchsia/Magenta
  9: { primary: '#EA580C', deep: '#C2410C' }, // Pantik — Vivid Orange
  10: { primary: '#7C3AED', deep: '#6D28D9' }, // Sambat — Deep Violet
  11: { primary: '#DB2777', deep: '#BE185D' }, // Gema — Berry/Hot Pink
}

export function getMascotPersonaPalette(code) {
  return MASCOT_PERSONA_PALETTE[Number(code)] || MASCOT_PERSONA_PALETTE[3]
}

export default function QuestPersonaCard({
  persona,
  totalCount,
  correctCount,
  wrongCount,
  maxStreak,
  newlyUnlockedCodes = [],
  totalUnlockedCount = 11,
  batchCode = 'BEBAS',
  cosmetics = null,
  isDark = false,
  onPlayAgainRandomized,
}) {
  const cardRef = useRef(null)
  const wiggleTimerRef = useRef(null)
  const spineGradId = useId()
  const prefersReducedMotion = useReducedMotion()
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(null)
  const [isAvatarHovered, setIsAvatarHovered] = useState(false)
  const [isAvatarWiggling, setIsAvatarWiggling] = useState(false)

  useEffect(() => {
    return () => {
      if (wiggleTimerRef.current) clearTimeout(wiggleTimerRef.current)
    }
  }, [])

  const triggerAvatarWiggle = () => {
    if (prefersReducedMotion || exporting) return
    setIsAvatarWiggling(false)
    if (wiggleTimerRef.current) clearTimeout(wiggleTimerRef.current)
    requestAnimationFrame(() => {
      setIsAvatarWiggling(true)
      wiggleTimerRef.current = setTimeout(() => setIsAvatarWiggling(false), 460)
    })
  }

  const dominantMember = GEO_SQUAD_BY_CODE[persona?.dominantCode] || GEO_SQUAD_BY_CODE[1]
  const palette = getMascotPersonaPalette(dominantMember.code)
  const accentHex = palette.primary
  const deepHex = palette.deep
  const lightTint = dominantMember.lightBg

  const safeTotal = Math.max(0, Number(totalCount) || 0)
  const safeCorrect = Math.max(0, Number(correctCount) || 0)
  const accuracyPct = safeTotal > 0 ? Math.round((safeCorrect / safeTotal) * 100) : 0

  const newlyUnlockedMembers = newlyUnlockedCodes
    .map((code) => GEO_SQUAD_BY_CODE[Number(code)])
    .filter(Boolean)
  const visibleUnlocked = newlyUnlockedMembers.slice(0, 3)
  const extraUnlockedCount = Math.max(0, newlyUnlockedMembers.length - visibleUnlocked.length)

  const handlePointerMove = (e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1)
    const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1)
    el.style.setProperty('--pointer-x', `${x}%`)
    el.style.setProperty('--pointer-y', `${y}%`)
    el.style.setProperty('--foil-opacity', '1')
  }

  const handlePointerLeave = () => {
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--foil-opacity', '0')
  }

  const handleSavePng = async () => {
    if (!cardRef.current || exporting) return
    setIsAvatarHovered(false)
    setIsAvatarWiggling(false)
    setExporting(true)
    setExportError(null)
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        filter: (node) => !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
      })
      const link = document.createElement('a')
      const safeTitle = (persona?.title || 'persona').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      link.download = `asik-wrapped-${safeTitle}.png`
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch {
      setExportError('Gagal mengekspor gambar PNG. Coba ulangi beberapa saat lagi.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[396px] flex-col items-center">
      {/* COLLECTIBLE WRAPPED CARD — Asymmetric Top-Left Arch + Vertical Silver Metallic Spine (Zero 3D Transform) */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          '--pointer-x': '50%',
          '--pointer-y': '50%',
          '--foil-opacity': '0',
          boxShadow: isDark
            ? `0 28px 70px -14px rgba(0, 0, 0, 0.78), 0 14px 36px -10px ${accentHex}58, 0 0 0 1.5px rgba(255, 255, 255, 0.22)`
            : `0 26px 64px -14px ${deepHex}4A, 0 12px 28px -10px rgba(15, 23, 42, 0.22), 0 0 0 1.5px rgba(255, 255, 255, 0.92)`,
        }}
        className="relative flex w-full overflow-hidden rounded-tl-[116px] rounded-tr-3xl rounded-br-3xl rounded-bl-3xl bg-white text-slate-900 select-none"
      >
        {/* Interactive 2D Holographic Foil Sheen (excluded from PNG export) */}
        <div
          data-export-ignore="true"
          aria-hidden="true"
          style={{
            opacity: 'var(--foil-opacity, 0)',
            backgroundImage:
              'radial-gradient(280px circle at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(255,255,255,0.48) 0%, rgba(28,227,200,0.16) 28%, rgba(111,110,255,0.14) 52%, rgba(243,168,242,0.16) 72%, transparent 86%), linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.38) 48%, rgba(251,191,36,0.12) 54%, transparent 76%)',
          }}
          className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] mix-blend-soft-light transition-opacity duration-300"
        />

        {/* LEFT MAIN BODY (~78% width) */}
        <div
          style={{
            backgroundImage: `radial-gradient(125% 78% at 32% 16%, ${accentHex} 0%, ${deepHex}E6 32%, ${accentHex}52 54%, #F8FAFC 76%, #FFFFFF 100%)`,
          }}
          className="relative z-10 flex w-[78%] flex-col justify-between px-5 pt-7 pb-5"
        >
          {/* Subtle CSS Micro-Grain Texture (100% crisp in Firefox & html-to-image, zero feTurbulence) */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                'radial-gradient(rgba(15, 23, 42, 0.065) 0.75px, transparent 0.75px), radial-gradient(rgba(255, 255, 255, 0.16) 0.75px, transparent 0.75px)',
              backgroundSize: '10px 10px',
              backgroundPosition: '0 0, 5px 5px',
            }}
            className="pointer-events-none absolute inset-0 opacity-70"
          />

          {/* Subtle Vivid Highlight Halo behind Avatar */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle, rgba(255, 255, 255, 0.34) 0%, transparent 68%)`,
            }}
            className="pointer-events-none absolute top-4 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full"
          />

          {/* Top-Center Large Circular Mascot Portrait Frame (Tactile 2D Hover & Click Wiggle) */}
          <style>{`
            @keyframes asikWrappedWiggle {
              0% { transform: scale(1.1) translateY(-6px) rotate(-3deg); }
              25% { transform: scale(1.14) translateY(-9px) rotate(6deg); }
              55% { transform: scale(1.08) translateY(-4px) rotate(-6deg); }
              80% { transform: scale(1.11) translateY(-7px) rotate(2deg); }
              100% { transform: scale(1.1) translateY(-6px) rotate(-3deg); }
            }
            .asik-wrapped-wiggle {
              animation: asikWrappedWiggle 440ms cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            @media (prefers-reduced-motion: reduce) {
              .asik-wrapped-wiggle {
                animation: none;
              }
            }
          `}</style>
          <button
            type="button"
            onClick={triggerAvatarWiggle}
            onMouseEnter={() => setIsAvatarHovered(true)}
            onMouseLeave={() => setIsAvatarHovered(false)}
            onFocus={() => setIsAvatarHovered(true)}
            onBlur={() => setIsAvatarHovered(false)}
            aria-label={`Sapa maskot dominan ${dominantMember.name}`}
            className="group relative z-10 flex cursor-pointer flex-col items-center border-0 bg-transparent p-0 focus-visible:outline-none"
          >
            <div className="relative overflow-visible">
              {/* Soft Colored Outer Ring Glow on Hover (excluded from PNG export) */}
              <div
                data-export-ignore="true"
                aria-hidden="true"
                style={{
                  boxShadow: `0 0 0 5px ${accentHex}34, 0 0 30px 4px ${accentHex}66`,
                }}
                className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              />

              <div
                style={{
                  background: `radial-gradient(circle at 50% 28%, #FFFFFF 0%, ${lightTint} 78%, ${accentHex}24 100%)`,
                  boxShadow: `inset 0 6px 16px rgba(15, 23, 42, 0.12), 0 14px 30px -8px ${deepHex}75`,
                }}
                className="relative flex h-40 w-40 items-center justify-center overflow-visible rounded-full border-4 border-white sm:h-44 sm:w-44"
              >
                <div
                  className={`flex items-center justify-center overflow-visible transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105 motion-safe:group-hover:-rotate-2 motion-safe:group-focus-visible:-translate-y-1 motion-safe:group-focus-visible:scale-105 motion-safe:group-focus-visible:-rotate-2 ${
                    isAvatarWiggling && !prefersReducedMotion ? 'asik-wrapped-wiggle' : ''
                  }`}
                >
                  <GeoSquadAvatar
                    character={dominantMember.id}
                    mood={dominantMember.defaultMood}
                    size={130}
                    isDark={false}
                    selected={false}
                    interactive={!exporting && !prefersReducedMotion}
                    clickable={false}
                    popOutMode={!exporting}
                    popOutActive={isAvatarHovered && !exporting}
                  />
                </div>
              </div>
            </div>

            {/* Dominant Badge Pill (lifts smoothly on group hover) */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: `${accentHex}55`,
                color: deepHex,
                boxShadow: `0 6px 16px -6px ${deepHex}45`,
              }}
              className="relative z-10 -mt-3.5 inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[10px] font-extrabold tracking-wide uppercase transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:-translate-y-0.5"
            >
              <AppleEmojiText text={persona?.badge || 'ASIK!'} />
            </div>
          </button>

          {/* Bold Editorial Typography & Dense Stats */}
          <div className="relative z-10 mt-4 text-left">
            <h3 className="text-[26px] leading-[1.04] font-black tracking-tight text-[#0F172A] uppercase sm:text-[28px]">
              <AppleEmojiText text={persona?.title || 'DETEKTIF PRAGMATIK'} />
            </h3>

            <p className="mt-1.5 text-[11px] leading-snug font-bold text-slate-600">
              Maskot Dominan:{' '}
              <span style={{ color: deepHex }} className="font-extrabold">
                {dominantMember.name} • {dominantMember.categoryName}
              </span>
            </p>

            {/* Compact 3-Column Bold Editorial Stats Strip */}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-900/12 pt-3">
              <div>
                <div className="text-[9px] font-extrabold tracking-[0.12em] text-slate-500 uppercase">
                  AKURASI
                </div>
                <div className="allo-tnum mt-0.5 text-lg leading-none font-black text-[#0F172A]">
                  {accuracyPct}%
                </div>
                <div className="allo-tnum mt-0.5 text-[10px] font-bold text-slate-500">
                  {safeCorrect}/{safeTotal} benar
                </div>
              </div>

              <div className="border-l border-slate-900/10 pl-2">
                <div className="text-[9px] font-extrabold tracking-[0.12em] text-slate-500 uppercase">
                  STREAK
                </div>
                <div
                  style={{ color: deepHex }}
                  className="allo-tnum mt-0.5 inline-flex items-center gap-0.5 text-lg leading-none font-black"
                >
                  <Flame className="h-3.5 w-3.5 shrink-0" />
                  {maxStreak}x
                </div>
                <div className="allo-tnum mt-0.5 text-[10px] font-bold text-slate-500">
                  {wrongCount} salah
                </div>
              </div>

              <div className="border-l border-slate-900/10 pl-2">
                <div className="text-[9px] font-extrabold tracking-[0.12em] text-slate-500 uppercase">
                  TERBUKA
                </div>
                <div className="allo-tnum mt-0.5 text-lg leading-none font-black text-[#0F172A]">
                  {totalUnlockedCount}/11
                </div>
                <div className="mt-0.5 text-[10px] font-bold text-slate-500">Geo-Squad</div>
              </div>
            </div>

            {/* Bottom-Left Compact 1-Row Newly Unlocked Mascot Pills */}
            <div className="mt-3.5 border-t border-slate-900/10 pt-2.5">
              {visibleUnlocked.length > 0 ? (
                <div className="flex items-center gap-1.5 overflow-hidden">
                  {visibleUnlocked.map((m) => (
                    <span
                      key={m.id}
                      style={{ borderColor: `${accentHex}38` }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-slate-50 py-0.5 pr-2 pl-1 text-[10px] font-extrabold text-slate-800"
                    >
                      <GeoSquadAvatar
                        character={m.id}
                        mood={m.defaultMood}
                        size={16}
                        isDark={false}
                        interactive={false}
                        clickable={false}
                      />
                      <span>{m.name}</span>
                    </span>
                  ))}
                  {extraUnlockedCount > 0 && (
                    <span className="allo-tnum shrink-0 rounded-full bg-slate-900/8 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                      +{extraUnlockedCount}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                  <span>&ldquo;Beda Budaya, Tetap Asik.&rdquo;</span>
                  <span style={{ color: deepHex }} className="font-extrabold">
                    #ASIK2026
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT VERTICAL METALLIC SPINE (~22% width) with Smooth S-Curve SVG Boundary */}
        <div
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 3px), linear-gradient(170deg, #F8FAFC 0%, #CBD5E1 24%, #F1F5F9 48%, #94A3B8 72%, #E2E8F0 88%, #CBD5E1 100%)',
          }}
          className="relative z-20 flex w-[22%] flex-col items-center justify-between py-5 text-[#0F172A]"
        >
          {/* Smooth S-Curve Left Seam (pure inline SVG, 100% html-to-image PNG safe) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 520"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-y-0 -left-[16px] h-full w-[18px]"
          >
            <defs>
              <linearGradient id={spineGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="25%" stopColor="#CBD5E1" />
                <stop offset="50%" stopColor="#F1F5F9" />
                <stop offset="75%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </linearGradient>
            </defs>
            <path
              d="M 24 0 L 14 0 C 2 110, 22 210, 10 325 C 2 405, 18 465, 12 520 L 24 520 Z"
              fill={`url(#${spineGradId})`}
            />
            <path
              d="M 14 0 C 2 110, 22 210, 10 325 C 2 405, 18 465, 12 520"
              fill="none"
              stroke="rgba(255, 255, 255, 0.78)"
              strokeWidth="1.5"
            />
          </svg>

          {/* 1. Top: Mini ASIK! Logo + 2026 WRAPPED */}
          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/85 shadow-xs ring-1 ring-slate-900/10">
              <AsikLogo size="xs" showText={false} />
            </div>
            <span
              style={{ writingMode: 'vertical-rl' }}
              className="allo-tnum text-[11px] font-black tracking-[0.16em] text-[#0F172A] uppercase"
            >
              2026 WRAPPED
            </span>
          </div>

          {/* 2. Middle: Category / Persona Status in Deep Dominant Accent */}
          <div className="relative z-10 my-2 flex items-center justify-center">
            <span
              style={{ writingMode: 'vertical-rl', color: deepHex }}
              className="text-[10px] font-black tracking-[0.18em] uppercase"
            >
              PERSONA KOMUNIKASIMU
            </span>
          </div>

          {/* 3. Bottom: Thin Divider + Batch/Room Code */}
          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <span aria-hidden="true" className="h-6 w-[1.5px] rounded-full bg-slate-900/25" />
            <span
              style={{ writingMode: 'vertical-rl' }}
              className="allo-tnum text-[10px] font-extrabold tracking-[0.14em] text-slate-700 uppercase"
            >
              {batchCode}
            </span>
          </div>
        </div>
      </div>

      {exportError && (
        <p className="mt-2 text-xs font-medium text-[#E11D48] dark:text-[#FB7185]">{exportError}</p>
      )}

      {/* Card Action Buttons (Compact & Centered) */}
      <div className="mt-4 flex w-full items-center justify-center gap-2.5">
        <button
          type="button"
          disabled={exporting}
          onClick={handleSavePng}
          className="btn-gradient-cyber inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold whitespace-nowrap disabled:opacity-55"
        >
          {exporting ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              Menyimpan PNG...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 shrink-0" />
              Simpan Kartu (PNG)
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onPlayAgainRandomized}
          className="glass-panel glass-panel-hover inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold whitespace-nowrap text-[#1A2347] dark:text-[#F7FCFF]"
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-[#3B5BFF] dark:text-[#1CE3C8]" />
          Main Lagi
        </button>
      </div>
    </div>
  )
}
