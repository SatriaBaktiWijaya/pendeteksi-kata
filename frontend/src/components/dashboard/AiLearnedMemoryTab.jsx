import { useMemo, useState } from 'react'
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Cpu,
  Download,
  FileJson,
  FileSpreadsheet,
  Inbox,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import { API_BASE_URL, TAXONOMY_11 } from '../../data/samples.js'
import GeoSquadAvatar from '../GeoSquadAvatar.jsx'

export default function AiLearnedMemoryTab({
  entries = [],
  feedbackEntries = [],
  autoLabelRules = [],
  loading,
  isGuest = false,
  onRefresh,
  onEntryUpdated,
  onFeedbackChanged,
}) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  // 2 Sub-tabs: 'feedback' (Antrean Koreksi & Review) | 'rules' (Aturan Auto-Label & Kamus)
  const [subTab, setSubTab] = useState('feedback')

  // Sub-tab 1: Feedback Queue state
  const [fbFilter, setFbFilter] = useState('pending') // 'pending' | 'approved' | 'rejected' | 'all'
  const [fbSearch, setFbSearch] = useState('')
  const [exportScope, setExportScope] = useState('approved') // 'approved' | 'all'
  const [exportingFmt, setExportingFmt] = useState(null)
  const [reviewDrafts, setReviewDrafts] = useState({})
  const [reviewingId, setReviewingId] = useState(null)

  // Sub-tab 2: Auto-Label Rules + Manual Labeling state
  const [newRuleType, setNewRuleType] = useState('phrase_combo')
  const [newRuleCode, setNewRuleCode] = useState(3)
  const [newRulePattern, setNewRulePattern] = useState('')
  const [newRuleNote, setNewRuleNote] = useState('')
  const [creatingRule, setCreatingRule] = useState(false)
  const [ruleSearch, setRuleSearch] = useState('')
  const [ruleCategoryFilter, setRuleCategoryFilter] = useState('all')
  const [mutatingRuleId, setMutatingRuleId] = useState(null)

  // Legacy AI Learned KB verification state
  const [draftCodes, setDraftCodes] = useState({})
  const [savingId, setSavingId] = useState(null)

  // Unified notification banner
  const [banner, setBanner] = useState(null) // { type: 'ok' | 'err', text: string }

  const pendingFbCount = feedbackEntries.filter((f) => f.status === 'pending').length
  const approvedFbCount = feedbackEntries.filter((f) => f.status === 'approved').length
  const rejectedFbCount = feedbackEntries.filter((f) => f.status === 'rejected').length
  const mismatchCount = feedbackEntries.filter(
    (f) => f.model_category_code !== (f.final_category_code || f.user_category_code),
  ).length
  const activeRuleCount = autoLabelRules.filter((r) => r.is_active).length

  const filteredFeedback = useMemo(() => {
    return feedbackEntries.filter((item) => {
      if (fbFilter !== 'all' && item.status !== fbFilter) return false
      if (fbSearch.trim()) {
        const q = fbSearch.trim().toLowerCase()
        return (
          item.original_text.toLowerCase().includes(q) ||
          item.user_category_name.toLowerCase().includes(q) ||
          item.model_category_name.toLowerCase().includes(q) ||
          (item.user_note || '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [feedbackEntries, fbFilter, fbSearch])

  const filteredRules = useMemo(() => {
    return autoLabelRules.filter((rule) => {
      if (ruleCategoryFilter !== 'all' && rule.category_code !== Number(ruleCategoryFilter)) {
        return false
      }
      if (ruleSearch.trim()) {
        const q = ruleSearch.trim().toLowerCase()
        return (
          rule.pattern.toLowerCase().includes(q) ||
          rule.category_name.toLowerCase().includes(q) ||
          (rule.note || '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [autoLabelRules, ruleCategoryFilter, ruleSearch])

  const getDraft = (item) => {
    return (
      reviewDrafts[item.id] || {
        finalCode: item.final_category_code || item.user_category_code,
        ruleType: item.suggested_pattern ? 'phrase_combo' : 'exact',
        customPattern: item.suggested_pattern || '',
        promote: true,
      }
    )
  }

  const updateDraft = (id, item, patch) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(item), ...patch },
    }))
  }

  const handleReviewFeedback = async (item, nextStatus) => {
    if (isGuest) return
    const draft = getDraft(item)
    setReviewingId(item.id)
    setBanner(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/feedback/${item.id}/review`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          final_category_code: nextStatus === 'approved' ? Number(draft.finalCode) : null,
          promote_to_auto_label: nextStatus === 'approved' ? Boolean(draft.promote) : false,
          rule_type: draft.ruleType,
          custom_pattern:
            draft.ruleType === 'phrase_combo' ? draft.customPattern.trim() || null : null,
        }),
      })
      if (!response.ok) {
        let message = `Gagal memproses review (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }
      setBanner({
        type: 'ok',
        text:
          nextStatus === 'approved'
            ? `Koreksi #${item.id} disetujui${draft.promote ? ' & dipromosikan ke Auto-Label aktif' : ''}.`
            : `Koreksi #${item.id} ditolak.`,
      })
      onFeedbackChanged?.()
    } catch (err) {
      setBanner({ type: 'err', text: err.message || 'Gagal memperbarui status koreksi.' })
    } finally {
      setReviewingId(null)
    }
  }

  const handleExportFeedback = async (fmt) => {
    if (isGuest) return
    setExportingFmt(fmt)
    setBanner(null)
    try {
      const url = `${API_BASE_URL}/api/feedback/export?format=${fmt}&status=${exportScope}`
      const response = await fetch(url, { credentials: 'include' })
      if (!response.ok) {
        throw new Error(`Gagal mengekspor data (HTTP ${response.status}).`)
      }
      const blob = await response.blob()
      const dlUrl = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = dlUrl
      a.download = `asik_feedback_${exportScope}.${fmt}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(dlUrl)
      setBanner({
        type: 'ok',
        text: `Berhasil mengekspor dataset koreksi (${exportScope}) dalam format .${fmt.toUpperCase()}.`,
      })
    } catch (err) {
      setBanner({ type: 'err', text: err.message || 'Gagal mengekspor dataset.' })
    } finally {
      setExportingFmt(null)
    }
  }

  const handleCreateRule = async (event) => {
    event.preventDefault()
    if (isGuest || !newRulePattern.trim()) return

    setCreatingRule(true)
    setBanner(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auto-label-rules`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rule_type: newRuleType,
          pattern: newRulePattern.trim(),
          category_code: Number(newRuleCode),
          note: newRuleNote.trim() || null,
          is_active: true,
        }),
      })
      if (!response.ok) {
        let message = `Gagal menyimpan aturan (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }
      setNewRulePattern('')
      setNewRuleNote('')
      setBanner({
        type: 'ok',
        text: 'Aturan auto-label baru tersimpan di Supabase dan langsung aktif pada mesin analisis.',
      })
      onFeedbackChanged?.()
    } catch (err) {
      setBanner({ type: 'err', text: err.message || 'Gagal menyimpan aturan.' })
    } finally {
      setCreatingRule(false)
    }
  }

  const handleToggleRule = async (rule) => {
    if (isGuest) return
    setMutatingRuleId(rule.id)
    setBanner(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auto-label-rules/${rule.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !rule.is_active }),
      })
      if (!response.ok) throw new Error(`Gagal mengubah status aturan (HTTP ${response.status}).`)
      onFeedbackChanged?.()
    } catch (err) {
      setBanner({ type: 'err', text: err.message || 'Gagal mengubah aturan.' })
    } finally {
      setMutatingRuleId(null)
    }
  }

  const handleDeleteRule = async (rule) => {
    if (isGuest) return
    if (!window.confirm(`Hapus aturan auto-label "${rule.pattern}"?`)) return
    setMutatingRuleId(rule.id)
    setBanner(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auto-label-rules/${rule.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!response.ok) throw new Error(`Gagal menghapus aturan (HTTP ${response.status}).`)
      setBanner({ type: 'ok', text: `Aturan "${rule.pattern}" telah dihapus.` })
      onFeedbackChanged?.()
    } catch (err) {
      setBanner({ type: 'err', text: err.message || 'Gagal menghapus aturan.' })
    } finally {
      setMutatingRuleId(null)
    }
  }

  const handleVerifyKb = async (entry) => {
    if (isGuest) return
    const selectedCode = draftCodes[entry.id] ?? entry.category_code
    setSavingId(entry.id)
    setBanner(null)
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
      if (!response.ok) throw new Error(`Gagal memverifikasi kosakata (HTTP ${response.status}).`)
      const updated = await response.json()
      onEntryUpdated?.(updated)
      setBanner({
        type: 'ok',
        text: `"${updated.keyword_or_pattern}" berhasil diverifikasi ke Memori Riset.`,
      })
    } catch (err) {
      setBanner({ type: 'err', text: err.message || 'Gagal memperbarui entri.' })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="space-y-5 pb-10">
      {/* Header Banner + Sub-Tab Switcher */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6F6EFF] text-white dark:bg-[#F3A8F2] dark:text-[#141B38]">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                Active Learning • Supabase PostgreSQL
              </span>
              <h2 className="mt-0.5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Kurasi Koreksi &amp; Auto-Label
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#4B587C] sm:text-base dark:text-[#B8C5E6]">
                Tinjau koreksi prediksi dari Live Demo &amp; Dashboard, ekstrak dataset siap latih
                ulang (CSV/JSONL), dan kelola aturan auto-label 2-lapis untuk sarkasme &amp; 11
                kategori.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-4 py-2 text-xs font-semibold text-[#3B5BFF] transition hover:border-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#1CE3C8] dark:hover:border-[#1CE3C8]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>

        {/* 2 Sub-Tab Buttons */}
        <div
          role="tablist"
          aria-label="Sub-tab Memori AI Learned"
          className="mt-5 flex flex-wrap gap-2 border-t border-[#D6E5F2] pt-4 dark:border-white/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'feedback'}
            onClick={() => setSubTab('feedback')}
            className={`allo-tnum inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
              subTab === 'feedback'
                ? 'border-[#3B5BFF] bg-[#3B5BFF] text-white dark:border-[#1CE3C8] dark:bg-[#1CE3C8] dark:text-[#141B38]'
                : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
            }`}
          >
            <Inbox className="h-4 w-4" />
            Antrean Koreksi &amp; Review ({pendingFbCount} Pending)
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'rules'}
            onClick={() => setSubTab('rules')}
            className={`allo-tnum inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
              subTab === 'rules'
                ? 'border-[#3B5BFF] bg-[#3B5BFF] text-white dark:border-[#1CE3C8] dark:bg-[#1CE3C8] dark:text-[#141B38]'
                : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Kamus &amp; Aturan Auto-Label ({activeRuleCount} Aktif)
          </button>
        </div>

        {banner && (
          <div
            role={banner.type === 'err' ? 'alert' : 'status'}
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              banner.type === 'ok'
                ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                : 'border-[#E11D48]/35 bg-[#E11D48]/10 text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]'
            }`}
          >
            {banner.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        )}
      </div>

      {/* ============================================================
          SUB-TAB 1: ANTREAN KOREKSI & REVIEW USER + EKSPOR CSV/JSONL
          ============================================================ */}
      {subTab === 'feedback' && (
        <div className="space-y-5">
          {/* 3 Summary KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                Menunggu Review
              </div>
              <div className="allo-tnum mt-1 text-2xl font-bold text-[#3B5BFF] dark:text-[#7DD3FC]">
                {pendingFbCount}
              </div>
              <div className="mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Koreksi baru dari Live Demo &amp; Dashboard
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                Disetujui (Siap Ekstrak)
              </div>
              <div className="allo-tnum mt-1 text-2xl font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                {approvedFbCount}
              </div>
              <div className="mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Tervalidasi peneliti untuk fine-tuning
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                Kasus Model Meleset
              </div>
              <div className="allo-tnum mt-1 text-2xl font-bold text-[#6F6EFF] dark:text-[#F3A8F2]">
                {mismatchCount}
              </div>
              <div className="mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Total koreksi berbeda dari prediksi awal
              </div>
            </div>
          </div>

          {/* Filter + Export Bar */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'pending', label: `Pending (${pendingFbCount})` },
                { id: 'approved', label: `Approved (${approvedFbCount})` },
                { id: 'rejected', label: `Rejected (${rejectedFbCount})` },
                { id: 'all', label: `Semua (${feedbackEntries.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFbFilter(tab.id)}
                  className={`allo-tnum rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    fbFilter === tab.id
                      ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/14 dark:text-[#1CE3C8]'
                      : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <div className="relative min-w-[200px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#4B587C] dark:text-[#B8C5E6]" />
                <input
                  type="text"
                  value={fbSearch}
                  onChange={(e) => setFbSearch(e.target.value)}
                  placeholder="Cari teks atau catatan..."
                  className="w-full rounded-lg border border-[#D6E5F2] bg-white py-1.5 pr-3 pl-8 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                />
              </div>
            </div>

            {!isGuest && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Cakupan ekspor feedback"
                  value={exportScope}
                  onChange={(e) => setExportScope(e.target.value)}
                  className="rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                >
                  <option value="approved">Ekspor: Approved saja</option>
                  <option value="all">Ekspor: Semua status</option>
                </select>

                <button
                  type="button"
                  disabled={Boolean(exportingFmt)}
                  onClick={() => handleExportFeedback('csv')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-3 py-1.5 text-xs font-bold text-[#0B7A6C] transition hover:bg-[#1CE3C8]/24 disabled:opacity-50 dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]"
                >
                  {exportingFmt === 'csv' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                  )}
                  Ekspor .CSV
                </button>

                <button
                  type="button"
                  disabled={Boolean(exportingFmt)}
                  onClick={() => handleExportFeedback('jsonl')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#6F6EFF]/40 bg-[#6F6EFF]/12 px-3 py-1.5 text-xs font-bold text-[#3B5BFF] transition hover:bg-[#6F6EFF]/20 disabled:opacity-50 dark:border-[#F3A8F2]/40 dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2]"
                >
                  {exportingFmt === 'jsonl' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileJson className="h-3.5 w-3.5" />
                  )}
                  Ekspor .JSONL
                </button>
              </div>
            )}
          </div>

          {/* Feedback Cards */}
          {loading ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-xs text-[#4B587C] dark:text-[#B8C5E6]">
              <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
              Memuat antrean koreksi dari Supabase...
            </div>
          ) : filteredFeedback.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center">
              <Download className="mx-auto h-7 w-7 text-[#3B5BFF] dark:text-[#1CE3C8]" />
              <h3 className="mt-3 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Belum Ada Koreksi Masuk
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Uji kalimat di Live Demo lalu klik <strong>Koreksi Label</strong>, atau edit label
                di Dashboard agar koreksi masuk otomatis ke sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredFeedback.map((item) => {
                const draft = getDraft(item)
                const isBusy = reviewingId === item.id
                return (
                  <article key={item.id} className="glass-panel rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="allo-tnum rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-0.5 text-xs font-bold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                          #{item.id} • {item.source_page}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                            item.status === 'approved'
                              ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:text-[#1CE3C8]'
                              : item.status === 'rejected'
                                ? 'border-[#E11D48]/35 bg-[#E11D48]/10 text-[#BE123C] dark:text-[#FB7185]'
                                : 'border-[#6F6EFF]/35 bg-[#6F6EFF]/12 text-[#3B5BFF] dark:text-[#F3A8F2]'
                          }`}
                        >
                          {item.status === 'approved' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : item.status === 'rejected' ? (
                            <XCircle className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {item.status}
                        </span>
                        <span className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                          oleh {item.submitted_by || 'Pengunjung Publik'}
                        </span>
                      </div>

                      {item.reviewed_by && (
                        <span className="text-xs font-medium text-[#0B7A6C] dark:text-[#1CE3C8]">
                          Direview: {item.reviewed_by}
                        </span>
                      )}
                    </div>

                    {/* Text + Model vs User Comparison */}
                    <p className="mt-3 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-3.5 text-base font-semibold text-[#1A2347] dark:border-white/10 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                      &ldquo;{item.original_text}&rdquo;
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="flex items-center gap-2.5 rounded-xl border border-[#D6E5F2] bg-white p-3 dark:border-white/10 dark:bg-[#1C254A]">
                        <GeoSquadAvatar
                          categoryCode={item.model_category_code}
                          size="xs"
                          isDark={isDark}
                          interactive={false}
                          clickable={false}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                            Prediksi Model ({item.model_engine})
                          </div>
                          <div className="allo-tnum truncate text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            [{item.model_category_code}] {item.model_category_name} (
                            {item.model_confidence}%)
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-xl border border-[#3B5BFF]/30 bg-[#3B5BFF]/8 p-3 dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/10">
                        <GeoSquadAvatar
                          categoryCode={item.final_category_code || item.user_category_code}
                          size="xs"
                          isDark={isDark}
                          interactive={false}
                          clickable={false}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#3B5BFF] dark:text-[#1CE3C8]">
                            {item.final_category_code ? 'Label Final Peneliti' : 'Usulan Koreksi User'}
                          </div>
                          <div className="allo-tnum truncate text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            [{item.final_category_code || item.user_category_code}]{' '}
                            {item.final_category_name || item.user_category_name}
                          </div>
                        </div>
                      </div>
                    </div>

                    {item.user_note && (
                      <p className="mt-2.5 text-xs italic text-[#4B587C] dark:text-[#B8C5E6]">
                        Catatan: &ldquo;{item.user_note}&rdquo;
                      </p>
                    )}

                    {/* Review Controls for Admin / Researcher */}
                    {!isGuest && item.status !== 'approved' && (
                      <div className="mt-4 space-y-3 border-t border-[#D6E5F2] pt-3.5 dark:border-white/10">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                          <div className="md:col-span-4">
                            <label className="mb-1 block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                              Label Final (1–11)
                            </label>
                            <select
                              value={draft.finalCode}
                              onChange={(e) =>
                                updateDraft(item.id, item, { finalCode: Number(e.target.value) })
                              }
                              className="w-full rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                            >
                              {TAXONOMY_11.map((cat) => (
                                <option key={cat.code} value={cat.code}>
                                  [{cat.code}] {cat.category_name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="md:col-span-4">
                            <label className="mb-1 block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                              Mode Auto-Label
                            </label>
                            <select
                              value={draft.ruleType}
                              onChange={(e) =>
                                updateDraft(item.id, item, { ruleType: e.target.value })
                              }
                              className="w-full rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                            >
                              <option value="exact">Kalimat Penuh (Exact)</option>
                              <option value="phrase_combo">Pola Frasa Kombinasi (+)</option>
                            </select>
                          </div>

                          <div className="md:col-span-4">
                            <label className="mb-1 block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                              {draft.ruleType === 'phrase_combo'
                                ? 'Pola Frasa (mis. keren banget + telat)'
                                : 'Promosi Auto-Label'}
                            </label>
                            {draft.ruleType === 'phrase_combo' ? (
                              <input
                                type="text"
                                value={draft.customPattern}
                                onChange={(e) =>
                                  updateDraft(item.id, item, { customPattern: e.target.value })
                                }
                                placeholder="frasa1 + frasa2|sinonim"
                                className="w-full rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                              />
                            ) : (
                              <label className="inline-flex cursor-pointer items-center gap-2 py-1.5 text-xs font-medium text-[#1A2347] dark:text-[#F7FCFF]">
                                <input
                                  type="checkbox"
                                  checked={draft.promote}
                                  onChange={(e) =>
                                    updateDraft(item.id, item, { promote: e.target.checked })
                                  }
                                  className="h-4 w-4 rounded accent-[#3B5BFF] dark:accent-[#1CE3C8]"
                                />
                                Aktifkan sebagai Auto-Label
                              </label>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReviewFeedback(item, 'rejected')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-3.5 py-2 text-xs font-bold text-[#BE123C] transition hover:bg-[#E11D48]/18 disabled:opacity-50 dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Tolak
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReviewFeedback(item, 'approved')}
                            className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Setujui &amp; Auto-Label
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          SUB-TAB 2: ATURAN AUTO-LABEL 2-LAPIS + FORM MANUAL + KAMUS KB
          ============================================================ */}
      {subTab === 'rules' && (
        <div className="space-y-5">
          {/* Manual Labeling Form */}
          {!isGuest && (
            <form onSubmit={handleCreateRule} className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                <Plus className="h-4 w-4" />
                Tambah Pelabelan &amp; Aturan Auto-Label Manual
              </div>
              <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Tambahkan pola sarkasme atau kategori 1–11 lainnya. Gunakan <code>+</code> untuk
                kombinasi kata wajib dan <code>|</code> untuk sinonim (contoh:{' '}
                <code>keren banget|mantap + baru datang|telat</code>).
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="flex items-center gap-2.5 md:col-span-4">
                  <GeoSquadAvatar
                    categoryCode={Number(newRuleCode)}
                    size="xs"
                    isDark={isDark}
                    interactive={false}
                    clickable={false}
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="new-rule-code"
                      className="mb-1 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                    >
                      Kategori (1–11)
                    </label>
                    <select
                      id="new-rule-code"
                      value={newRuleCode}
                      onChange={(e) => setNewRuleCode(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#D6E5F2] bg-white px-2.5 py-2 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                    >
                      {TAXONOMY_11.map((cat) => (
                        <option key={cat.code} value={cat.code}>
                          [{cat.code}] {cat.category_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="new-rule-type"
                    className="mb-1 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                  >
                    Tipe Aturan
                  </label>
                  <select
                    id="new-rule-type"
                    value={newRuleType}
                    onChange={(e) => setNewRuleType(e.target.value)}
                    className="w-full rounded-xl border border-[#D6E5F2] bg-white px-2.5 py-2 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                  >
                    <option value="phrase_combo">Pola Frasa Kombinasi (+)</option>
                    <option value="exact">Kalimat Penuh (Exact)</option>
                  </select>
                </div>

                <div className="md:col-span-5">
                  <label
                    htmlFor="new-rule-pattern"
                    className="mb-1 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                  >
                    {newRuleType === 'phrase_combo' ? 'Pola Frasa Pemicu' : 'Kalimat Penuh'}
                  </label>
                  <input
                    id="new-rule-pattern"
                    type="text"
                    required
                    value={newRulePattern}
                    onChange={(e) => setNewRulePattern(e.target.value)}
                    placeholder={
                      newRuleType === 'phrase_combo'
                        ? 'Contoh: rajin banget + baru muncul|telat'
                        : 'Contoh: Wah keren banget ya, baru datang pas udah kelar 🙂'
                    }
                    className="w-full rounded-xl border border-[#D6E5F2] bg-white px-3 py-2 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-end gap-3">
                <div className="min-w-[240px] flex-1">
                  <label
                    htmlFor="new-rule-note"
                    className="mb-1 block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]"
                  >
                    Penjelasan Pragmatik (Opsional — tampil di alasan prediksi)
                  </label>
                  <input
                    id="new-rule-note"
                    type="text"
                    value={newRuleNote}
                    onChange={(e) => setNewRuleNote(e.target.value)}
                    placeholder="Contoh: Pujian semu yang menyindir keterlambatan rekan tim."
                    className="w-full rounded-xl border border-[#D6E5F2] bg-white px-3 py-2 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingRule || !newRulePattern.trim()}
                  className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-50"
                >
                  {creatingRule ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Simpan Aturan Auto-Label
                </button>
              </div>
            </form>
          )}

          {/* Auto-Label Rules Table */}
          <div className="glass-panel overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E5F2] p-4 dark:border-white/10">
              <div>
                <h3 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                  Daftar Aturan Auto-Label
                </h3>
                <p className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                  {filteredRules.length} aturan ditampilkan • {activeRuleCount} aktif di mesin
                  prediksi
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter kategori aturan"
                  value={ruleCategoryFilter}
                  onChange={(e) => setRuleCategoryFilter(e.target.value)}
                  className="rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]"
                >
                  <option value="all">Semua Kategori (1–11)</option>
                  {TAXONOMY_11.map((cat) => (
                    <option key={cat.code} value={cat.code}>
                      [{cat.code}] {cat.category_name}
                    </option>
                  ))}
                </select>

                <div className="relative min-w-[190px]">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#4B587C] dark:text-[#B8C5E6]" />
                  <input
                    type="text"
                    value={ruleSearch}
                    onChange={(e) => setRuleSearch(e.target.value)}
                    placeholder="Cari pola..."
                    className="w-full rounded-lg border border-[#D6E5F2] bg-white py-1.5 pr-3 pl-8 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                  <tr>
                    <th className="px-4 py-3">Tipe &amp; Pola</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3 text-center">Terpakai</th>
                    <th className="px-4 py-3">Status</th>
                    {!isGuest && <th className="px-4 py-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6E5F2] bg-white dark:divide-white/10 dark:bg-transparent">
                  {filteredRules.map((rule) => {
                    const busy = mutatingRuleId === rule.id
                    return (
                      <tr key={rule.id} className="hover:bg-[#EEF6FB]/60 dark:hover:bg-white/5">
                        <td className="max-w-[360px] px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md border border-[#D6E5F2] bg-[#EEF6FB] px-1.5 py-0.5 text-xs font-bold text-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#7DD3FC]">
                              {rule.rule_type === 'exact' ? 'EXACT' : 'POLA FRASA'}
                            </span>
                            <span className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                              {rule.source}
                            </span>
                          </div>
                          <div className="mt-1 font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                            {rule.pattern}
                          </div>
                          {rule.note && (
                            <div className="mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                              {rule.note}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <span className="allo-tnum font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            [{rule.category_code}] {rule.category_name}
                          </span>
                          <div className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                            {rule.main_category}
                          </div>
                        </td>

                        <td className="allo-tnum px-4 py-3 text-center font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                          {rule.hit_count}×
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              rule.is_active
                                ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:text-[#1CE3C8]'
                                : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6]'
                            }`}
                          >
                            {rule.is_active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>

                        {!isGuest && (
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleRule(rule)}
                                className="rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1 text-xs font-semibold text-[#1A2347] hover:border-[#3B5BFF] hover:text-[#3B5BFF] disabled:opacity-50 dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8]"
                              >
                                {rule.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                aria-label="Hapus aturan"
                                onClick={() => handleDeleteRule(rule)}
                                className="rounded-lg border border-[#E11D48]/30 bg-[#E11D48]/10 p-1.5 text-[#BE123C] hover:bg-[#E11D48]/18 disabled:opacity-50 dark:border-[#FB7185]/35 dark:bg-[#FB7185]/12 dark:text-[#FB7185]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legacy AI Learned Knowledge Base Entries (if any) */}
          {entries.length > 0 && (
            <div className="glass-panel overflow-hidden rounded-2xl">
              <div className="border-b border-[#D6E5F2] p-4 dark:border-white/10">
                <h3 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                  Kamus Kosakata AI Learned
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                    <tr>
                      <th className="px-4 py-3">Kosakata / Pola</th>
                      <th className="px-4 py-3 text-center">Freq</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6E5F2] bg-white dark:divide-white/10 dark:bg-transparent">
                    {entries.map((entry) => {
                      const selectedCode = draftCodes[entry.id] ?? entry.category_code
                      const isSaving = savingId === entry.id
                      return (
                        <tr key={entry.id}>
                          <td className="px-4 py-3 font-bold text-[#3B5BFF] dark:text-[#7DD3FC]">
                            {entry.keyword_or_pattern}
                          </td>
                          <td className="allo-tnum px-4 py-3 text-center font-bold">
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
                              className="rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-2 py-1 text-xs dark:border-white/15 dark:bg-[#141B38]"
                            >
                              {TAXONOMY_11.map((cat) => (
                                <option key={cat.code} value={cat.code}>
                                  [{cat.code}] {cat.category_name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {!isGuest && (
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleVerifyKb(entry)}
                                className="btn-gradient-cyber inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                              >
                                <Cpu className="h-3.5 w-3.5" />
                                Verifikasi
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
