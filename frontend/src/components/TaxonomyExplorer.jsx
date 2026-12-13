import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Info } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { AppleEmojiText } from './AppleEmoji.jsx'
import GeoSquadAvatar, {
  GEO_SQUAD_MAP,
  MOOD_LABELS,
  getGeoReactionForCode,
} from './GeoSquadAvatar.jsx'

// Single Source of Truth: Vivid 11-Category Palette aligned with Geo-Squad Mascots + WCAG AA text shades
const CATEGORY_THEME_PALETTE = {
  1: { accent: '#0D9488', textLight: '#0F766E', textDark: '#2DD4BF' }, // Sapa — Teal
  2: { accent: '#0284C7', textLight: '#0369A1', textDark: '#38BDF8' }, // Rama — Sky
  3: { accent: '#2563EB', textLight: '#1D4ED8', textDark: '#60A5FA' }, // Sindi — Royal Blue
  4: { accent: '#E11D48', textLight: '#BE123C', textDark: '#FB7185' }, // Cemo — Rose
  5: { accent: '#4F46E5', textLight: '#4338CA', textDark: '#A5B4FC' }, // Roni — Indigo
  6: { accent: '#DC2626', textLight: '#B91C1C', textDark: '#F87171' }, // Bara — Red
  7: { accent: '#D97706', textLight: '#B45309', textDark: '#FBBF24' }, // Tegu — Amber
  8: { accent: '#C026D3', textLight: '#A21CAF', textDark: '#E879F9' }, // Ceci — Fuchsia
  9: { accent: '#EA580C', textLight: '#C2410C', textDark: '#FB923C' }, // Pantik — Orange
  10: { accent: '#7C3AED', textLight: '#6D28D9', textDark: '#C084FC' }, // Sambat — Violet
  11: { accent: '#DB2777', textLight: '#BE185D', textDark: '#F472B6' }, // Gema — Pink
}

function getPaletteForCode(code) {
  return CATEGORY_THEME_PALETTE[Number(code)] || CATEGORY_THEME_PALETTE[3]
}

