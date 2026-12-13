import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { Award, CheckCircle2, Download, Flame, Loader2, RotateCcw, XCircle } from 'lucide-react'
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
  isDark = false,
  onPlayAgainRandomized,
}) {
  const cardRef = useRef(null)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(null)

  const dominantMember = GEO_SQUAD_BY_CODE[persona?.dominantCode] || GEO_SQUAD_BY_CODE[1]
  const palette = getMascotPersonaPalette(dominantMember.code)
  const accentHex = palette.primary
  const deepHex = palette.deep
  const lightTint = dominantMember.lightBg
  const newlyUnlockedMembers = newlyUnlockedCodes
    .map((code) => GEO_SQUAD_BY_CODE[Number(code)])
    .filter(Boolean)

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
    setExporting(true)
    setExportError(null)
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        filter: (node) => !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
      })
      const link = document.createElement('a')
      const safeTitle = (persona?.title || 'persona').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      link.download = `asik-persona-${safeTitle}.png`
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

  const cardSurfaceStyle = isDark
    ? {
        backgroundImage: `radial-gradient(circle at 85% 15%, ${accentHex}38 0%, transparent 52%), radial-gradient(circle at 12% 88%, ${deepHex}2E 0%, transparent 48%), linear-gradient(150deg, #0F172A 0%, #141B38 52%, #0B1224 100%)`,
        boxShadow: `0 26px 64px -14px rgba(0, 0, 0, 0.72), 0 12px 32px -10px ${accentHex}55, 0 0 0 1px ${accentHex}45`,
      }
    : {
        backgroundImage: `radial-gradient(circle at 88% 12%, ${accentHex}29 0%, transparent 50%), radial-gradient(circle at 10% 90%, ${deepHex}20 0%, transparent 46%), linear-gradient(150deg, #FFFFFF 0%, ${lightTint} 54%, #FFFDF9 100%)`,
        boxShadow: `0 24px 60px -14px ${deepHex}52, 0 10px 28px -10px rgba(15, 23, 42, 0.22), 0 0 0 1px ${accentHex}40`,
      }

  const dotPatternStyle = {
    backgroundImage: isDark
      ? 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)'
      : 'radial-gradient(rgba(26,35,71,0.07) 1px, transparent 1px)',
    backgroundSize: '18px 18px',
  }

  return (
    <div className="mx-auto flex max-w-[440px] flex-col items-center">
      {/* ADAPTIVE SPOTIFY WRAPPED TRADING CARD + INTERACTIVE HOLOGRAPHIC FOIL (Anti-Blur, No 3D Tilt) */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          ...cardSurfaceStyle,
          '--pointer-x': '50%',
          '--pointer-y': '50%',
          '--foil-opacity': '0',
        }}
        className={`relative w-full overflow-hidden rounded-3xl border-2 p-5 shadow-2xl transition-shadow duration-300 sm:p-6 ${
          isDark ? 'border-white/20 text-white' : 'border-white/95 text-slate-900'
        }`}
      >
        {/* Interactive Holographic Foil Sheen + Specular Glare (excluded from PNG export) */}
        <div
          data-export-ignore="true"
          aria-hidden="true"
          style={{
            opacity: 'var(--foil-opacity, 0)',
            backgroundImage: isDark
              ? 'radial-gradient(280px circle at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(255,255,255,0.22) 0%, rgba(28,227,200,0.16) 28%, rgba(111,110,255,0.14) 52%, rgba(243,168,242,0.12) 72%, transparent 85%), linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.16) 46%, rgba(251,191,36,0.12) 52%, transparent 74%)'
              : 'radial-gradient(280px circle at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(255,255,255,0.55) 0%, rgba(28,227,200,0.18) 28%, rgba(111,110,255,0.15) 52%, rgba(243,168,242,0.18) 72%, transparent 86%), linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.45) 46%, rgba(251,191,36,0.14) 52%, transparent 74%)',
          }}
          className={`pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300 ${
            isDark ? 'mix-blend-overlay' : 'mix-blend-soft-light'
          }`}
        />

        {/* Subtle Glowing Border Highlight Following Cursor (excluded from PNG export) */}
        <div
          data-export-ignore="true"
          aria-hidden="true"
          style={{
            opacity: 'var(--foil-opacity, 0)',
            background: `radial-gradient(220px circle at var(--pointer-x, 50%) var(--pointer-y, 50%), ${accentHex}99, transparent 70%)`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '1.5px',
          }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
        />
        {/* Subtle Dot-Grid Texture */}
        <div
          aria-hidden="true"
          style={dotPatternStyle}
          className="pointer-events-none absolute inset-0 opacity-75"
        />

        {/* Soft Blurred Ambient Radial Orbs (clean, no dark corner blocks) */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: accentHex }}
          className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full blur-3xl ${
            isDark ? 'opacity-25' : 'opacity-20'
          }`}
        />
        <div
          aria-hidden="true"
          style={{ backgroundColor: accentHex }}
          className={`pointer-events-none absolute -bottom-14 -left-10 h-36 w-36 rounded-full blur-3xl ${
            isDark ? 'opacity-20' : 'opacity-18'
          }`}
        />

        {/* Top Brand Row */}
        <div
          className={`relative z-10 flex items-center justify-between gap-2 border-b pb-4 ${
            isDark ? 'border-white/12' : 'border-slate-900/10'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <AsikLogo size="sm" showText={false} />
            <div className="text-left leading-tight">
              <div className={`text-sm font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ASIK<span style={{ color: accentHex }}>!</span>
              </div>
              <div className={`text-[10px] font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                A Game by Ruang Santun • Telkom University
              </div>
            </div>
          </div>
          <span
            style={{
              backgroundColor: accentHex,
              color: '#FFFFFF',
              boxShadow: `0 4px 12px -2px ${deepHex}66`,
            }}
            className="allo-tnum rounded-full px-3 py-0.5 text-[10px] font-extrabold tracking-wide"
          >
            {batchCode}
          </span>
        </div>

        {/* Centerpiece: Dominant Mascot + Persona Title */}
        <div className="relative z-10 mt-5 text-center">
          <span
            style={{
              backgroundColor: isDark ? `${accentHex}30` : '#FFFFFFE6',
              borderColor: `${accentHex}85`,
              color: isDark ? '#F8FAFC' : deepHex,
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold shadow-xs backdrop-blur-sm"
          >
            <Award className="h-3.5 w-3.5" style={{ color: accentHex }} />
            <AppleEmojiText text={`PERSONA KOMUNIKASIMU • ${persona?.badge || 'ASIK!'}`} />
          </span>

          <div className="mt-3.5 flex justify-center">
            <div
              style={{
                borderColor: `${accentHex}75`,
                boxShadow: `0 12px 32px -10px ${deepHex}${isDark ? '66' : '55'}`,
              }}
              className={`rounded-2xl border p-3.5 backdrop-blur-md ${
                isDark
                  ? 'bg-white/8'
                  : 'bg-white/90'
              }`}
            >
              <div
                style={{
                  border: `2.5px solid ${accentHex}`,
                  boxShadow: `0 6px 18px -4px ${accentHex}66`,
                }}
                className="inline-flex aspect-square items-center justify-center rounded-full p-1 leading-none"
              >
                <GeoSquadAvatar
                  character={dominantMember.id}
                  mood={dominantMember.defaultMood}
                  size="xl"
                  isDark={isDark}
                  selected={false}
                  interactive={false}
                  clickable={false}
                />
              </div>
            </div>
          </div>

          <h3 className={`mt-3.5 text-2xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <AppleEmojiText text={persona?.title || 'Detektif Pragmatik'} />
          </h3>
          <p className={`mx-auto mt-1 max-w-[34ch] text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <AppleEmojiText text={persona?.subtitle} />
          </p>
          <div
            className={`mt-2 text-[11px] font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}
          >
            Maskot Dominan:{' '}
            <span style={{ color: isDark ? dominantMember.bodyColor : deepHex }}>
              {dominantMember.name} ({dominantMember.categoryName})
            </span>
          </div>
        </div>

        {/* Explicit Session Stats Grid */}
        <div className="relative z-10 mt-5 grid grid-cols-3 gap-2.5">
          <div
            className={`rounded-xl border p-3 text-center backdrop-blur-md ${
              isDark
                ? 'border-white/12 bg-white/8'
                : 'border-slate-200/80 bg-white/80 shadow-xs'
            }`}
          >
            <div className={`text-[10px] font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Total Soal
            </div>
            <div className={`allo-tnum mt-1 text-lg font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {totalCount} Soal
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 text-center backdrop-blur-md ${
              isDark
                ? 'border-white/12 bg-white/8'
                : 'border-slate-200/80 bg-white/80 shadow-xs'
            }`}
          >
            <div className={`text-[10px] font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Hasil Sesi
            </div>
            <div className="allo-tnum mt-1 flex items-center justify-center gap-1.5 text-sm font-extrabold">
              <span className={`inline-flex items-center gap-0.5 ${isDark ? 'text-[#1CE3C8]' : 'text-emerald-700'}`}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {correctCount}
              </span>
              <span className={isDark ? 'text-white/30' : 'text-slate-300'}>•</span>
              <span className={`inline-flex items-center gap-0.5 ${isDark ? 'text-[#FB7185]' : 'text-rose-600'}`}>
                <XCircle className="h-3.5 w-3.5" />
                {wrongCount}
              </span>
            </div>
            <div className={`text-[10px] font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {correctCount} Benar • {wrongCount} Salah
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 text-center backdrop-blur-md ${
              isDark
                ? 'border-[#FBBF24]/35 bg-[#FBBF24]/14'
                : 'border-amber-300/80 bg-amber-50/90 shadow-xs'
            }`}
          >
            <div className={`text-[10px] font-semibold ${isDark ? 'text-amber-200' : 'text-amber-800'}`}>
              Streak Tertinggi
            </div>
            <div
              className={`allo-tnum mt-1 inline-flex items-center justify-center gap-1 text-lg font-extrabold ${
                isDark ? 'text-[#FBBF24]' : 'text-amber-600'
              }`}
            >
              <Flame className="h-4 w-4" />
              {maxStreak}x
            </div>
          </div>
        </div>

        {/* Unlocked Mascots Section */}
        <div
          className={`relative z-10 mt-5 rounded-xl border p-3.5 backdrop-blur-md ${
            isDark
              ? 'border-white/12 bg-white/8'
              : 'border-slate-200/80 bg-white/80 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {newlyUnlockedMembers.length > 0
                ? 'Maskot Baru Terbuka Sesi Ini'
                : 'Progres Koleksi Maskot'}
            </span>
            <span
              style={{
                backgroundColor: isDark ? `${accentHex}2A` : `${accentHex}22`,
                color: isDark ? '#F8FAFC' : '#1A2347',
              }}
              className="allo-tnum rounded-full px-2 py-0.5 text-[11px] font-bold"
            >
              {totalUnlockedCount} / 11
            </span>
          </div>

          {newlyUnlockedMembers.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {newlyUnlockedMembers.map((m) => (
                <div
                  key={m.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                    isDark
                      ? 'border-white/15 bg-[#141B38]/90 text-white'
                      : 'border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <GeoSquadAvatar
                    character={m.id}
                    mood={m.defaultMood}
                    size="xs"
                    isDark={isDark}
                    interactive={false}
                    clickable={false}
                  />
                  <span className="text-xs font-bold">{m.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className={`mt-1.5 text-[11px] ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Terus mainkan sesi acak baru untuk menguji seluruh 11 kategori pragmatik Geo-Squad ASIK!
            </p>
          )}
        </div>

        {/* Footer Tagline inside Card */}
        <div
          className={`relative z-10 mt-4 flex items-center justify-between text-[10px] font-semibold ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <span>&ldquo;Beda Budaya, Tetap Asik.&rdquo;</span>
          <span className="allo-tnum font-bold" style={{ color: isDark ? accentHex : '#3B5BFF' }}>
            #ASIKRuangSantun
          </span>
        </div>
      </div>

      {exportError && (
        <p className="mt-2 text-xs font-medium text-[#E11D48] dark:text-[#FB7185]">{exportError}</p>
      )}

      {/* Card Action Buttons */}
      <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          disabled={exporting}
          onClick={handleSavePng}
          className="btn-gradient-cyber inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold whitespace-nowrap disabled:opacity-55"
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
          className="glass-panel glass-panel-hover inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold whitespace-nowrap text-[#1A2347] dark:text-[#F7FCFF]"
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-[#3B5BFF] dark:text-[#1CE3C8]" />
          Main Lagi
        </button>
      </div>
    </div>
  )
}
