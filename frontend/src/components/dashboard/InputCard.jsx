import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Loader2,
  RotateCcw,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react'
import { API_BASE_URL, QUICK_SAMPLES } from '../../data/samples.js'
import { AiScanningOverlay } from '../motion/MotionPrimitives.jsx'

export default function InputCard({
  inputText,
  onInputChange,
  appendMode,
  onToggleAppend,
  onReset,
  onAnalyzeLive,
  onBatchComplete,
  activeBackendProjectId,
  activeProjectName,
  loading,
  error,
  onClearError,
}) {
  const [activeTab, setActiveTab] = useState('live')

  // Upload CSV/Excel states
  const fileInputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewData, setPreviewData] = useState(null)
  const [selectedColumn, setSelectedColumn] = useState('')
  const [previewLoading, setPreviewLoading] = useState(false)
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchProgress, setBatchProgress] = useState(0)
  const [uploadError, setUploadError] = useState(null)

  const lineCount = inputText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean).length

  const applySample = (text) => {
    setActiveTab('live')
    onClearError?.()
    onInputChange(text)
  }

  const handleFileSelected = async (file) => {
    if (!file) return
    setSelectedFile(file)
    setPreviewData(null)
    setSelectedColumn('')
    setUploadError(null)
    setPreviewLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_BASE_URL}/api/upload/preview`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        let message = `Gagal membaca file (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setPreviewData(data)

      // Auto-select likely text column
      const cols = data.columns || []
      const preferred = cols.find((c) =>
        /komentar|text|teks|kalimat|tuturan|comment|tweet|caption|isi/i.test(c),
      )
      setSelectedColumn(preferred || cols[0] || '')
    } catch (err) {
      if (err instanceof TypeError) {
        setUploadError('Tidak dapat terhubung ke backend FastAPI di http://localhost:8000.')
      } else {
        setUploadError(err.message || 'Gagal memuat pratinjau file.')
      }
    } finally {
      setPreviewLoading(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFileSelected(file)
  }

  const handleClearFile = () => {
    setSelectedFile(null)
    setPreviewData(null)
    setSelectedColumn('')
    setUploadError(null)
    setBatchProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleAnalyzeBatch = async () => {
    if (!selectedFile || !selectedColumn) return

    setBatchLoading(true)
    setUploadError(null)
    setBatchProgress(18)

    const progressTimer = setInterval(() => {
      setBatchProgress((prev) => (prev < 86 ? prev + Math.floor(Math.random() * 10 + 4) : prev))
    }, 350)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('text_column', selectedColumn)
      if (activeBackendProjectId) {
        formData.append('project_id', String(activeBackendProjectId))
      } else if (activeProjectName) {
        formData.append('project_name', activeProjectName)
      }

      const response = await fetch(`${API_BASE_URL}/api/analyze-batch`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        let message = `Gagal menganalisis batch (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setBatchProgress(100)
      onBatchComplete(data)
    } catch (err) {
      if (err instanceof TypeError) {
        setUploadError('Tidak dapat terhubung ke backend FastAPI di http://localhost:8000.')
      } else {
        setUploadError(err.message || 'Terjadi kesalahan saat menganalisis file.')
      }
      setBatchProgress(0)
    } finally {
      clearInterval(progressTimer)
      setBatchLoading(false)
    }
  }

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      {/* Tabs Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#00F0FF]/15 pb-4">
        <div className="inline-flex rounded-xl border border-[#00F0FF]/15 bg-[#030712]/80 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'live'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] shadow-[inset_0_0_0_1px_rgba(0,240,255,0.35)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-4 w-4" />
            Live Text / Paste
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'upload'
                ? 'bg-[#7C3AED]/20 text-violet-200 shadow-[inset_0_0_0_1px_rgba(124,58,237,0.45)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Upload CSV / Excel
          </button>
        </div>

        <div className="font-mono text-xs text-slate-400">
          {activeTab === 'live' ? (
            <>
              Terdeteksi: <span className="font-semibold text-[#00F0FF]">{lineCount}</span> baris
              teks
            </>
          ) : previewData ? (
            <>
              Dataset: <span className="font-semibold text-[#00FFA3]">{previewData.total_rows}</span>{' '}
              baris
            </>
          ) : (
            <span>Format: .csv / .xlsx</span>
          )}
        </div>
      </div>

      {/* TAB 1: LIVE TEXT / PASTE */}
      {activeTab === 'live' ? (
        <div className="mt-4">
          <label htmlFor="pragmalens-textarea" className="sr-only">
            Masukkan 1 atau banyak komentar Bahasa Indonesia
          </label>
          <textarea
            id="pragmalens-textarea"
            rows={4}
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Tempel 1 kalimat atau banyak komentar sekaligus (pisahkan tiap komentar dengan Enter)..."
            className="w-full resize-y rounded-xl border border-[#00F0FF]/15 bg-[#030712]/80 p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF]/50 focus:ring-1 focus:ring-[#00F0FF]/30 focus:outline-none"
          />

          {/* Quick Sample Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-slate-400">Quick Sample:</span>

            <button
              type="button"
              onClick={() => applySample(QUICK_SAMPLES.kesopananPositif)}
              className="rounded-lg border border-[#00FFA3]/30 bg-[#00FFA3]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#00FFA3] transition hover:bg-[#00FFA3]/20"
            >
              Kesopanan Positif
            </button>

            <button
              type="button"
              onClick={() => applySample(QUICK_SAMPLES.kesopananNegatif)}
              className="rounded-lg border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#00F0FF] transition hover:bg-[#00F0FF]/20"
            >
              Kesopanan Negatif
            </button>

            <button
              type="button"
              onClick={() => applySample(QUICK_SAMPLES.sarkastik)}
              className="rounded-lg border border-[#FFB800]/30 bg-[#FFB800]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#FFB800] transition hover:bg-[#FFB800]/20"
            >
              Sarkastik
            </button>

            <button
              type="button"
              onClick={() => applySample(QUICK_SAMPLES.keluhanEmosional)}
              className="rounded-lg border border-[#A855F7]/35 bg-[#A855F7]/12 px-2.5 py-1 font-mono text-[11px] font-medium text-purple-200 transition hover:bg-[#A855F7]/22"
            >
              Keluhan/Emosional
            </button>

            <button
              type="button"
              onClick={() => applySample(QUICK_SAMPLES.fiveRandom)}
              className="rounded-lg border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-violet-200 transition hover:bg-[#7C3AED]/25"
            >
              5 Sampel Acak
            </button>
          </div>

          {loading && (
            <div className="mt-4">
              <AiScanningOverlay label="Menganalisis korpus dengan model lokal IndoBERTweet..." />
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FF2A6D]/35 bg-[#FF2A6D]/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2A6D]" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#00F0FF]/10 pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
              <button
                type="button"
                role="switch"
                aria-checked={appendMode}
                onClick={onToggleAppend}
                className={`relative inline-flex h-5 w-9 items-center rounded-full border transition ${
                  appendMode
                    ? 'border-[#00F0FF]/60 bg-[#00F0FF]/25'
                    : 'border-slate-700 bg-slate-900'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full transition ${
                    appendMode
                      ? 'translate-x-4 bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]'
                      : 'translate-x-0.5 bg-slate-500'
                  }`}
                />
              </button>
              <span className="text-xs font-medium text-slate-300">
                Gabungkan dengan hasil sebelumnya
              </span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onReset}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#030712]/70 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={onAnalyzeLive}
                disabled={loading || lineCount === 0}
                className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analisis Teks
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: UPLOAD CSV / EXCEL */
        <div className="mt-4 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
          />

          {/* Drag-and-Drop Zone */}
          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragActive
                  ? 'border-[#00F0FF] bg-[#00F0FF]/10'
                  : 'border-[#00F0FF]/25 bg-[#030712]/65 hover:border-[#00F0FF]/50'
              }`}
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00F0FF]/30 bg-[#00F0FF]/10 text-[#00F0FF]">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-white">
                Drag &amp; Drop file CSV atau Excel di sini
              </p>
              <p className="mt-1 text-xs text-slate-400">
                atau klik untuk memilih file dari komputer (.csv, .xlsx)
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#00F0FF]/25 bg-[#030712]/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00FFA3]/35 bg-[#00FFA3]/12 text-[#00FFA3]">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{selectedFile.name}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                      {previewData ? ` • ${previewData.total_rows} baris terdeteksi` : ''}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearFile}
                  disabled={batchLoading}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Ganti File
                </button>
              </div>

              {previewLoading && (
                <div className="mt-4 flex items-center gap-2 font-mono text-xs text-[#00F0FF]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Membaca struktur kolom &amp; 5 baris sampel...
                </div>
              )}

              {previewData && (
                <div className="mt-4 space-y-4">
                  {/* Column Dropdown */}
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-[220px] flex-1">
                      <label
                        htmlFor="csv-column-select"
                        className="mb-1.5 block font-mono text-[11px] font-semibold text-slate-300 uppercase"
                      >
                        Pilih Kolom Teks Komentar
                      </label>
                      <select
                        id="csv-column-select"
                        value={selectedColumn}
                        onChange={(e) => setSelectedColumn(e.target.value)}
                        className="w-full rounded-xl border border-[#00F0FF]/30 bg-[#0B1120] px-3 py-2 text-xs text-slate-100 focus:border-[#00F0FF] focus:outline-none"
                      >
                        {previewData.columns.map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleAnalyzeBatch}
                      disabled={batchLoading || !selectedColumn}
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-50 sm:text-sm"
                    >
                      {batchLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Memproses Batch...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Analisis Batch Dataset
                        </>
                      )}
                    </button>
                  </div>

                  {/* Animated Progress Bar */}
                  {(batchLoading || batchProgress > 0) && (
                    <div>
                      <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                        <span className="text-[#00F0FF]">
                          {batchProgress === 100
                            ? 'Batch selesai dianalisis & disimpan!'
                            : 'Menjalankan Hybrid Engine (Dataset-First → Gemini AI)...'}
                        </span>
                        <span className="font-bold text-white">{batchProgress}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${batchProgress}%`,
                            backgroundImage: 'linear-gradient(90deg, #00F0FF, #7C3AED, #00FFA3)',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* 5 Sample Rows Preview Table */}
                  <div>
                    <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00FFA3]" />
                      Preview 5 Baris Sampel
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-[#00F0FF]/15">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#00F0FF]/15 bg-[#0B1120] font-mono text-[11px] text-slate-300">
                          <tr>
                            {previewData.columns.map((col) => (
                              <th
                                key={col}
                                className={`px-3 py-2 whitespace-nowrap ${
                                  col === selectedColumn ? 'text-[#00F0FF]' : ''
                                }`}
                              >
                                {col}
                                {col === selectedColumn ? ' ★' : ''}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 bg-[#030712]/70 text-slate-300">
                          {previewData.sample_rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {previewData.columns.map((col) => (
                                <td
                                  key={col}
                                  className={`max-w-[260px] truncate px-3 py-2 ${
                                    col === selectedColumn ? 'font-medium text-white' : ''
                                  }`}
                                >
                                  {row[col] || '—'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {uploadError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#FF2A6D]/35 bg-[#FF2A6D]/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2A6D]" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
