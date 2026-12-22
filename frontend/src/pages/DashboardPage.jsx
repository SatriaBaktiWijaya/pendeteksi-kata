import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Eye, Filter, Loader2, RotateCcw } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import DashboardHeader from '../components/dashboard/DashboardHeader.jsx'
import InputCard from '../components/dashboard/InputCard.jsx'
import KpiSummaryRow from '../components/dashboard/KpiSummaryRow.jsx'
import AnalyticsSection from '../components/dashboard/AnalyticsSection.jsx'
import ResultCard from '../components/dashboard/ResultCard.jsx'
import EditLabelModal from '../components/dashboard/EditLabelModal.jsx'
import EmptyState from '../components/dashboard/EmptyState.jsx'
import AiLearnedMemoryTab from '../components/dashboard/AiLearnedMemoryTab.jsx'
import QuickCountQuestTab from '../components/dashboard/QuickCountQuestTab.jsx'
import QuestModerationTab from '../components/dashboard/QuestModerationTab.jsx'
import ExportReportModal from '../components/dashboard/ExportReportModal.jsx'
import PrintableReport from '../components/dashboard/PrintableReport.jsx'
import {
  API_BASE_URL,
  QUICK_SAMPLES,
  exportClientCsvFallback,
  getCategoryMeta,
} from '../data/samples.js'

