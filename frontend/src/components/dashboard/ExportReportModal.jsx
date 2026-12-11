import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  X,
} from 'lucide-react'

export default function ExportReportModal({
  projectName,
  totalResults,
  hasChiSquare,
  onDownload,
  onPrintPdf,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="glass-panel relative z-10 w-full max-w-xl rounded-3xl p-6 shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#00F0FF]/15 pb-4">
          <div>
            <span className="font-mono text-[10px] font-semibold tracking-widest text-[#00F0FF] uppercase">
              EXPORT DATASET &amp; LAPORAN RISET
            </span>
            <h2 className="mt-1 text-xl font-bold text-white">{projectName}</h2>
            <p className="mt-0.5 font-mono text-xs text-slate-400">
              {totalResults} data terklasifikasi • Taksonomi Kode 1–11 Telkom University
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal export"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section 1: SPSS / R Dataset Downloads */}
        <div className="mt-5 rounded-2xl border border-[#00F0FF]/20 bg-[#030712]/70 p-4">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#00F0FF] uppercase">
            <FileSpreadsheet className="h-4 w-4" />
            1. Dataset Numerik (Siap Olah SPSS / R)
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Mencakup kolom teks asli, kode numerik resmi <code className="text-[#00FFA3]">category_code (1–11)</code>,{' '}
            <code className="text-[#00FFA3]">main_category_code (1–2)</code>, sumber deteksi,
            status verifikasi peneliti, dan catatan validasi.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={totalResults === 0}
              onClick={() => onDownload('xlsx')}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#00F0FF]/40 bg-[#00F0FF]/12 px-4 py-3 font-mono text-xs font-semibold text-[#00F0FF] transition hover:bg-[#00F0FF]/22 disabled:opacity-40"
            >
              <Download className="h-4 w-4" />
              Download .XLSX (Excel)
            </button>

            <button
              type="button"
              disabled={totalResults === 0}
              onClick={() => onDownload('csv')}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#00FFA3]/40 bg-[#00FFA3]/12 px-4 py-3 font-mono text-xs font-semibold text-[#00FFA3] transition hover:bg-[#00FFA3]/22 disabled:opacity-40"
            >
              <FileText className="h-4 w-4" />
              Download .CSV (SPSS)
            </button>
          </div>
        </div>

        {/* Section 2: Printable Academic PDF Report */}
        <div className="mt-4 rounded-2xl border border-[#7C3AED]/30 bg-[#030712]/70 p-4">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-violet-300 uppercase">
            <Printer className="h-4 w-4" />
            2. Cetak Laporan PDF Akademik
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Menghasilkan lembar laporan cetak bersih (tema terang siap cetak/simpan PDF) berisi:
          </p>

          <ul className="mt-2.5 grid grid-cols-2 gap-1.5 font-mono text-[11px] text-slate-300">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00FFA3]" />
              Ringkasan 4 KPI Riset
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00FFA3]" />
              Distribusi 11 Kategori
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00FFA3]" />
              Tabel Chi-Square {hasChiSquare ? '(Aktif)' : '(N≥2 kat.)'}
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00FFA3]" />
              Frekuensi Keyword (N, f)
            </li>
          </ul>

          <button
            type="button"
            disabled={totalResults === 0}
            onClick={onPrintPdf}
            className="btn-gradient-cyber mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-40"
          >
            <Printer className="h-4 w-4" />
            Cetak Laporan PDF
          </button>
        </div>
      </div>
    </div>
  )
}