const EXPLORER_ITEMS = [
  {
    code: 1,
    main: 'Kesopanan',
    name: 'Kesopanan positif',
    shortSummary: 'Membangun kedekatan, apresiasi tulus, dan kehangatan sosial.',
    traits: ['Apresiasi', 'Keakraban', 'Empati'],
    description:
      'Tuturan ramah, apresiasi tulus, dukungan, solidaritas, atau kedekatan sosial yang memperkuat hubungan antarpihak.',
    example: 'Terima kasih banyak atas penjelasannya, sangat membantu tim kami!',
    trigger: 'Terima kasih banyak',
  },
  {
    code: 2,
    main: 'Kesopanan',
    name: 'Kesopanan negatif',
    shortSummary: 'Menjaga jarak formal, tidak memaksa, dan menghormati ruang lawan tutur.',
    traits: ['Formal', 'Permisi', 'Hormati Ruang'],
    description:
      'Tuturan formal, penghormatan, permohonan maaf, dan strategi mitigasi/hedging untuk menjaga ruang otonomi lawan tutur.',
    example: 'Mohon maaf sebelumnya, izin menyampaikan masukan terkait jadwal rapat.',
    trigger: 'Mohon maaf sebelumnya',
  },
  {
    code: 3,
    main: 'Ketidaksopanan',
    name: 'Sarkastik',
    description:
      'Sindiran tajam yang membalikkan makna literal untuk mencemooh atau merendahkan pihak tertentu secara tidak langsung.',
    example: 'Wah hebat banget ya, baru datang pas semua kerjaan udah beres.',
    trigger: 'hebat banget ya',
  },
  {
    code: 4,
    main: 'Ketidaksopanan',
    name: 'Menghina',
    description:
      'Serangan personal, makian eksplisit, atau pelabelan yang merendahkan martabat individu maupun kelompok.',
    example: 'Bikin aturan kok kayak orang gak punya otak sama sekali.',
    trigger: 'gak punya otak',
  },
  {
    code: 5,
    main: 'Ketidaksopanan',
    name: 'Ironi',
    description:
      'Kontras antara ekspektasi atau pernyataan literal dengan realitas situasional yang bernada menyindir atau kecewa.',
    example: 'Katanya layanan prioritas 24 jam, tapi tiket bantuan dibalas minggu depan.',
    trigger: 'layanan prioritas 24 jam',
  },
  {
    code: 6,
    main: 'Ketidaksopanan',
    name: 'Memarahi',
    description:
      'Luapan kemarahan langsung, bentakan, nada perintah kasar, atau ekspresi emosi agresif secara terang-terangan.',
    example: 'DIAM KAMU! Jangan ikut campur kalau tidak paham masalahnya!',
    trigger: 'DIAM KAMU!',
  },
  {
    code: 7,
    main: 'Ketidaksopanan',
    name: 'Teguran',
    description:
      'Peringatan atau koreksi langsung bernada tegas/keras terhadap sikap atau tindakan yang dinilai keliru.',
    example: 'Tolong jaga sikap dan jangan asal menyebar informasi tanpa verifikasi.',
    trigger: 'Tolong jaga sikap',
  },
  {
    code: 8,
    main: 'Ketidaksopanan',
    name: 'Kritik berlebihan',
    description:
      'Kritik ekstrem yang menghakimi secara tidak proporsional atau menyudutkan tanpa memberikan solusi konstruktif.',
    example: 'Semua program kalian gagal total dan sama sekali tidak berguna bagi publik.',
    trigger: 'gagal total',
  },
  {
    code: 9,
    main: 'Ketidaksopanan',
    name: 'Provokatif',
    description:
      'Ujaran pancingan, hasutan, atau tantangan yang sengaja memicu emosi, konflik, maupun perdebatan panas.',
    example: 'Ayo boikot aja sekalian, lihat siapa yang berani membela kebijakan ini!',
    trigger: 'Ayo boikot aja',
  },
  {
    code: 10,
    main: 'Ketidaksopanan',
    name: 'Keluhan/emosional',
    description:
      'Luapan frustrasi, kekecewaan berat, atau keluhan emosional negatif yang diekspresikan secara impulsif.',
    example: 'Capek banget nunggu sistem error dari pagi gak kelar-kelar anjir.',
    trigger: 'Capek banget',
  },
  {
    code: 11,
    main: 'Ketidaksopanan',
    name: 'Bahasa berulang',
    description:
      'Pengulangan kata, pemanjangan huruf, atau tanda baca beruntun sebagai penekanan paralinguistik yang mengganggu.',
    example: 'WOY WOY WOY BACA DONG PENGUMUMANNYA PARAHHHH!!!',
    trigger: 'WOY WOY WOY',
  },
]

