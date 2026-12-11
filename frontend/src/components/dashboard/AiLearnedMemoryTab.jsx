import { useMemo, useState } from 'react'
import {
  BrainCircuit,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react'
import { API_BASE_URL, TAXONOMY_11 } from '../../data/samples.js'

export default function AiLearnedMemoryTab({
  entries,
  loading,
  onRefresh,
  onEntryUpdated,
}) {
  const [filterStatus, setFilterStatus] = useState('unverified') // 'all' | 'unverified' | 'verified'
  const [searchQuery, setSearchQuery] = useState('')
  const [draftCodes, setDraftCodes] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      if (filterStatus === 'unverified' && item.is_verified) return false
      if (filterStatus === 'verified' && !item.is_verified) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          item.keyword_or_pattern.toLowerCase().includes(q) ||
          item.category_name.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [entries, filterStatus, searchQuery])

  const unverifiedCount = entries.filter((e) => !e.is_verified).length
  const verifiedCount = entries.length - unverifiedCount

  const handleVerify = async (entry) => {
    const selectedCode = draftCodes[entry.id] ?? entry.category_code
    setSavingId(entry.id)
    setFeedback(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/knowledge-base/${entry.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_code: Number(selectedCode),
          is_verified: true,
        }),
      })

      if (!response.ok) {
        throw new Error(`Gagal memverifikasi kosakata (HTTP ${response.status}).`)
      }

      const updated = await response.json()
      onEntryUpdated(updated)
      setFeedback(`"${updated.keyword_or_pattern}" berhasil diverifikasi ke Memori Riset.`)
    } catch (err) {
      setFeedback(err.message || 'Gagal memperbarui entri.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="space-y-5">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7C3AED]/45 bg-[#7C3AED]/15 text-violet-300">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-widest text-[#00F0FF] uppercase">
                SELF-LEARNING KNOWLEDGE BASE
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
                Memori Kosakata Baru (AI Learned)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                Kamus pola dan kosakata yang dikurasi peneliti sebagai rujukan prioritas (Knowledge
                Base) pendamping model lokal IndoBERTweet. Tinjau kodenya (1–11) lalu verifikasi ke
                memori riset.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#00F0FF]/25 bg-[#030712]/70 px-4 py-2 font-mono text-xs font-semibold text-[#00F0FF] transition hover:border-[#00F0FF]/55"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>

        {/* Filter Bar + Search */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#00F0FF]/15 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterStatus('unverified')}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition ${
                filterStatus === 'unverified'
                  ? 'border-[#FFB800]/55 bg-[#FFB800]/15 text-[#FFB800]'
                  : 'border-slate-800 bg-[#030712]/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              Belum Diverifikasi ({unverifiedCount})
            </button>

            <button
              type="button"
              onClick={() => setFilterStatus('verified')}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition ${
                filterStatus === 'verified'
                  ? 'border-[#00FFA3]/55 bg-[#00FFA3]/15 text-[#00FFA3]'
                  : 'border-slate-800 bg-[#030712]/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              Terverifikasi ({verifiedCount})
            </button>

            <button
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition ${
                filterStatus === 'all'
                  ? 'border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#00F0FF]'
                  : 'border-slate-800 bg-[#030712]/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              Semua ({entries.length})
            </button>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kosakata / kategori..."
              className="w-full rounded-xl border border-[#00F0FF]/20 bg-[#030712]/80 py-2 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
            />
          </div>
        </div>

        {feedback && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#00FFA3]/35 bg-[#00FFA3]/10 px-4 py-2.5 text-xs text-[#00FFA3]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-100 font-mono text-[11px] text-slate-700 uppercase dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
              <tr>
                <th className="px-4 py-3">Kosakata / Pola Baru</th>
                <th className="px-4 py-3 text-center">Freq</th>
                <th className="px-4 py-3">Kategori / Kode (1–11)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi Peneliti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800/80 dark:bg-transparent">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center font-mono text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#00F0FF]" />
                    Memuat kosakata AI Learned...
                  </td>
                </tr>
              ) : filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-400">
                    <Sparkles className="mx-auto mb-2 h-6 w-6 text-violet-400" />
                    <p className="font-medium text-slate-200">
                      Belum ada kosakata baru pada filter ini.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Analisis teks/CSV baru di tab Text &amp; CSV Analyzer agar Gemini API
                      menangkap kosakata slang baru secara otomatis.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const selectedCode = draftCodes[entry.id] ?? entry.category_code
                  const isSaving = savingId === entry.id

                  return (
                    <tr key={entry.id} className="hover:bg-[#00F0FF]/5">
                      <td className="px-4 py-3">
                        <div className="font-mono text-sm font-semibold text-cyan-200">
                          {entry.keyword_or_pattern}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                          ID #{entry.id} • {entry.main_category}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center font-mono font-bold text-white">
                        {entry.frequency}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={selectedCode}
                          onChange={(e) =>
                            setDraftCodes((prev) => ({
                              ...prev,
                              [entry.id]: Number(e.target.value),
                            }))
                          }
                          className="rounded-lg border border-[#00F0FF]/25 bg-[#030712] px-2.5 py-1.5 text-xs text-slate-100 focus:border-[#00F0FF] focus:outline-none"
                        >
                          {TAXONOMY_11.map((cat) => (
                            <option key={cat.code} value={cat.code}>
                              [{cat.code}] {cat.category_name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        {entry.is_verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#00FFA3]/35 bg-[#00FFA3]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#00FFA3]">
                            <CheckCircle2 className="h-3 w-3" />
                            Terverifikasi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#FFB800]/35 bg-[#FFB800]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#FFB800]">
                            <Clock className="h-3 w-3" />
                            Belum Diverifikasi
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleVerify(entry)}
                          className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-semibold text-slate-950 disabled:opacity-50"
                        >
                          {isSaving ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Menyimpan...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Verifikasi ke Memori Riset
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
