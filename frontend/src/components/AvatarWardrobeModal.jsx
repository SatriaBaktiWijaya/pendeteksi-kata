import { useEffect, useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import {
  ArrowLeft,
  Check,
  Coins,
  Crown,
  Dices,
  Download,
  Flame,
  Footprints,
  Glasses,
  Loader2,
  Lock,
  Moon,
  RotateCcw,
  Shirt,
  Sparkles,
  Sun,
  User,
} from 'lucide-react'
import { GEO_SQUAD_MAP } from './GeoSquadAvatar.jsx'
import GeoSquadFullBody, { GeoSquadShopPreview } from './GeoSquadFullBody.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import {
  COSMETIC_BUNDLES,
  COSMETIC_ITEMS,
  COSMETIC_SLOTS,
  DEFAULT_EQUIPPED,
} from '../data/avatarCosmetics.js'

const SLOT_ICONS = {
  bundles: Sparkles,
  aura: Flame,
  topwear: Shirt,
  bottomwear: User,
  headgear: Crown,
  eyewear: Glasses,
  footwear: Footprints,
}

const PREVIEW_MOODS = [
  { id: 'happy', label: 'Senang' },
  { id: 'calm', label: 'Santai' },
  { id: 'sarcastic', label: 'Sarkas' },
  { id: 'stern', label: 'Tegas' },
]

const RARITY_RANK = { Common: 1, Rare: 2, Epic: 3, Legendary: 4 }

const RARITY_BADGE_CLASSES = {
  Common: 'bg-sky-500/90 text-white',
  Rare: 'bg-violet-500/90 text-white',
  Epic: 'bg-pink-500/85 text-white',
  Legendary: 'bg-amber-400 text-[#283149]',
}

