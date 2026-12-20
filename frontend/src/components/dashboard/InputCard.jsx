import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  FileText,
  Loader2,
  RotateCcw,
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
    const validExt = /\.(csv|xlsx|xls)$/i.test(file.name)
    if (!validExt) {
      setUploadError('Format file tidak didukung. Gunakan file .csv, .xlsx, atau .xls.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Ukuran file melebihi batas 5 MB. Perkecil dataset terlebih dahulu.')
      return
    }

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
        setUploadError('Tidak dapat terhubung ke server analisis. Pastikan backend aktif lalu coba lagi.')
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
    setBatchProgress(1)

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
        setUploadError('Tidak dapat terhubung ke server analisis. Pastikan backend aktif lalu coba lagi.')
      } else {
        setUploadError(err.message || 'Terjadi kesalahan saat menganalisis file.')
      }
      setBatchProgress(0)
    } finally {
      setBatchLoading(false)
    }
  }

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      {/* Tabs Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E5F2] pb-4 dark:border-white/10">
        <div
          role="tablist"
          aria-label="Mode input analisis"
          className="inline-flex rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-1 dark:border-white/12 dark:bg-[#141B38]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'live'}
            onClick={() => setActiveTab('live')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-base ${
              activeTab === 'live'
                ? 'bg-white text-[#3B5BFF] shadow-sm dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
            }`}
          >
            <FileText className="h-4 w-4" />
            Live Text / Paste
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upload'}
            onClick={() => setActiveTab('upload')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-base ${
              activeTab === 'upload'
                ? 'bg-white text-[#3B5BFF] shadow-sm dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Upload CSV / Excel
          </button>
        </div>

        <div className="allo-tnum text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
          {activeTab === 'live' ? (
            <>
              Terdeteksi:{' '}
              <span className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">{lineCount}</span>{' '}
              baris teks
            </>
          ) : previewData ? (
            <>
              Dataset:{' '}
              <span className="font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                {previewData.total_rows}
              </span>{' '}
              baris
            </>
          ) : (
            <span>Format: .csv / .xlsx (maks. 5 MB)</span>
          )}
        </div>
      </div>

      {/* TAB 1: LIVE TEXT / PASTE */}
      {activeTab === 'live' ? (
        <div className="mt-4">
          <label htmlFor="asik-textarea" className="sr-only">
            Masukkan 1 atau banyak komentar Bahasa Indonesia
          </label>
          <textarea
            id="asik-textarea"
            rows={4}
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && lineCount > 0 && !loading) {
                e.preventDefault()
                onAnalyzeLive()
              }
            }}
            placeholder="Tempel 1 kalimat atau banyak komentar sekaligus (pisahkan tiap komentar dengan Enter • Ctrl+Enter untuk analisis)..."
            className="w-full resize-y rounded-xl border border-[#D6E5F2] bg-white p-4 text-base leading-relaxed text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:ring-2 focus:ring-[#3B5BFF]/20 focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8] dark:focus:ring-[#1CE3C8]/20"
          />

          {/* Quick Sample Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              Contoh Cepat:
            </span>

            {[
              { label: 'Kesopanan Positif', sample: QUICK_SAMPLES.kesopananPositif },
              { label: 'Kesopanan Negatif', sample: QUICK_SAMPLES.kesopananNegatif },
              { label: 'Sarkastik', sample: QUICK_SAMPLES.sarkastik },
              { label: 'Keluhan/Emosional', sample: QUICK_SAMPLES.keluhanEmosional },
              { label: '5 Sampel Acak', sample: QUICK_SAMPLES.fiveRandom },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => applySample(item.sample)}
                className="rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1.5 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                {item.label}
              </button>
            ))}
          </div>

          {loading && (
            <div className="mt-4">
              <AiScanningOverlay label="Menganalisis korpus dengan model lokal BahasaAsik..." />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-4 py-3 text-xs font-medium text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48] dark:text-[#FB7185]" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#D6E5F2] pt-4 dark:border-white/10">
            <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
              <button
                type="button"
                role="switch"
                aria-checked={appendMode}
                onClick={onToggleAppend}
                className={`relative inline-flex h-6 w-11 items-center rounded-full border transition ${
                  appendMode
                    ? 'border-[#3B5BFF] bg-[#3B5BFF]/20 dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/20'
                    : 'border-[#D6E5F2] bg-[#EEF6FB] dark:border-white/15 dark:bg-[#141B38]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition ${
                    appendMode
                      ? 'translate-x-5 bg-[#3B5BFF] dark:bg-[#1CE3C8]'
                      : 'translate-x-1 bg-[#4B587C] dark:bg-[#B8C5E6]'
                  }`}
                />
              </button>
              <span className="text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                Gabungkan dengan hasil sebelumnya
              </span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onReset}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6E5F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#4B587C] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] active:scale-[0.98] disabled:opacity-50 dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Bersihkan
              </button>

              <button
                type="button"
                onClick={onAnalyzeLive}
                disabled={loading || lineCount === 0}
                className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Cpu className="h-4 w-4" />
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

          {/* Keyboard-accessible Drag-and-Drop Zone */}
          {!selectedFile ? (
            <button
              type="button"
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`w-full cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragActive
                  ? 'border-[#3B5BFF] bg-[#3B5BFF]/8 dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/10'
                  : 'border-[#D6E5F2] bg-[#EEF6FB]/65 hover:border-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:hover:border-[#1CE3C8]'
              }`}
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#3B5BFF] text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Seret &amp; lepas file CSV atau Excel di sini
              </p>
              <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                atau klik / tekan Enter untuk memilih file (.csv, .xlsx, maks. 5 MB)
              </p>
            </button>
          ) : (
            <div className="rounded-2xl border border-[#D6E5F2] bg-[#EEF6FB]/70 p-4 dark:border-white/12 dark:bg-[#141B38]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1CE3C8] text-[#141B38]">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                      {selectedFile.name}
                    </div>
                    <div className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                      {previewData ? ` • ${previewData.total_rows} baris terdeteksi` : ''}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearFile}
                  disabled={batchLoading}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4B587C] hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
                >
                  <X className="h-3.5 w-3.5" />
                  Ganti File
                </button>
              </div>

              {previewLoading && (
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#3B5BFF] dark:text-[#1CE3C8]">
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
                        className="mb-1.5 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                      >
                        Pilih Kolom Teks Komentar
                      </label>
                      <select
                        id="csv-column-select"
                        value={selectedColumn}
                        onChange={(e) => setSelectedColumn(e.target.value)}
                        className="w-full rounded-xl border border-[#D6E5F2] bg-white px-3 py-2 text-xs font-medium text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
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
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50 sm:text-base"
                    >
                      {batchLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Memproses Batch...
                        </>
                      ) : (
                        <>
                          <Cpu className="h-4 w-4" />
                          Analisis Batch Dataset
                        </>
                      )}
                    </button>
                  </div>

                  {/* Honest Indeterminate / Done Batch Status */}
                  {batchLoading && (
                    <div
                      role="status"
                      className="flex items-center gap-2.5 rounded-xl border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-4 py-3 text-xs font-semibold text-[#3B5BFF] dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]"
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Mengunggah &amp; menganalisis seluruh baris dengan BahasaAsik...</span>
                    </div>
                  )}
                  {!batchLoading && batchProgress === 100 && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-4 py-2.5 text-xs font-semibold text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Batch selesai dianalisis dan disimpan.</span>
                    </div>
                  )}

                  {/* 5 Sample Rows Preview Table */}
                  <div>
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A6C] dark:text-[#1CE3C8]" />
                      Pratinjau 5 Baris Sampel
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-[#D6E5F2] dark:border-white/12">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                          <tr>
                            {previewData.columns.map((col) => (
                              <th
                                key={col}
                                className={`px-3 py-2 whitespace-nowrap ${
                                  col === selectedColumn ? 'text-[#3B5BFF] dark:text-[#1CE3C8]' : ''
                                }`}
                              >
                                {col}
                                {col === selectedColumn ? ' ★' : ''}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D6E5F2] bg-white text-[#4B587C] dark:divide-white/10 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                          {previewData.sample_rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {previewData.columns.map((col) => (
                                <td
                                  key={col}
                                  className={`max-w-[260px] truncate px-3 py-2 ${
                                    col === selectedColumn ? 'font-semibold text-[#1A2347] dark:text-[#F7FCFF]' : ''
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
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-4 py-3 text-xs font-medium text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48] dark:text-[#FB7185]" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
