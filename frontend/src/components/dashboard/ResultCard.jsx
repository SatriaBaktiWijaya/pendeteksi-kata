import {
  CheckCircle2,
  Cpu,
  Database,
  MessageSquareText,
  Pencil,
  Sparkles,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import { getCategoryMeta, getThemeCategoryColor } from '../../data/samples.js'
import GeoSquadAvatar from '../GeoSquadAvatar.jsx'
import { AppleEmojiText } from '../AppleEmoji.jsx'
import { useBahasaAsikInfo } from '../BahasaAsikModal.jsx'

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedText({ text, phrases, accentColor }) {
  const validPhrases = (phrases || [])
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  if (!validPhrases.length) {
    return <AppleEmojiText text={text} />
  }

  const pattern = new RegExp(`(${validPhrases.map(escapeRegExp).join('|')})`, 'gi')
  const parts = text.split(pattern)

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = validPhrases.some(
          (phrase) => phrase.toLowerCase() === part.toLowerCase(),
        )
        if (!isMatch) {
          return (
            <span key={index}>
              <AppleEmojiText text={part} />
            </span>
          )
        }
        return (
          <mark
            key={index}
            className="rounded px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `${accentColor}1F`,
              color: accentColor,
              boxShadow: `inset 0 -1px 0 ${accentColor}75`,
            }}
          >
            <AppleEmojiText text={part} />
          </mark>
        )
      })}
    </>
  )
}

export default function ResultCard({ item, index, onEdit }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const { openInfo } = useBahasaAsikInfo()
  const meta = getCategoryMeta(item.category_code)
  const accentColor = getThemeCategoryColor(meta, isDark)
  const isDataset = item.detection_source === 'dataset'
  const isAutoLabel = item.detection_source === 'auto_label'

  return (
    <article className="glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5">
      {/* Top Row: Category 1-11 + Metadata + Confidence + Edit */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="allo-tnum text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            #{index + 1}
          </span>

          {/* Category 1-11 Badge */}
          <span
            className="allo-tnum inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
            style={{
              backgroundColor: `${accentColor}1A`,
              color: accentColor,
              border: `1px solid ${accentColor}50`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            [{item.category_code}] {item.category_name}
          </span>

          <span className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
            {item.main_category}
          </span>

          <span aria-hidden="true" className="text-[#D6E5F2] dark:text-white/20">•</span>

          <span
            title={
              isAutoLabel
                ? 'Cocok dengan aturan Auto-Label Terkurasi (Exact / Pola Frasa) dari peneliti'
                : isDataset
                  ? 'Cocok persis dengan entri yang diverifikasi peneliti di Knowledge Base'
                  : 'Diklasifikasikan oleh model lokal BahasaAsik'
            }
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              isAutoLabel
                ? 'text-[#6F6EFF] dark:text-[#F3A8F2]'
                : isDataset
                  ? 'text-[#0B7A6C] dark:text-[#1CE3C8]'
                  : 'text-[#3B5BFF] dark:text-[#7DD3FC]'
            }`}
          >
            {isAutoLabel ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Auto-Label Terkurasi
              </>
            ) : isDataset ? (
              <>
                <Database className="h-3.5 w-3.5" />
                Kamus Terverifikasi
              </>
            ) : (
              <button
                type="button"
                onClick={openInfo}
                title="Pelajari cara kerja model BahasaAsik"
                className="inline-flex cursor-pointer items-center gap-1 underline decoration-dotted underline-offset-2 transition hover:opacity-80"
              >
                <Cpu className="h-3.5 w-3.5" />
                BahasaAsik
              </button>
            )}
          </span>

          {item.is_manually_edited && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-2.5 py-0.5 text-xs font-semibold text-[#0B7A6C] dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
              <CheckCircle2 className="h-3 w-3" />
              Diverifikasi Peneliti
            </span>
          )}
        </div>

        {/* Confidence + Edit Button */}
        <div className="flex items-center gap-2.5">
          <div
            title="Tingkat keyakinan probabilitas model terhadap kategori terpilih"
            className="allo-tnum inline-flex items-center gap-1.5 rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-1 text-xs text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
          >
            <span className="text-[#4B587C] dark:text-[#B8C5E6]">Keyakinan</span>
            <span className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
              {item.confidence_score}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E5F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] active:scale-[0.98] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Label
          </button>
        </div>
      </div>

      {/* Original Text with Geo-Squad Reaction & Highlighted Phrases */}
      <div className="mt-4 flex items-start gap-3.5">
        <GeoSquadAvatar
          categoryCode={item.category_code}
          size="sm"
          isDark={isDark}
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1">
          <p className="text-base leading-relaxed font-medium text-[#1A2347] dark:text-[#F7FCFF]">
            &ldquo;
            <HighlightedText
              text={item.original_text}
              phrases={
                item.highlighted_phrases?.length ? item.highlighted_phrases : item.detected_keywords
              }
              accentColor={accentColor}
            />
            &rdquo;
          </p>

          {(item.detected_keywords || []).length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                Kata Kunci:
              </span>
              {item.detected_keywords.map((kw, idx) => (
                <span
                  key={`${kw}-${idx}`}
                  className="rounded-md border border-[#D6E5F2] bg-[#EEF6FB] px-2 py-0.5 text-xs font-semibold text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6]"
                >
                  <AppleEmojiText text={kw} />
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reasoning Box */}
      <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-3.5 dark:border-white/10 dark:bg-[#141B38]">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
          <Cpu className="h-3.5 w-3.5" />
          Alasan Analisis
        </div>
        <p className="prose-measure text-xs leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
          <AppleEmojiText text={item.reasoning} />
        </p>

        {item.researcher_note && (
          <div className="mt-2.5 flex items-start gap-1.5 border-t border-[#D6E5F2] pt-2 text-xs text-[#0B7A6C] dark:border-white/10 dark:text-[#1CE3C8]">
            <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>Catatan Peneliti:</strong>{' '}
              <AppleEmojiText text={item.researcher_note} />
            </span>
          </div>
        )}
      </div>
    </article>
  )
}
