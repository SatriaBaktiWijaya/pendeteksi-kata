import { useEffect, useState } from 'react'
import { AlertCircle, Check, Loader2, Sparkles, X } from 'lucide-react'
import { TAXONOMY_11 } from '../../data/samples.js'

export default function EditLabelModal({ item, onClose, onSave, saving, error }) {
  const [categoryCode, setCategoryCode] = useState(item.category_code)
  const [researcherNote, setResearcherNote] = useState(item.researcher_note || '')
  const [reasoning, setReasoning] = useState(item.reasoning || '')
  const [saveToFeedback, setSaveToFeedback] = useState(true)
  const [ruleType, setRuleType] = useState('exact') // 'exact' | 'phrase_combo'
  const [suggestedPattern, setSuggestedPattern] = useState('')
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    setLocalError('')
  }, [ruleType, suggestedPattern, saveToFeedback])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, saving])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (saveToFeedback && ruleType === 'phrase_combo' && !suggestedPattern.trim()) {
      setLocalError(
        "Isi pola frasa kombinasi terlebih dahulu (mis. 'keren banget|mantap + nunggu|lama|santai') atau pilih mode Kalimat Persis."
      )
      return
    }
    setLocalError('')
    onSave({
      id: item.id,
      original_text: item.original_text,
      previous_category_code: item.category_code,
      previous_confidence_score: item.confidence_score,
      previous_detection_source: item.detection_source,
      category_code: Number(categoryCode),
      is_manually_edited: true,
      researcher_note: researcherNote.trim() || null,
      reasoning: reasoning.trim() || item.reasoning,
      save_to_feedback: saveToFeedback,
      rule_type: ruleType,
      suggested_pattern: ruleType === 'phrase_combo' ? suggestedPattern.trim() || null : null,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#141B38]/65 backdrop-blur-sm" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="glass-panel relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D6E5F2] pb-4 dark:border-white/10">
          <div>
            <span className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
              Human-in-the-Loop Validation
            </span>
            <h2 className="mt-1 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
              Koreksi Label Kategori 1–11
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#141B38] dark:hover:text-[#F7FCFF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Original text preview */}
        <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-3.5 text-xs leading-relaxed text-[#1A2347] italic dark:border-white/10 dark:bg-[#141B38] dark:text-[#F7FCFF]">
          &ldquo;{item.original_text}&rdquo;
        </div>

        {/* 11-Category Selector */}
        <div className="mt-5">
          <label
            htmlFor="edit-category-code"
            className="mb-1.5 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
          >
            Pilih Kategori Resmi Telkom University (1–11)
          </label>
          <select
            id="edit-category-code"
            value={categoryCode}
            onChange={(e) => setCategoryCode(Number(e.target.value))}
            className="w-full rounded-xl border border-[#D6E5F2] bg-white px-3 py-2.5 text-xs font-medium text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
          >
            <optgroup label="Kesopanan (Kode 1–2)">
              {TAXONOMY_11.filter((c) => c.code <= 2).map((cat) => (
                <option key={cat.code} value={cat.code}>
                  [{cat.code}] {cat.category_name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Ketidaksopanan (Kode 3–11)">
              {TAXONOMY_11.filter((c) => c.code >= 3).map((cat) => (
                <option key={cat.code} value={cat.code}>
                  [{cat.code}] {cat.category_name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Auto-Label & Feedback Database Promotion */}
        <div className="mt-4 rounded-xl border border-[#6F6EFF]/30 bg-[#6F6EFF]/8 p-3.5 dark:border-[#F3A8F2]/30 dark:bg-[#F3A8F2]/10">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={saveToFeedback}
              onChange={(e) => setSaveToFeedback(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[#3B5BFF] dark:accent-[#1CE3C8]"
            />
            <span className="text-xs leading-relaxed font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
              <span className="inline-flex items-center gap-1 text-[#3B5BFF] dark:text-[#F3A8F2]">
                <Sparkles className="h-3.5 w-3.5" />
                Simpan ke Database Feedback &amp; Aktifkan Auto-Label
              </span>
              <span className="mt-0.5 block font-normal text-[#4B587C] dark:text-[#B8C5E6]">
                Koreksi ini otomatis tercatat untuk ekspor fine-tuning dan langsung melabeli teks
                serupa berikutnya.
              </span>
            </span>
          </label>

          {saveToFeedback && (
            <div className="mt-3 space-y-2.5 border-t border-[#D6E5F2] pt-3 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRuleType('exact')}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    ruleType === 'exact'
                      ? 'border-[#3B5BFF] bg-[#3B5BFF] text-white dark:border-[#1CE3C8] dark:bg-[#1CE3C8] dark:text-[#141B38]'
                      : 'border-[#D6E5F2] bg-white text-[#4B587C] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6]'
                  }`}
                >
                  Kalimat Penuh (Exact)
                </button>
                <button
                  type="button"
                  onClick={() => setRuleType('phrase_combo')}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    ruleType === 'phrase_combo'
                      ? 'border-[#3B5BFF] bg-[#3B5BFF] text-white dark:border-[#1CE3C8] dark:bg-[#1CE3C8] dark:text-[#141B38]'
                      : 'border-[#D6E5F2] bg-white text-[#4B587C] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6]'
                  }`}
                >
                  Pola Frasa Kombinasi
                </button>
              </div>

              {ruleType === 'phrase_combo' && (
                <div>
                  <input
                    type="text"
                    value={suggestedPattern}
                    onChange={(e) => setSuggestedPattern(e.target.value)}
                    placeholder="Contoh: keren banget + baru datang|telat"
                    className="w-full rounded-lg border border-[#D6E5F2] bg-white px-3 py-1.5 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                  />
                  <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                    Gunakan <code>+</code> untuk frasa wajib berbarengan, dan <code>|</code> untuk
                    sinonim.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Researcher Note */}
        <div className="mt-4">
          <label
            htmlFor="edit-researcher-note"
            className="mb-1.5 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
          >
            Catatan Validasi Peneliti (Opsional)
          </label>
          <input
            id="edit-researcher-note"
            type="text"
            value={researcherNote}
            onChange={(e) => setResearcherNote(e.target.value)}
            placeholder="Contoh: Divalidasi coder 1 sebagai kritik sarkastik"
            className="w-full rounded-xl border border-[#D6E5F2] bg-white px-3 py-2 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
          />
        </div>

        {/* Reasoning */}
        <div className="mt-4">
          <label
            htmlFor="edit-reasoning"
            className="mb-1.5 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
          >
            Penalaran / Reasoning
          </label>
          <textarea
            id="edit-reasoning"
            rows={3}
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            className="w-full rounded-xl border border-[#D6E5F2] bg-white p-3 text-xs leading-relaxed text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
          />
        </div>

        {(localError || error) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-3 py-2.5 text-xs font-medium text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48] dark:text-[#FB7185]" />
            <span>{localError || error}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#D6E5F2] pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-[#D6E5F2] bg-white px-4 py-2 text-xs font-semibold text-[#4B587C] hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Simpan Koreksi
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