export default function AvatarWardrobeModal({
  open,
  onClose,
  activeCharacterId = 'sapa',
  gamificationState,
  onBuyOrEquip,
  onShuffle,
  onResetEquipped,
}) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  const stageAvatarRef = useRef(null)
  const [activeSlot, setActiveSlot] = useState('bundles')
  const [bundleFilter, setBundleFilter] = useState('all')
  const [sortBy, setSortBy] = useState('all')
  const [previewMood, setPreviewMood] = useState('happy')
  const [hoveredItem, setHoveredItem] = useState(null)
  const [pendingPurchaseItem, setPendingPurchaseItem] = useState(null)
  const [showAuraPreview, setShowAuraPreview] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [shopNotice, setShopNotice] = useState(null)

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (pendingPurchaseItem) {
          setPendingPurchaseItem(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose, pendingPurchaseItem])

  useEffect(() => {
    if (!shopNotice) return undefined
    const t = setTimeout(() => setShopNotice(null), 2400)
    return () => clearTimeout(t)
  }, [shopNotice])

  const { coins = 0, ownedIds = [], ownedBundles = [], equipped = DEFAULT_EQUIPPED } =
    gamificationState || {}

  const itemsInSlot = useMemo(() => {
    let base =
      activeSlot === 'bundles'
        ? COSMETIC_BUNDLES
        : COSMETIC_ITEMS.filter((item) => item.slot === activeSlot)
    if (activeSlot === 'bundles' && bundleFilter !== 'all') {
      base = base.filter((b) => b.tag === bundleFilter)
    }
    if (sortBy === 'coins') {
      return [...base].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'rarity') {
      return [...base].sort((a, b) => (RARITY_RANK[b.rarity] || 0) - (RARITY_RANK[a.rarity] || 0))
    }
    return base
  }, [activeSlot, bundleFilter, sortBy])

  if (!open) return null

  const member = GEO_SQUAD_MAP[activeCharacterId] || GEO_SQUAD_MAP.sapa
  const activeSlotMeta = COSMETIC_SLOTS.find((s) => s.id === activeSlot) || COSMETIC_SLOTS[0]
  const activePreviewItem = pendingPurchaseItem || hoveredItem
  const rawPreview = activePreviewItem
    ? activePreviewItem.slot === 'bundles'
      ? { ...DEFAULT_EQUIPPED, ...activePreviewItem.items }
      : { ...equipped, [activePreviewItem.slot]: activePreviewItem.id }
    : equipped
  const previewEquipped = showAuraPreview ? rawPreview : { ...rawPreview, aura: 'aura_none' }

  const isItemOwned = (item) =>
    item.slot === 'bundles' ? ownedBundles.includes(item.id) : ownedIds.includes(item.id)

  const isItemEquipped = (item) => {
    if (item.slot === 'bundles') {
      return Object.entries(item.items).every(([slot, id]) => equipped[slot] === id)
    }
    return equipped[item.slot] === item.id
  }

  const handleItemAction = (item) => {
    if (!isItemOwned(item)) {
      // Step 1: Open 2-step confirmation dialog (never auto-buy on single click!)
      setPendingPurchaseItem(item)
      return
    }
    const res = onBuyOrEquip(item.id)
    if (res?.ok) {
      setShopNotice({ type: 'info', text: `${item.name} dipasang pada ${member.name}.` })
    }
  }

  const handleConfirmPurchase = () => {
    if (!pendingPurchaseItem) return
    const item = pendingPurchaseItem
    const res = onBuyOrEquip(item.id)
    setPendingPurchaseItem(null)
    if (!res?.ok) {
      setShopNotice({ type: 'error', text: res?.reason || 'Koin belum cukup.' })
      return
    }
    setShopNotice({ type: 'success', text: `${item.name} berhasil dibeli & dipakai ${member.name}!` })
  }

  const handleDownloadAvatarPng = async () => {
    if (!stageAvatarRef.current || downloading) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(stageAvatarRef.current, { pixelRatio: 2, cacheBust: true })
      const link = document.createElement('a')
      link.download = `asik-geosquad-${member.id}.png`
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setShopNotice({ type: 'success', text: `PNG ${member.name} berhasil diunduh!` })
    } catch {
      setShopNotice({ type: 'error', text: 'Gagal mengunduh PNG maskot.' })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Geo-Squad Avatar Shop Studio"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-2 backdrop-blur-md sm:p-5 ${
        isDark ? 'bg-[#060916]/80' : 'bg-[#283149]/40'
      }`}
    >
      {/* WAYGROUND-INSPIRED GEO-SQUAD STUDIO SHOP (Dark Studio + Warm Eye-Comfort Light Mode!) */}
      <div
        className={`relative flex h-[92vh] max-h-[760px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          isDark
            ? 'border-white/12 bg-[#0D132B] text-[#F7FCFF]'
            : 'border-[#E2DAC8] bg-[#F7F3EA] text-[#283149]'
        }`}
      >
        {/* TOP HEADER BAR */}
        <div
          className={`flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 ${
            isDark
              ? 'border-white/10 bg-[#0A0F24]'
              : 'border-[#E2DAC8] bg-[#EFE9DC]'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:text-sm ${
              isDark
                ? 'text-slate-300 hover:bg-white/8 hover:text-white'
                : 'text-[#4C5670] hover:bg-[#E4DCCB]/70 hover:text-[#283149]'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </button>

          <div
            className={`inline-flex items-center rounded-xl border p-1 text-xs font-extrabold ${
              isDark
                ? 'border-white/12 bg-white/6'
                : 'border-[#DDD4C1] bg-[#E8E1D1]'
            }`}
          >
            <span
              className={`rounded-lg px-3.5 py-1 ${
                isDark
                  ? 'bg-white/14 text-white'
                  : 'bg-[#FFFDF8] text-[#283149] shadow-xs'
              }`}
            >
              Geo-Squad Shop
            </span>
            <span
              className={`hidden px-3 py-1 sm:inline ${
                isDark ? 'text-slate-400' : 'text-[#68738E]'
              }`}
            >
              Dandani Maskot
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Eye-Comfort Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Ganti ke Mode Terang Ramah Mata' : 'Ganti ke Mode Gelap'}
              className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                isDark
                  ? 'border-white/15 bg-white/8 text-amber-200 hover:bg-white/15'
                  : 'border-[#DDD4C1] bg-[#FFFDF8] text-[#4F6EF7] hover:bg-white'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div
              className={`allo-tnum inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-black ${
                isDark
                  ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                  : 'border-amber-300/90 bg-[#FEF6DF] text-[#9A5B13]'
              }`}
            >
              <Coins className={`h-4 w-4 ${isDark ? 'text-amber-400' : 'text-amber-500'}`} />
              <span>{coins}</span>
            </div>
          </div>
        </div>

        {/* MAIN 3-COLUMN STUDIO BODY */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* 1. LEFT VERTICAL ICON SIDEBAR */}
          <div
            className={`flex shrink-0 items-center gap-1.5 overflow-x-auto border-b px-2 py-2 md:w-16 md:flex-col md:overflow-x-visible md:overflow-y-auto md:border-r md:border-b-0 md:py-3 ${
              isDark
                ? 'border-white/10 bg-[#090E21]'
                : 'border-[#E2DAC8] bg-[#ECE5D6]'
            }`}
          >
            {COSMETIC_SLOTS.map((slot) => {
              const Icon = SLOT_ICONS[slot.id] || Sparkles
              const isSelected = activeSlot === slot.id
              return (
                <button
                  key={slot.id}
                  type="button"
                  title={slot.label}
                  aria-label={slot.label}
                  onClick={() => {
                    setActiveSlot(slot.id)
                    setHoveredItem(null)
                  }}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                    isSelected
                      ? isDark
                        ? 'bg-white text-[#0D132B] shadow-md'
                        : 'bg-[#4F6EF7] text-white shadow-sm'
                      : isDark
                        ? 'text-slate-400 hover:bg-white/10 hover:text-white'
                        : 'text-[#64708A] hover:bg-[#E1D8C5] hover:text-[#283149]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </button>
              )
            })}
          </div>

          {/* 2. CENTER 3-COLUMN ITEM SHOP GRID */}
          <div
            className={`flex min-h-0 flex-1 flex-col overflow-hidden p-4 sm:p-5 ${
              isDark ? 'bg-[#0E1530]/90' : 'bg-[#F9F6EF]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="flex items-baseline gap-2">
                <h2
                  className={`text-base font-extrabold sm:text-lg ${
                    isDark ? 'text-white' : 'text-[#283149]'
                  }`}
                >
                  {activeSlotMeta.label}
                </h2>
                <span
                  className={`allo-tnum text-xs font-semibold ${
                    isDark ? 'text-slate-400' : 'text-[#6B7690]'
                  }`}
                >
                  {itemsInSlot.length} item
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1 rounded-lg border p-0.5 text-[11px] font-bold ${
                  isDark
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#E2DAC8] bg-[#EFE9DC]'
                }`}
              >
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'coins', label: 'Koin' },
                  { id: 'rarity', label: 'Rarity' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSortBy(tab.id)}
                    className={`rounded-md px-2.5 py-1 transition ${
                      sortBy === tab.id
                        ? isDark
                          ? 'bg-white text-[#0D132B]'
                          : 'bg-[#FFFDF8] text-[#283149] shadow-xs'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-[#64708A] hover:text-[#283149]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bundle Franchise Filter Pills (Avengers / Doomsday / Anime / Street) */}
            {activeSlot === 'bundles' && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'Semua Set' },
                  { id: 'avengers', label: 'Avengers & Infinity' },
                  { id: 'doomsday', label: 'Doomsday 2026' },
                  { id: 'anime', label: 'Anime' },
                  { id: 'street', label: 'Kampus & Street' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBundleFilter(f.id)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                      bundleFilter === f.id
                        ? isDark
                          ? 'border-[#1CE3C8] bg-[#1CE3C8]/18 text-[#1CE3C8]'
                          : 'border-[#0D9488] bg-[#E5F6F1] text-[#0F766E]'
                        : isDark
                          ? 'border-white/12 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
                          : 'border-[#E0D8C5] bg-[#FFFDF8] text-[#5B6680] hover:border-[#C7BEA8] hover:text-[#283149]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            {shopNotice && (
              <div
                className={`mb-3 rounded-xl border px-3 py-2 text-xs font-bold ${
                  shopNotice.type === 'error'
                    ? isDark
                      ? 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                      : 'border-rose-300 bg-rose-50 text-rose-800'
                    : isDark
                      ? 'border-teal-400/40 bg-teal-500/15 text-teal-200'
                      : 'border-teal-300 bg-teal-50 text-teal-900'
                }`}
              >
                {shopNotice.text}
              </div>
            )}

            <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
              {itemsInSlot.map((item) => {
                const isOwned = isItemOwned(item)
                const isEquipped = isItemEquipped(item)
                const canAfford = coins >= item.price
                const isBundle = item.slot === 'bundles'

                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHoveredItem(item)}
                    onMouseLeave={() => setHoveredItem(null)}
                    onFocus={() => setHoveredItem(item)}
                    onBlur={() => setHoveredItem(null)}
                    onClick={() => handleItemAction(item)}
                    className={`group relative flex flex-col items-center justify-between rounded-2xl border p-3 text-center transition ${
                      isEquipped
                        ? isDark
                          ? 'border-[#1CE3C8] bg-[#1CE3C8]/12 shadow-[0_0_0_1px_rgba(28,227,200,0.4)]'
                          : 'border-[#14B8A6] bg-[#E7F6F1] shadow-[0_0_0_1px_rgba(20,184,166,0.3)]'
                        : isDark
                          ? 'border-white/10 bg-[#151E42]/80 hover:border-white/30 hover:bg-[#1B2652]'
                          : 'border-[#E6DFCE] bg-[#FFFDF8] shadow-[0_2px_8px_rgba(40,49,73,0.04)] hover:border-[#8BA8F8] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`absolute top-2 right-2 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide ${
                        RARITY_BADGE_CLASSES[item.rarity] || RARITY_BADGE_CLASSES.Common
                      }`}
                    >
                      {item.rarity}
                    </span>

                    <div className="mt-3 mb-2 flex h-24 w-24 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      {isBundle ? (
                        <GeoSquadFullBody
                          character={member.id}
                          mood="happy"
                          equipped={item.items}
                          size={68}
                          showAura
                          animateFloat={false}
                        />
                      ) : (
                        <GeoSquadShopPreview item={item} character={member.id} size={76} />
                      )}
                    </div>

                    <div className="w-full">
                      <div
                        className={`truncate text-xs font-bold ${
                          isDark ? 'text-white' : 'text-[#283149]'
                        }`}
                      >
                        {item.name}
                      </div>

                      <div className="mt-2 flex justify-center">
                        {isEquipped ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-black ${
                              isDark
                                ? 'bg-[#1CE3C8] text-[#0D132B]'
                                : 'bg-[#0D9488] text-white'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            Dipakai
                          </span>
                        ) : isOwned ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-[11px] font-bold ${
                              isDark
                                ? 'border-white/15 bg-white/10 text-slate-200'
                                : 'border-[#DDD5C3] bg-[#F3EEE2] text-[#3B4662]'
                            }`}
                          >
                            Pakai
                          </span>
                        ) : (
                          <span
                            className={`allo-tnum inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-[11px] font-extrabold ${
                              canAfford
                                ? isDark
                                  ? 'border-amber-400/40 bg-amber-500/18 text-amber-300'
                                  : 'border-amber-300 bg-[#FEF6DF] text-[#9A5B13]'
                                : isDark
                                  ? 'border-white/10 bg-white/5 text-slate-400'
                                  : 'border-[#E3DCCB] bg-[#F4EFE4] text-[#7D879F]'
                            }`}
                          >
                            {canAfford ? (
                              <Coins
                                className={`h-3 w-3 ${isDark ? 'text-amber-400' : 'text-amber-500'}`}
                              />
                            ) : (
                              <Lock className="h-3 w-3" />
                            )}
                            {item.price}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. RIGHT SPOTLIGHT STAGE ("MY GEO-SQUAD") */}
          <div
            style={{
              backgroundImage: isDark
                ? 'radial-gradient(ellipse 75% 42% at 50% 6%, rgba(56, 189, 248, 0.32) 0%, transparent 65%), radial-gradient(ellipse 80% 35% at 50% 88%, rgba(59, 91, 255, 0.28) 0%, transparent 72%), linear-gradient(180deg, #101A3B 0%, #0B122A 100%)'
                : 'radial-gradient(ellipse 75% 42% at 50% 8%, rgba(186, 230, 253, 0.55) 0%, transparent 65%), radial-gradient(ellipse 80% 35% at 50% 88%, rgba(253, 230, 138, 0.35) 0%, transparent 72%), linear-gradient(180deg, #ECF3F8 0%, #F4EFE3 100%)',
            }}
            className={`relative flex shrink-0 flex-col items-center justify-between border-t p-5 md:w-[320px] md:border-t-0 md:border-l lg:w-[360px] ${
              isDark ? 'border-white/10' : 'border-[#E2DAC8]'
            }`}
          >
            {/* Top Stage Label */}
            <div className="flex w-full items-center justify-between">
              <div>
                <div
                  className={`text-xs font-extrabold tracking-wide ${
                    isDark ? 'text-sky-300' : 'text-[#3B5BFF]'
                  }`}
                >
                  {member.name} • Geo-Squad
                </div>
                <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-[#64708A]'}`}>
                  {hoveredItem ? `Coba: ${hoveredItem.name}` : member.categoryName}
                </div>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  isDark
                    ? 'border-white/15 bg-white/8 text-slate-200'
                    : 'border-[#D7CEBC] bg-[#FFFDF8]/90 text-[#4C5670]'
                }`}
              >
                Full-Body
              </span>
            </div>

            {/* Center Illuminated Stage + Full-Body Geo-Squad Mascot */}
            <div className="relative my-3 flex flex-1 items-center justify-center">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-5 left-1/2 h-9 w-44 -translate-x-1/2 rounded-full border blur-[1px] ${
                  isDark
                    ? 'border-sky-400/35 bg-sky-400/12'
                    : 'border-sky-300/60 bg-sky-200/45'
                }`}
              />
              <div ref={stageAvatarRef} className="relative z-10 p-2">
                <GeoSquadFullBody
                  character={member.id}
                  mood={previewMood}
                  equipped={previewEquipped}
                  size={186}
                  showAura={showAuraPreview}
                  animateFloat
                />
              </div>
            </div>

            {/* Right-Edge Floating Quick Action Buttons (Wayground Style) */}
            <div className="absolute top-1/2 right-3 z-20 flex -translate-y-1/2 flex-col gap-2">
              <button
                type="button"
                title={showAuraPreview ? 'Sembunyikan Aura' : 'Tampilkan Aura'}
                onClick={() => setShowAuraPreview((v) => !v)}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  showAuraPreview
                    ? isDark
                      ? 'border-sky-400/50 bg-sky-500/25 text-sky-200'
                      : 'border-sky-300 bg-sky-100 text-sky-700 shadow-xs'
                    : isDark
                      ? 'border-white/15 bg-[#090E21]/80 text-slate-400 hover:text-white'
                      : 'border-[#DDD4C1] bg-[#FFFDF8]/90 text-[#68738E] hover:text-[#283149]'
                }`}
              >
                <Flame className="h-4 w-4" />
              </button>

              <button
                type="button"
                title={`Unduh ${member.name} (PNG)`}
                disabled={downloading}
                onClick={handleDownloadAvatarPng}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition disabled:opacity-50 ${
                  isDark
                    ? 'border-white/15 bg-[#090E21]/80 text-slate-200 hover:border-white/35 hover:text-white'
                    : 'border-[#DDD4C1] bg-[#FFFDF8]/90 text-[#3B4662] shadow-xs hover:bg-white'
                }`}
              >
                {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              </button>

              <button
                type="button"
                title="Acak Gaya (Random Dice)"
                onClick={() => {
                  onShuffle()
                  setShopNotice({ type: 'info', text: `Gaya ${member.name} diacak dari item milikmu!` })
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  isDark
                    ? 'border-white/15 bg-[#090E21]/80 text-slate-200 hover:border-white/35 hover:text-white'
                    : 'border-[#DDD4C1] bg-[#FFFDF8]/90 text-[#3B4662] shadow-xs hover:bg-white'
                }`}
              >
                <Dices className="h-4 w-4" />
              </button>

              <button
                type="button"
                title="Reset Polos"
                onClick={() => {
                  onResetEquipped()
                  setShopNotice({ type: 'info', text: `Kosmetik ${member.name} direset ke polos.` })
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  isDark
                    ? 'border-white/15 bg-[#090E21]/80 text-slate-200 hover:border-white/35 hover:text-white'
                    : 'border-[#DDD4C1] bg-[#FFFDF8]/90 text-[#3B4662] shadow-xs hover:bg-white'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Bottom Mood Pose Switcher */}
            <div className="flex w-full flex-col items-center gap-2">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {PREVIEW_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreviewMood(m.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      previewMood === m.id
                        ? isDark
                          ? 'border-[#1CE3C8] bg-[#1CE3C8] text-[#0D132B]'
                          : 'border-[#0D9488] bg-[#0D9488] text-white shadow-xs'
                        : isDark
                          ? 'border-white/12 bg-white/6 text-slate-300 hover:text-white'
                          : 'border-[#DDD4C1] bg-[#FFFDF8] text-[#4C5670] hover:bg-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className={`text-center text-[11px] ${isDark ? 'text-slate-400' : 'text-[#64708A]'}`}>
                Kumpulkan{' '}
                <strong className={isDark ? 'text-amber-300' : 'text-[#B45309]'}>Koin ASIK!</strong> dari 5 Ronde Quest!
              </p>
            </div>
          </div>
        </div>

        {/* 2-STEP PURCHASE CONFIRMATION DIALOG OVERLAY */}
        {pendingPurchaseItem && (() => {
          const item = pendingPurchaseItem
          const canAfford = coins >= item.price
          const remainingCoins = coins - item.price
          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Konfirmasi pembelian ${item.name}`}
              onClick={(e) => {
                if (e.target === e.currentTarget) setPendingPurchaseItem(null)
              }}
              className={`absolute inset-0 z-40 flex items-center justify-center p-4 backdrop-blur-sm ${
                isDark ? 'bg-[#060916]/75' : 'bg-[#283149]/35'
              }`}
            >
              <div
                className={`w-full max-w-sm rounded-2xl border p-5 text-center shadow-2xl ${
                  isDark
                    ? 'border-white/15 bg-[#121A3A] text-white'
                    : 'border-[#E2DAC8] bg-[#FFFDF8] text-[#283149]'
                }`}
              >
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-extrabold tracking-wide uppercase ${
                    isDark
                      ? 'border-white/15 bg-white/8 text-sky-300'
                      : 'border-sky-200 bg-sky-50 text-sky-800'
                  }`}
                >
                  Konfirmasi Pembelian
                </div>

                {/* Isolated Item or Full Bundle Preview */}
                <div
                  className={`mx-auto mt-4 flex h-28 w-28 items-center justify-center rounded-2xl border ${
                    isDark
                      ? 'border-white/12 bg-[#0B1128]'
                      : 'border-[#E4DCCB] bg-[#F5F0E4]'
                  }`}
                >
                  {item.slot === 'bundles' ? (
                    <GeoSquadFullBody
                      character={member.id}
                      mood="happy"
                      equipped={item.items}
                      size={78}
                      showAura
                      animateFloat={false}
                    />
                  ) : (
                    <GeoSquadShopPreview item={item} character={member.id} size={78} />
                  )}
                </div>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-[#283149]'}`}>
                    {item.name}
                  </h3>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold ${
                      RARITY_BADGE_CLASSES[item.rarity] || RARITY_BADGE_CLASSES.Common
                    }`}
                  >
                    {item.rarity}
                  </span>
                </div>
                <p className={`mt-1 text-xs ${isDark ? 'text-slate-300' : 'text-[#5A657E]'}`}>
                  {item.tagline}
                </p>

                {/* Price & Balance Breakdown */}
                <div
                  className={`allo-tnum mt-4 space-y-1.5 rounded-xl border p-3 text-xs ${
                    isDark
                      ? 'border-white/10 bg-[#0A0F24]'
                      : 'border-[#E4DCCB] bg-[#F5F0E4]'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between ${
                      isDark ? 'text-slate-300' : 'text-[#5A657E]'
                    }`}
                  >
                    <span>Harga Item</span>
                    <span
                      className={`inline-flex items-center gap-1 font-extrabold ${
                        isDark ? 'text-amber-300' : 'text-[#B45309]'
                      }`}
                    >
                      <Coins className={`h-3.5 w-3.5 ${isDark ? 'text-amber-400' : 'text-amber-500'}`} />
                      {item.price} Koin
                    </span>
                  </div>
                  <div
                    className={`flex items-center justify-between ${
                      isDark ? 'text-slate-300' : 'text-[#5A657E]'
                    }`}
                  >
                    <span>Saldo Saat Ini</span>
                    <span className={`font-bold ${isDark ? 'text-white' : 'text-[#283149]'}`}>
                      {coins} Koin
                    </span>
                  </div>
                  <div
                    className={`flex items-center justify-between border-t pt-1.5 ${
                      isDark ? 'border-white/10' : 'border-[#E2DAC8]'
                    }`}
                  >
                    <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-[#3B4662]'}`}>
                      {canAfford ? 'Sisa Saldo Setelah Beli' : 'Kekurangan Koin'}
                    </span>
                    <span
                      className={`font-black ${
                        canAfford
                          ? isDark
                            ? 'text-[#1CE3C8]'
                            : 'text-[#0D9488]'
                          : isDark
                            ? 'text-rose-400'
                            : 'text-rose-600'
                      }`}
                    >
                      {canAfford ? `${remainingCoins} Koin` : `Kurang ${Math.abs(remainingCoins)} Koin`}
                    </span>
                  </div>
                </div>

                {/* Confirm / Cancel Buttons */}
                <div className="mt-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPendingPurchaseItem(null)}
                    className={`flex-1 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                      isDark
                        ? 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/14'
                        : 'border-[#DDD4C1] bg-[#F4EFE4] text-[#4C5670] hover:bg-[#EAE3D3]'
                    }`}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={handleConfirmPurchase}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-black transition disabled:cursor-not-allowed ${
                      canAfford
                        ? isDark
                          ? 'bg-[#1CE3C8] text-[#0B1026] hover:bg-[#3BEED6]'
                          : 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
                        : isDark
                          ? 'bg-white/15 text-slate-400'
                          : 'bg-[#E5DEC9] text-[#8A94AA]'
                    }`}
                  >
                    <Coins className="h-3.5 w-3.5" />
                    {canAfford ? 'Beli & Pakai' : 'Koin Kurang'}
                  </button>
                </div>
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