const DEFAULT_PROJECTS = [
  {
    id: 'local-1',
    backendId: null,
    name: 'Riset Kesantunan Media Sosial X',
    results: [],
  },
  {
    id: 'local-2',
    backendId: null,
    name: 'Wacana Paralinguistik Komentar IG',
    results: [],
  },
]

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const isGuest = user?.role === 'guest'

  const [activeTab, setActiveTab] = useState('analyzer') // 'analyzer' | 'memory' | 'quick-count' | 'moderation'
  const [projects, setProjects] = useState(DEFAULT_PROJECTS)
  const [activeProjectId, setActiveProjectId] = useState(DEFAULT_PROJECTS[0].id)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const [inputText, setInputText] = useState('')
  const [appendMode, setAppendMode] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [apiStatus, setApiStatus] = useState('checking')
  const [kbEntriesCount, setKbEntriesCount] = useState(null)

  const [selectedCategoryCode, setSelectedCategoryCode] = useState(null)
  const [editingItem, setEditingItem] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState('')
  const [exportModalOpen, setExportModalOpen] = useState(false)

  // Real-time Chi-Square state
  const [chiSquare, setChiSquare] = useState(null)
  const [chiSquareLoading, setChiSquareLoading] = useState(false)

  // Tab 2: AI Learned Memory + Feedback Review + Auto-Label Rules
  const [aiLearnedEntries, setAiLearnedEntries] = useState([])
  const [memoryLoading, setMemoryLoading] = useState(false)
  const [feedbackEntries, setFeedbackEntries] = useState([])
  const [autoLabelRules, setAutoLabelRules] = useState([])
  const [feedbackLoading, setFeedbackLoading] = useState(false)

  // Tab 3: Admin Quick Count Quest
  const [quickCountData, setQuickCountData] = useState(null)
  const [quickCountLoading, setQuickCountLoading] = useState(false)

  // Tab 4: Admin Quest Moderation
  const [pendingQuestions, setPendingQuestions] = useState([])
  const [moderationLoading, setModerationLoading] = useState(false)

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId],
  )

  const results = activeProject.results

  const checkApiHealth = useCallback(async () => {
    setApiStatus('checking')
    try {
      const response = await fetch(`${API_BASE_URL}/health`)
      if (response.ok) {
        const data = await response.json()
        setApiStatus('connected')
        if (typeof data.knowledge_base_entries === 'number') {
          setKbEntriesCount(data.knowledge_base_entries)
        }
      } else {
        setApiStatus('offline')
      }
    } catch {
      setApiStatus('offline')
    }
  }, [])

  const fetchAiLearnedMemory = useCallback(async () => {
    if (!user) return
    setMemoryLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/knowledge-base?source=ai_learned&limit=200`, {
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        setAiLearnedEntries(Array.isArray(data) ? data : [])
      }
    } catch {
      // keep existing
    } finally {
      setMemoryLoading(false)
    }
  }, [user])

  const fetchFeedbackAndRules = useCallback(async () => {
    if (!user) return
    setFeedbackLoading(true)
    try {
      const [fbRes, rulesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/feedback?limit=250`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/auto-label-rules`, { credentials: 'include' }),
      ])
      if (fbRes.ok) {
        const fbData = await fbRes.json()
        setFeedbackEntries(Array.isArray(fbData) ? fbData : [])
      }
      if (rulesRes.ok) {
        const rulesData = await rulesRes.json()
        setAutoLabelRules(Array.isArray(rulesData) ? rulesData : [])
      }
    } catch {
      // keep existing
    } finally {
      setFeedbackLoading(false)
    }
  }, [user])

  const fetchQuickCount = useCallback(async () => {
    if (!isAdmin) return
    setQuickCountLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/quest/quick-count`, {
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        setQuickCountData(data)
      }
    } catch {
      // keep existing
    } finally {
      setQuickCountLoading(false)
    }
  }, [isAdmin])

  const fetchPendingQuestions = useCallback(async () => {
    if (!isAdmin) return
    setModerationLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/quest/pending`, {
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        setPendingQuestions(Array.isArray(data) ? data : [])
      }
    } catch {
      // keep existing
    } finally {
      setModerationLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    if (!user) return
    checkApiHealth()
    fetchAiLearnedMemory()
    fetchFeedbackAndRules()
    if (isAdmin) {
      fetchQuickCount()
      fetchPendingQuestions()
    }
  }, [
    user,
    isAdmin,
    checkApiHealth,
    fetchAiLearnedMemory,
    fetchFeedbackAndRules,
    fetchQuickCount,
    fetchPendingQuestions,
  ])

  // Real-time Chi-Square calculation whenever results change
  useEffect(() => {
    const codes = results.map((item) => item.category_code).filter((c) => c >= 1 && c <= 11)
    const uniqueCount = new Set(codes).size

    if (codes.length < 2 || uniqueCount < 2) {
      setChiSquare(null)
      return
    }

    let cancelled = false
    const runChiSquare = async () => {
      setChiSquareLoading(true)
      try {
        const response = await fetch(`${API_BASE_URL}/api/stats/chi-square`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category_codes: codes,
            include_zero_categories: false,
          }),
        })
        if (response.ok && !cancelled) {
          const data = await response.json()
          setChiSquare(data)
        }
      } catch {
        if (!cancelled) setChiSquare(null)
      } finally {
        if (!cancelled) setChiSquareLoading(false)
      }
    }

    runChiSquare()
    return () => {
      cancelled = true
    }
  }, [results])

  const updateActiveProject = (updater) => {
    setProjects((prev) =>
      prev.map((project) => (project.id === activeProjectId ? updater(project) : project)),
    )
  }

  const ensureBackendProjectId = async (project) => {
    if (project.backendId || isGuest) return project.backendId
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: project.name }),
      })
      if (res.ok) {
        const created = await res.json()
        updateActiveProject((p) => ({ ...p, backendId: created.id }))
        return created.id
      }
    } catch {
      // proceed without backend project id
    }
    return null
  }

  const handleSelectProject = (projectId) => {
    setActiveProjectId(projectId)
    setSelectedCategoryCode(null)
    setError(null)
  }

  const handleCreateProject = async (name) => {
    if (isGuest) return
    let backendId = null
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      if (res.ok) {
        const created = await res.json()
        backendId = created.id
      }
    } catch {
      // fallback local
    }

    const newProject = {
      id: backendId ? `proj-${backendId}` : `local-${Date.now()}`,
      backendId,
      name,
      results: [],
    }
    setProjects((prev) => [newProject, ...prev])
    setActiveProjectId(newProject.id)
    setSelectedCategoryCode(null)
    setError(null)
  }

  const handleReset = () => {
    setInputText('')
    setError(null)
  }

  const handleAnalyzeLive = async () => {
    const texts = inputText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!texts.length) {
      setError('Masukkan minimal 1 kalimat untuk dianalisis.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const backendProjectId = await ensureBackendProjectId(activeProject)
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texts,
          project_id: backendProjectId,
        }),
      })

      if (!response.ok) {
        let message = `Gagal menganalisis teks (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) {
            message =
              typeof payload.detail === 'string'
                ? payload.detail
                : JSON.stringify(payload.detail)
          }
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      const normalized = Array.isArray(data) ? data : []

      setApiStatus('connected')
      updateActiveProject((project) => ({
        ...project,
        backendId: backendProjectId ?? project.backendId,
        results: appendMode ? [...normalized, ...project.results] : normalized,
      }))
      setSelectedCategoryCode(null)

      checkApiHealth()
      fetchAiLearnedMemory()
    } catch (err) {
      if (err instanceof TypeError) {
        setApiStatus('offline')
        setError(
          'Tidak dapat terhubung ke backend FastAPI di http://localhost:8000. Pastikan server uvicorn sedang berjalan.',
        )
      } else {
        setError(err.message || 'Terjadi kesalahan saat menganalisis teks.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleBatchComplete = (batchData) => {
    const incomingResults = batchData.results || []
    updateActiveProject((project) => ({
      ...project,
      backendId: batchData.project_id ?? project.backendId,
      results: appendMode ? [...incomingResults, ...project.results] : incomingResults,
    }))
    if (batchData.chi_square) {
      setChiSquare(batchData.chi_square)
    }
    setSelectedCategoryCode(null)
    checkApiHealth()
    fetchAiLearnedMemory()
  }

  const handleSaveEdit = async (patchPayload) => {
    setSavingEdit(true)
    setEditError('')
    const meta = getCategoryMeta(patchPayload.category_code)

    try {
      // Optional: save correction into Supabase feedback queue & auto-approve rule first
      // so any phrase_combo validation error (HTTP 400) keeps the modal open with a clear alert.
      if (patchPayload.save_to_feedback && patchPayload.original_text) {
        const fbResponse = await fetch(`${API_BASE_URL}/api/feedback`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            original_text: patchPayload.original_text,
            model_category_code: patchPayload.previous_category_code || patchPayload.category_code,
            model_confidence: patchPayload.previous_confidence_score ?? 0,
            model_engine:
              patchPayload.previous_detection_source === 'auto_label'
                ? 'AutoLabel'
                : patchPayload.previous_detection_source === 'dataset'
                  ? 'KnowledgeBase'
                  : 'BahasaAsik',
            user_category_code: patchPayload.category_code,
            user_note: patchPayload.researcher_note,
            suggested_pattern: patchPayload.suggested_pattern || null,
            source_page: 'dashboard',
            auto_approve: !isGuest,
            rule_type: patchPayload.rule_type || 'exact',
          }),
        })
        if (!fbResponse.ok) {
          let message = `Gagal menyimpan aturan Auto-Label (HTTP ${fbResponse.status}).`
          try {
            const payload = await fbResponse.json()
            if (payload?.detail) message = payload.detail
          } catch {
            // keep fallback message
          }
          setEditError(message)
          return
        }
        fetchFeedbackAndRules()
      }

      const response = await fetch(`${API_BASE_URL}/api/results/${patchPayload.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_code: patchPayload.category_code,
          is_manually_edited: true,
          researcher_note: patchPayload.researcher_note,
          reasoning: patchPayload.reasoning,
        }),
      })

      const updatedFromServer = response.ok ? await response.json() : null

      updateActiveProject((project) => ({
        ...project,
        results: project.results.map((item) => {
          if (item.id !== patchPayload.id) return item
          if (updatedFromServer) return updatedFromServer
          return {
            ...item,
            category_code: meta.code,
            main_category: meta.main_category,
            category_name: meta.category_name,
            is_manually_edited: true,
            researcher_note: patchPayload.researcher_note,
            reasoning: patchPayload.reasoning,
          }
        }),
      }))
      setEditingItem(null)
    } catch (err) {
      setEditError(err?.message || 'Gagal menghubungi server saat menyimpan koreksi.')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleExportDownload = (format) => {
    if (!results.length) return
    if (activeProject.backendId) {
      window.open(
        `${API_BASE_URL}/api/projects/${activeProject.backendId}/export?format=${format}`,
        '_blank',
      )
      return
    }
    exportClientCsvFallback(activeProject.name, results)
  }

  const handlePrintPdf = () => {
    setExportModalOpen(false)
    setTimeout(() => {
      window.print()
    }, 150)
  }

  const filteredResults = useMemo(() => {
    if (selectedCategoryCode === null) return results
    return results.filter((item) => item.category_code === selectedCategoryCode)
  }, [results, selectedCategoryCode])

  const editedCount = results.filter((item) => item.is_manually_edited).length
  const aiAgreement =
    results.length > 0
      ? Math.round(((results.length - editedCount) / results.length) * 100)
      : 100

  const unverifiedMemoryCount =
    aiLearnedEntries.filter((e) => !e.is_verified).length +
    feedbackEntries.filter((f) => f.status === 'pending').length

  const handleLoadFiveSamplesFromEmpty = () => {
    setInputText(QUICK_SAMPLES.fiveRandom)
    const textarea = document.getElementById('asik-textarea')
    textarea?.focus()
    textarea?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleFocusInput = () => {
    const textarea = document.getElementById('asik-textarea')
    textarea?.focus()
    textarea?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (authLoading) {
    return (
      <div className="bg-micro-grid flex min-h-screen items-center justify-center text-[#4B587C] dark:text-[#B8C5E6]">
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4 text-xs font-semibold">
          <Loader2 className="h-4 w-4 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
          Memverifikasi sesi keamanan...
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      {/* Main Screen Dashboard (hidden when printing PDF) */}
      <div className="bg-micro-grid flex min-h-screen text-[#1A2347] dark:text-[#F7FCFF] print:hidden">
        <DashboardSidebar
          user={user}
          onLogout={handleLogout}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          unverifiedMemoryCount={unverifiedMemoryCount}
          pendingQuestCount={pendingQuestions.length}
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={handleSelectProject}
          onCreateProject={handleCreateProject}
          onOpenExportModal={() => setExportModalOpen(true)}
          canExport={results.length > 0}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            projectName={activeProject.name}
            activeTab={activeTab}
            apiStatus={apiStatus}
            kbEntriesCount={kbEntriesCount}
            onRetryHealth={checkApiHealth}
            aiAgreement={aiAgreement}
            editedCount={editedCount}
            totalCount={results.length}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6">
            {isGuest && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-4 py-3 text-xs text-[#1A2347] dark:border-[#7DD3FC]/35 dark:bg-[#7DD3FC]/12 dark:text-[#F7FCFF]">
                <span className="inline-flex items-center gap-2 font-medium">
                  <Eye className="h-4 w-4 shrink-0 text-[#3B5BFF] dark:text-[#7DD3FC]" />
                  <span>
                    <strong>Mode Demo / Tamu (Read-Only):</strong> Anda dapat mencoba analisis teks
                    langsung &amp; melihat statistik, namun aksi modifikasi data, moderasi, dan export
                    terbatas untuk Peneliti/Admin.
                  </span>
                </span>
              </div>
            )}

            {activeTab === 'memory' && (
              <AiLearnedMemoryTab
                entries={aiLearnedEntries}
                feedbackEntries={feedbackEntries}
                autoLabelRules={autoLabelRules}
                loading={memoryLoading || feedbackLoading}
                isGuest={isGuest}
                onRefresh={() => {
                  fetchAiLearnedMemory()
                  fetchFeedbackAndRules()
                }}
                onEntryUpdated={(updated) => {
                  setAiLearnedEntries((prev) =>
                    prev.map((item) => (item.id === updated.id ? updated : item)),
                  )
                }}
                onFeedbackChanged={fetchFeedbackAndRules}
              />
            )}

            {activeTab === 'quick-count' && (
              <QuickCountQuestTab
                data={quickCountData}
                loading={quickCountLoading}
                onRefresh={fetchQuickCount}
              />
            )}

            {activeTab === 'moderation' && (
              <QuestModerationTab
                pendingQuestions={pendingQuestions}
                loading={moderationLoading}
                onRefresh={fetchPendingQuestions}
                onModerated={(removedId) => {
                  setPendingQuestions((prev) => prev.filter((q) => q.id !== removedId))
                  fetchQuickCount()
                }}
              />
            )}

            {activeTab === 'analyzer' && (
              <>
                <InputCard
                  inputText={inputText}
                  onInputChange={setInputText}
                  appendMode={appendMode}
                  onToggleAppend={() => setAppendMode((prev) => !prev)}
                  onReset={handleReset}
                  onAnalyzeLive={handleAnalyzeLive}
                  onBatchComplete={handleBatchComplete}
                  activeBackendProjectId={activeProject.backendId}
                  activeProjectName={activeProject.name}
                  loading={loading}
                  error={error}
                  onClearError={() => setError(null)}
                />

                <KpiSummaryRow results={results} />

                {results.length === 0 ? (
                  <EmptyState
                    onLoadFiveSamples={handleLoadFiveSamplesFromEmpty}
                    onFocusInput={handleFocusInput}
                  />
                ) : (
                  <>
                    <AnalyticsSection
                      results={results}
                      selectedCategoryCode={selectedCategoryCode}
                      onSelectCategoryCode={setSelectedCategoryCode}
                      chiSquare={chiSquare}
                      chiSquareLoading={chiSquareLoading}
                    />

                    <section className="space-y-4 pb-10">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                            Hasil Analisis Kode 1–11
                          </h2>
                          <p className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                            Menampilkan {filteredResults.length} dari {results.length} data
                            {selectedCategoryCode !== null
                              ? ` • Filter: [${selectedCategoryCode}] ${getCategoryMeta(selectedCategoryCode).category_name}`
                              : ''}
                          </p>
                        </div>

                        {selectedCategoryCode !== null && (
                          <button
                            type="button"
                            onClick={() => setSelectedCategoryCode(null)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B5BFF]/35 bg-[#3B5BFF]/10 px-3 py-1.5 text-xs font-semibold text-[#3B5BFF] transition hover:bg-[#3B5BFF]/18 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/20"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Tampilkan Semua
                          </button>
                        )}
                      </div>

                      {filteredResults.length === 0 ? (
                        <div className="glass-panel rounded-2xl p-8 text-center">
                          <Filter className="mx-auto h-6 w-6 text-[#4B587C] dark:text-[#B8C5E6]" />
                          <p className="mt-3 text-base font-medium text-[#1A2347] dark:text-[#F7FCFF]">
                            Tidak ada teks pada kategori kode [{selectedCategoryCode}].
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedCategoryCode(null)}
                            className="mt-3 rounded-lg border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-4 py-1.5 text-xs font-semibold text-[#3B5BFF] hover:bg-[#3B5BFF]/18 dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/20"
                          >
                            Tampilkan Semua Hasil
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {filteredResults.map((item, idx) => (
                            <ResultCard
                              key={item.id}
                              item={item}
                              index={idx}
                              onEdit={setEditingItem}
                            />
                          ))}
                        </div>
                      )}
                    </section>
                  </>
                )}
              </>
            )}
          </main>
        </div>

        {editingItem && (
          <EditLabelModal
            item={editingItem}
            saving={savingEdit}
            error={editError}
            onClose={() => {
              setEditError('')
              setEditingItem(null)
            }}
            onSave={handleSaveEdit}
          />
        )}

        {exportModalOpen && (
          <ExportReportModal
            projectName={activeProject.name}
            totalResults={results.length}
            hasChiSquare={Boolean(chiSquare)}
            onDownload={handleExportDownload}
            onPrintPdf={handlePrintPdf}
            onClose={() => setExportModalOpen(false)}
          />
        )}
      </div>

      {/* Dedicated Clean Print Stylesheet Report (Visible ONLY on window.print()) */}
      <PrintableReport
        projectName={activeProject.name}
        results={results}
        chiSquare={chiSquare}
      />
    </>
  )
}
