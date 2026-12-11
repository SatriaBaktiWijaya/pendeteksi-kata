import { Database, Menu, RefreshCw, ShieldCheck } from 'lucide-react'
import { ThemeToggleButton } from '../motion/MotionPrimitives.jsx'

const TAB_META = {
  analyzer: {
    eyebrow: 'Workspace Peneliti • Telkom University',
    fallbackTitle: 'Text & CSV Analyzer',
  },
  memory: {
    eyebrow: 'Self-Learning Knowledge Base',
    fallbackTitle: 'Memori Kosakata Baru (AI Learned)',
  },
  'quick-count': {
    eyebrow: 'Panel Admin • Paralinguistic Quest',
    fallbackTitle: 'Quick Count Real-Time',
  },
  moderation: {
    eyebrow: 'Panel Admin • Antrean Kurasi Soal',
    fallbackTitle: 'Moderasi Soal Usulan User',
  },
}

export default function DashboardHeader({
  projectName,
  activeTab,
  apiStatus,
  kbEntriesCount,
  onRetryHealth,
  aiAgreement,
  editedCount,
  totalCount,
  onOpenMobileSidebar,
}) {
  const isConnected = apiStatus === 'connected'
  const isChecking = apiStatus === 'checking'
  const meta = TAB_META[activeTab] || TAB_META.analyzer

  return (
    <header className="sticky top-0 z-30 border-b border-[#00F0FF]/15 bg-[#0B1120]/75 backdrop-blur-xl">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Buka menu navigasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#00F0FF]/20 bg-[#030712]/70 text-slate-200 hover:border-[#00F0FF]/40 hover:text-[#00F0FF] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div>
            <div className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              {meta.eyebrow}
            </div>
            <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
              {activeTab === 'analyzer' ? projectName : meta.fallbackTitle}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggleButton />

          {typeof kbEntriesCount === 'number' && (
            <div className="hidden items-center gap-1.5 rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/12 px-3 py-1.5 font-mono text-xs text-violet-200 sm:inline-flex">
              <Database className="h-3.5 w-3.5 text-[#00F0FF]" />
              <span>KB: {kbEntriesCount} pola</span>
            </div>
          )}

          <button
            type="button"
            onClick={onRetryHealth}
            title="Klik untuk memeriksa ulang koneksi backend FastAPI"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs font-medium transition ${
              isConnected
                ? 'border-[#00FFA3]/35 bg-[#00FFA3]/10 text-[#00FFA3]'
                : isChecking
                  ? 'border-[#FFB800]/35 bg-[#FFB800]/10 text-[#FFB800]'
                  : 'border-[#FF2A6D]/35 bg-[#FF2A6D]/10 text-[#FF2A6D]'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? 'bg-[#00FFA3] shadow-[0_0_8px_#00FFA3]'
                  : isChecking
                    ? 'animate-pulse bg-[#FFB800]'
                    : 'bg-[#FF2A6D]'
              }`}
            />
            {isConnected ? 'API Connected' : isChecking ? 'Checking API...' : 'API Offline'}
            {!isConnected && !isChecking && <RefreshCw className="h-3 w-3" />}
          </button>

          <div
            title={
              totalCount > 0
                ? `${totalCount - editedCount} dari ${totalCount} label disetujui peneliti`
                : 'Kesepakatan antara label sistem dan validasi peneliti'
            }
            className="inline-flex items-center gap-2 rounded-full border border-[#00F0FF]/25 bg-[#030712]/80 px-3.5 py-1.5 font-mono text-xs text-slate-200"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#00F0FF]" />
            <span className="text-slate-400">AI Agreement</span>
            <span className="font-bold text-[#00F0FF]">
              {totalCount > 0 ? `${aiAgreement}%` : '--'}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
