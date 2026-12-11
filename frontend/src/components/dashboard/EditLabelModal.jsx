import { useState } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { TAXONOMY_11 } from '../../data/samples.js'

export default function EditLabelModal({ item, onClose, onSave, saving }) {
  const [categoryCode, setCategoryCode] = useState(item.category_code)
  const [researcherNote, setResearcherNote] = useState(item.researcher_note || '')
  const [reasoning, setReasoning] = useState(item.reasoning || '')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave({
      id: item.id,
      category_code: Number(categoryCode),
      is_manually_edited: true,
      researcher_note: researcherNote.trim() || null,
      reasoning: reasoning.trim() || item.reasoning,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="glass-panel relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#00F0FF]/15 pb-4">
          <div>
            <span className="font-mono text-[10px] font-semibold tracking-widest text-[#00F0FF] uppercase">
              Human-in-the-Loop Validation
            </span>
            <h2 className="mt-1 text-lg font-bold text-white">
              Koreksi Label Kategori (Kode 1–11)
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Original text preview */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-[#030712]/80 p-3.5 text-xs leading-relaxed text-slate-200 italic">
          &ldquo;{item.original_text}&rdquo;
        </div>

        {/* 11-Category Selector */}
        <div className="mt-5">
          <label
            htmlFor="edit-category-code"
            className="mb-1.5 block font-mono text-[11px] font-semibold text-slate-300 uppercase"
          >
            Pilih Kategori Resmi Telkom University (1–11)
          </label>
          <select
            id="edit-category-code"
            value={categoryCode}
            onChange={(e) => setCategoryCode(Number(e.target.value))}
            className="w-full rounded-xl border border-[#00F0FF]/25 bg-[#030712] px-3 py-2.5 text-xs text-slate-100 focus:border-[#00F0FF] focus:outline-none"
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

        {/* Researcher Note */}
        <div className="mt-4">
          <label
            htmlFor="edit-researcher-note"
            className="mb-1.5 block font-mono text-[11px] font-semibold text-slate-300 uppercase"
          >
            Catatan Validasi Peneliti (Opsional)
          </label>
          <input
            id="edit-researcher-note"
            type="text"
            value={researcherNote}
            onChange={(e) => setResearcherNote(e.target.value)}
            placeholder="Contoh: Divalidasi coder 1 sebagai kritik sarkastik"
            className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
          />
        </div>

        {/* Reasoning */}
        <div className="mt-4">
          <label
            htmlFor="edit-reasoning"
            className="mb-1.5 block font-mono text-[11px] font-semibold text-slate-300 uppercase"
          >
            Penalaran / Reasoning
          </label>
          <textarea
            id="edit-reasoning"
            rows={3}
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712] p-3 text-xs leading-relaxed text-slate-100 focus:border-[#00F0FF] focus:outline-none"
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#00F0FF]/15 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-50"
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