function HighlightTrigger({ text, trigger, accent, textColor }) {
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
          backgroundColor: `${accent}3D`,
          color: textColor,
          border: `1px solid ${accent}8C`,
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

export default function TaxonomyExplorer() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [filter, setFilter] = useState('all') // 'all' | 'Kesopanan' | 'Ketidaksopanan'
  const [activeCode, setActiveCode] = useState(3)
  const [hoveredCode, setHoveredCode] = useState(null)

  const visibleItems = EXPLORER_ITEMS.filter((item) =>
    filter === 'all' ? true : item.main === filter,
  )

  const activeItem =
    visibleItems.find((i) => i.code === activeCode) ?? visibleItems[0] ?? EXPLORER_ITEMS[0]
  const activePalette = getPaletteForCode(activeItem.code)
  const activeAccent = activePalette.accent
  const activeTextColor = isDark ? activePalette.textDark : activePalette.textLight

  return (
    <section id="taksonomi" className="scroll-mt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          {/* Header + Filter Tabs */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D6E5F2] pb-5 dark:border-white/12">
            <div>
              <h2 className="type-heading text-[#1A2347] dark:text-[#F7FCFF]">
                Taksonomi 11 Kategori Resmi
              </h2>
              <p className="prose-measure mt-1.5 text-base text-[#4B587C] dark:text-[#B8C5E6]">
                Rujukan resmi Ilmu Komunikasi Telkom University untuk mengklasifikasikan kesopanan
                dan ketidaksopanan di media sosial.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter kategori taksonomi"
              className="flex max-w-full flex-wrap rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-1 dark:border-white/12 dark:bg-[#141B38]"
            >
              {[
                { id: 'all', label: 'Semua (11)' },
                { id: 'Kesopanan', label: 'Kesopanan (1–2)' },
                { id: 'Ketidaksopanan', label: 'Ketidaksopanan (3–11)' },
              ].map((tab) => {
                const isSelected = filter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setFilter(tab.id)
                      const nextList = EXPLORER_ITEMS.filter((i) =>
                        tab.id === 'all' ? true : i.main === tab.id,
                      )
                      if (nextList.length && !nextList.some((i) => i.code === activeCode)) {
                        setActiveCode(nextList[0].code)
                      }
                    }}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[#3B5BFF] text-white shadow-sm dark:bg-[#1CE3C8] dark:text-[#141B38]'
                        : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Explorer Body: Left Pills + Right Dynamic Preview */}
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
            {/* Left Selector Column (never stretches vertically) */}
            <div className="flex flex-col gap-4 self-start lg:col-span-7">
              <div className="grid grid-cols-1 content-start gap-2.5 sm:grid-cols-2">
                {visibleItems.map((cat, idx) => {
                  const isActive = cat.code === activeItem.code
                  const isHovered = hoveredCode === cat.code
                  const palette = getPaletteForCode(cat.code)
                  const accent = palette.accent
                  const labelColor = isDark ? palette.textDark : palette.textLight
                  const isKesopananView = filter === 'Kesopanan'
                  const isOddLast =
                    !isKesopananView &&
                    visibleItems.length % 2 === 1 &&
                    idx === visibleItems.length - 1

                  const cardStyle = isActive
                    ? {
                        backgroundColor: isDark ? '#141B38' : '#FFFFFF',
                        backgroundImage: isDark
                          ? `linear-gradient(135deg, ${accent}4D 0%, ${accent}29 100%)`
                          : `linear-gradient(135deg, ${accent}3D 0%, ${accent}24 100%)`,
                        borderColor: accent,
                        boxShadow: isDark
                          ? `inset 0 0 0 1px ${accent}, 0 12px 28px -8px ${accent}70`
                          : `inset 0 0 0 1px ${accent}, 0 10px 24px -8px ${accent}5C`,
                      }
                    : isHovered
                      ? {
                          backgroundColor: isDark ? '#141B38' : '#FFFFFF',
                          backgroundImage: isDark
                            ? `linear-gradient(135deg, ${accent}29 0%, ${accent}14 100%)`
                            : `linear-gradient(135deg, ${accent}24 0%, ${accent}14 100%)`,
                          borderColor: `${accent}99`,
                          boxShadow: isDark
                            ? `0 8px 20px -8px ${accent}52`
                            : `0 8px 18px -8px ${accent}45`,
                        }
                      : {
                          backgroundColor: isDark ? 'rgba(20, 27, 56, 0.85)' : '#FFFFFF',
                          borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : '#D6E5F2',
                        }

                  return (
                    <button
                      key={cat.code}
                      type="button"
                      aria-pressed={isActive}
                      onMouseEnter={() => setHoveredCode(cat.code)}
                      onMouseLeave={() => setHoveredCode(null)}
                      onClick={() => setActiveCode(cat.code)}
                      style={cardStyle}
                      className={`flex rounded-xl border text-left transition-all duration-200 ${
                        isHovered && !isActive ? '-translate-y-0.5' : ''
                      } ${
                        isKesopananView ? 'flex-col items-start gap-3 p-4' : 'items-center gap-3 px-3.5 py-3'
                      } ${isOddLast ? 'sm:col-span-2' : ''}`}
                    >
                      <div className="flex w-full items-center gap-3">
                        <div
                          className="inline-flex aspect-square shrink-0 items-center justify-center rounded-full leading-none transition-shadow duration-200"
                          style={
                            isActive
                              ? {
                                  boxShadow: `0 0 0 2px ${accent}, 0 4px 12px -2px ${accent}66`,
                                }
                              : undefined
                          }
                        >
                          <GeoSquadAvatar
                            categoryCode={cat.code}
                            size={isKesopananView ? 'sm' : 'xs'}
                            isDark={isDark}
                            selected={false}
                            interactive={false}
                            clickable={false}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                            <span
                              className="allo-tnum mr-1.5 text-xs font-extrabold"
                              style={{ color: labelColor }}
                            >
                              {String(cat.code).padStart(2, '0')}
                            </span>
                            {cat.name}
                          </div>
                          <div className="text-xs font-medium text-[#4B587C] dark:text-[#CBD5E1]">
                            {cat.main}
                          </div>
                        </div>
                      </div>

                      {isKesopananView && (
                        <>
                          <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                            {cat.shortSummary}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(cat.traits || []).map((trait) => (
                              <span
                                key={trait}
                                style={
                                  isActive || isHovered
                                    ? {
                                        backgroundColor: `${accent}24`,
                                        borderColor: `${accent}66`,
                                        color: labelColor,
                                      }
                                    : undefined
                                }
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors duration-200 ${
                                  isActive || isHovered
                                    ? ''
                                    : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] dark:border-white/12 dark:bg-white/5 dark:text-[#B8C5E6]'
                                }`}
                              >
                                {trait}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Educational Two-Pillar Card shown exclusively in Kesopanan (1-2) filter */}
              {filter === 'Kesopanan' && (
                <div
                  style={{
                    backgroundColor: isDark ? '#141B38' : '#FFFFFF',
                    backgroundImage: isDark
                      ? `linear-gradient(135deg, ${activeAccent}22 0%, #141B38 100%)`
                      : `linear-gradient(135deg, ${activeAccent}1C 0%, ${activeAccent}0A 100%)`,
                    borderColor: `${activeAccent}57`,
                    borderLeftWidth: '4px',
                    borderLeftColor: activeAccent,
                  }}
                  className="rounded-2xl border p-5 transition-colors duration-300"
                >
                  <div
                    style={{ color: activeTextColor }}
                    className="flex items-center gap-2 text-xs font-bold"
                  >
                    <Info className="h-4 w-4 shrink-0" />
                    <span>Mengapa &ldquo;Kesopanan Negatif&rdquo; Tetap Masuk Kesopanan?</span>
                  </div>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#334155] sm:text-sm dark:text-[#CBD5E1]">
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0D9488]" />
                      <span>
                        <strong className="text-[#1A2347] dark:text-[#F7FCFF]">
                          Kesopanan Positif (Kode 01):
                        </strong>{' '}
                        Membangun kedekatan, apresiasi tulus, dan rasa diterima dalam interaksi.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0284C7]" />
                      <span>
                        <strong className="text-[#1A2347] dark:text-[#F7FCFF]">
                          Kesopanan Negatif (Kode 02):
                        </strong>{' '}
                        Bukan bermakna buruk—melainkan bentuk santun dengan menjaga jarak formal,
                        tidak memaksa, dan menghormati privasi maupun waktu lawan bicara.
                      </span>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Right Dynamic Preview Panel (Adaptive Category Theme) */}
            <div className="lg:col-span-5">
              <div
                style={{
                  backgroundColor: isDark ? '#10162F' : '#FFFFFF',
                  backgroundImage: isDark
                    ? `linear-gradient(160deg, ${activeAccent}4D 0%, ${activeAccent}1F 54%, #10162F 100%)`
                    : `linear-gradient(160deg, ${activeAccent}42 0%, ${activeAccent}1C 62%, #FFFFFF 100%)`,
                  borderColor: isDark ? `${activeAccent}85` : `${activeAccent}80`,
                  boxShadow: isDark
                    ? `0 20px 44px -16px rgba(0, 0, 0, 0.65), 0 10px 30px -12px ${activeAccent}45`
                    : `0 18px 40px -16px ${activeAccent}45, inset 0 1px 0 rgba(255, 255, 255, 0.85)`,
                }}
                className="relative overflow-hidden rounded-2xl border p-6 pt-7 transition-all duration-500"
              >
                {/* Solid Top Accent Strip */}
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: activeAccent }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-1.5 transition-colors duration-300"
                />

                {/* Ambient Radial Glow Behind Mascot Area */}
                <div
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(280px circle at 82% 20%, ${activeAccent}${isDark ? '47' : '3D'}, transparent 72%)`,
                  }}
                  className="pointer-events-none absolute inset-0 transition-all duration-500"
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.code}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="relative z-10 flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="allo-tnum inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold text-white shadow-sm"
                          style={{
                            backgroundColor: activeAccent,
                            boxShadow: `0 4px 12px -2px ${activeAccent}75`,
                          }}
                        >
                          KODE {String(activeItem.code).padStart(2, '0')}
                        </span>

                        <span
                          style={{ borderColor: `${activeAccent}66` }}
                          className="rounded-full border bg-white/95 px-3 py-1 text-xs font-semibold text-[#1A2347] dark:bg-[#0F172A]/90 dark:text-[#F7FCFF]"
                        >
                          {activeItem.main}
                        </span>
                      </div>

                      <div className="mt-5 flex items-center gap-4">
                        <div
                          className="inline-flex aspect-square shrink-0 items-center justify-center rounded-full p-1 leading-none transition-all duration-300"
                          style={{
                            border: `2px solid ${activeAccent}`,
                            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                            boxShadow: `0 8px 20px -4px ${activeAccent}66`,
                          }}
                        >
                          <GeoSquadAvatar
                            categoryCode={activeItem.code}
                            size="lg"
                            isDark={isDark}
                            selected={false}
                          />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            {activeItem.name}
                          </h3>
                          <p
                            style={{ color: activeTextColor }}
                            className="mt-0.5 text-xs font-bold"
                          >
                            Reaksi {GEO_SQUAD_MAP[getGeoReactionForCode(activeItem.code).characterId]?.name} •{' '}
                            {MOOD_LABELS[getGeoReactionForCode(activeItem.code).mood]?.label}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-2.5 text-base leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                        <BookOpen
                          className="mt-1 h-4 w-4 shrink-0 transition-colors duration-300"
                          style={{ color: activeTextColor }}
                        />
                        <p>{activeItem.description}</p>
                      </div>
                    </div>

                    {/* Highlighted Real Example */}
                    <div
                      style={{
                        borderColor: `${activeAccent}66`,
                      }}
                      className="mt-6 rounded-xl border bg-white/90 p-4 backdrop-blur-sm transition-colors duration-300 dark:bg-[#0F172A]/85"
                    >
                      <div
                        style={{ color: activeTextColor }}
                        className="mb-1.5 text-xs font-bold tracking-wide uppercase transition-colors duration-300"
                      >
                        Contoh Kalimat Nyata
                      </div>
                      <p className="text-base leading-relaxed font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                        &ldquo;
                        <HighlightTrigger
                          text={activeItem.example}
                          trigger={activeItem.trigger}
                          accent={activeAccent}
                          textColor={activeTextColor}
                        />
                        &rdquo;
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
