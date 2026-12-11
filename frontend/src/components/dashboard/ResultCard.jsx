import {
  CheckCircle2,
  Cpu,
  Database,
  MessageSquareText,
  Pencil,
  Sparkles,
} from 'lucide-react'
import { getCategoryMeta } from '../../data/samples.js'

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedText({ text, phrases, accentColor }) {
  const validPhrases = (phrases || [])
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  if (!validPhrases.length) {
    return <span>{text}</span>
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
          return <span key={index}>{part}</span>
        }
        return (
          <mark
            key={index}
            className="rounded px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `${accentColor}24`,
              color: accentColor,
              boxShadow: `inset 0 -1px 0 ${accentColor}80`,
            }}
          >
            {part}
          </mark>
        )
      })}
    </>
  )
}

export default function ResultCard({ item, index, onEdit }) {
  const meta = getCategoryMeta(item.category_code)
  const accentColor = meta.color
  const isDataset = item.detection_source === 'dataset'

  return (
    <article className="glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5">
      <div
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: accentColor }}
      />

      {/* Top Row: Category 1-11 + Source Badge + Confidence + Edit */}
      <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-slate-500">#{index + 1}</span>

          {/* Category 1-11 Badge */}
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold"
            style={{
              backgroundColor: `${accentColor}1A`,
              color: accentColor,
              border: `1px solid ${accentColor}50`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
              }}
            />
            [{item.category_code}] {item.category_name}
          </span>

          {/* Main Category Pill */}
          <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            {item.main_category}
          </span>

          {/* Detection Source Badge: Dataset (Cyan) vs AI Learned (Violet) */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              isDataset
                ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/45 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                : 'border-violet-300 bg-violet-50 text-violet-700 dark:border-[#7C3AED]/55 dark:bg-[#7C3AED]/20 dark:text-violet-200'
            }`}
          >
            {isDataset ? (
              <>
                <Database className="h-3 w-3" />
                Kamus Terverifikasi
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3 text-violet-600 dark:text-[#00F0FF]" />
                IndoBERTweet ML
              </>
            )}
          </span>

          {item.is_manually_edited && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-700 dark:border-[#00FFA3]/40 dark:bg-[#00FFA3]/12 dark:text-[#00FFA3]">
              <CheckCircle2 className="h-3 w-3" />
              Verified Peneliti
            </span>
          )}
        </div>

        {/* Confidence + Edit Button */}
        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <span className="text-slate-500 dark:text-slate-400">Conf</span>
            <span className="font-bold text-sky-700 dark:text-[#00F0FF]">
              {item.confidence_score}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-sky-500 hover:text-sky-700 dark:border-[#00F0FF]/25 dark:bg-[#030712]/70 dark:text-slate-200 dark:hover:border-[#00F0FF]/55 dark:hover:text-[#00F0FF]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Label
          </button>
        </div>
      </div>

      {/* Original Text with Highlighted Phrases */}
      <div className="mt-4 pl-2">
        <p className="text-sm leading-relaxed font-medium text-slate-900 dark:text-slate-100 sm:text-base">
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
            <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
              Keyword:
            </span>
            {item.detected_keywords.map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[11px] text-sky-800 dark:border-[#00F0FF]/20 dark:bg-[#00F0FF]/8 dark:text-cyan-200"
              >
                {kw}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Explainable AI Reasoning Box */}
      <div className="mt-4 ml-2 rounded-xl border border-slate-200 bg-slate-100 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/70">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-sky-700 uppercase dark:text-[#00F0FF]">
          <Cpu className="h-3.5 w-3.5" />
          Explainable AI Reasoning
        </div>
        <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          {item.reasoning}
        </p>

        {item.researcher_note && (
          <div className="mt-2.5 flex items-start gap-1.5 border-t border-slate-200 pt-2 text-xs text-emerald-700 dark:border-slate-800 dark:text-[#00FFA3]">
            <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>Catatan Peneliti:</strong> {item.researcher_note}
            </span>
          </div>
        )}
      </div>
    </article>
  )
}
