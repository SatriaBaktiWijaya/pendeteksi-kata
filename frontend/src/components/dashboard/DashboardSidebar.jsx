import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  BrainCircuit,
  Check,
  Download,
  FileSpreadsheet,
  FolderKanban,
  Gamepad2,
  LogOut,
  Plus,
  ScanEye,
  ShieldCheck,
  X,
} from 'lucide-react'

export default function DashboardSidebar({
  user,
  onLogout,
  activeTab,
  onSelectTab,
  unverifiedMemoryCount,
  pendingQuestCount,
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  onOpenExportModal,
  canExport,
  mobileOpen,
  onCloseMobile,
}) {
  const isAdmin = user?.role === 'admin'
  const isGuest = user?.role === 'guest'
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    onCreateProject(trimmed)
    setNewName('')
    setCreating(false)
  }

  const sidebarContent = (
    <aside className="flex h-full w-[256px] shrink-0 flex-col border-r border-[#00F0FF]/15 bg-[#0B1120]/80 backdrop-blur-xl">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#00F0FF]/15 px-4">
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#00F0FF]/30 bg-gradient-to-br from-[#00F0FF]/20 to-[#7C3AED]/25 shadow-[0_0_18px_rgba(0,240,255,0.16)]">
            <ScanEye className="h-4 w-4 text-[#00F0FF]" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-white">
              Pragma<span className="text-[#00F0FF]">Lens</span>
            </span>
            <span className="font-mono text-[9px] tracking-wider text-slate-400">
              Telkom University
            </span>
          </div>
        </Link>

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Main Research & Admin Navigation Tabs */}
      <div className="border-b border-[#00F0FF]/15 p-3">
        <div className="mb-2 px-2 font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
          Navigasi Riset
        </div>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectTab('analyzer')
              onCloseMobile?.()
            }}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
              activeTab === 'analyzer'
                ? 'border-[#00F0FF]/45 bg-[#00F0FF]/12 text-[#00F0FF]'
                : 'border-transparent text-slate-300 hover:border-[#00F0FF]/15 hover:bg-[#030712]/60 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            <span>Text &amp; CSV Analyzer</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('memory')
              onCloseMobile?.()
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
              activeTab === 'memory'
                ? 'border-[#7C3AED]/55 bg-[#7C3AED]/18 text-violet-200'
                : 'border-transparent text-slate-300 hover:border-[#7C3AED]/25 hover:bg-[#030712]/60 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <BrainCircuit className="h-4 w-4 shrink-0 text-[#00F0FF]" />
              <span>Memori AI Learned</span>
            </span>
            {unverifiedMemoryCount > 0 && (
              <span className="rounded-full bg-[#7C3AED]/35 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-200">
                {unverifiedMemoryCount}
              </span>
            )}
          </button>
        </div>

        {isAdmin && (
          <>
            <div className="mt-3 mb-2 px-2 font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
              Panel Admin Quest
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectTab('quick-count')
                  onCloseMobile?.()
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  activeTab === 'quick-count'
                    ? 'border-[#00FFA3]/45 bg-[#00FFA3]/12 text-[#00FFA3]'
                    : 'border-transparent text-slate-300 hover:border-[#00FFA3]/20 hover:bg-[#030712]/60 hover:text-white'
                }`}
              >
                <BarChart3 className="h-4 w-4 shrink-0" />
                <span>Quick Count Quest</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectTab('moderation')
                  onCloseMobile?.()
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  activeTab === 'moderation'
                    ? 'border-[#FFB800]/50 bg-[#FFB800]/12 text-[#FFB800]'
                    : 'border-transparent text-slate-300 hover:border-[#FFB800]/20 hover:bg-[#030712]/60 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Moderasi Soal User</span>
                </span>
                {pendingQuestCount > 0 && (
                  <span className="rounded-full bg-[#FFB800]/25 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFB800]">
                    {pendingQuestCount}
                  </span>
                )}
              </button>
            </div>
          </>
        )}

        <div className="mt-2">
          <Link
            to="/quest"
            className="flex w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-1.5 text-left text-[11px] font-medium text-slate-400 transition hover:border-[#00F0FF]/15 hover:bg-[#030712]/50 hover:text-[#00F0FF]"
          >
            <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
            <span>Buka Arena Quest Publik</span>
          </Link>
        </div>
      </div>

      {/* New Research Project Button (hidden in Guest Read-Only mode) */}
      {!isGuest && (
        <div className="p-3.5 pb-2">
        {!creating ? (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="btn-gradient-cyber flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-950"
          >
            <Plus className="h-4 w-4" />
            New Research Project
          </button>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#00F0FF]/30 bg-[#030712]/80 p-2.5"
          >
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama project riset..."
              className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#00F0FF] focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCreating(false)
                  setNewName('')
                }}
                className="rounded-md px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-md bg-[#00F0FF]/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#00F0FF] hover:bg-[#00F0FF]/30"
              >
                <Check className="h-3 w-3" />
                Simpan
              </button>
            </div>
          </form>
        )}
        </div>
      )}

      {/* Project List */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="mb-2 flex items-center justify-between px-2 pt-1">
          <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
            Project Riset
          </span>
          <span className="font-mono text-[10px] text-slate-500">{projects.length}</span>
        </div>

        <nav className="space-y-1">
          {projects.map((project) => {
            const isActive = project.id === activeProjectId
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  onSelectProject(project.id)
                  onSelectTab('analyzer')
                  onCloseMobile?.()
                }}
                className={`group flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? 'border-[#00F0FF]/35 bg-[#00F0FF]/10 text-white'
                    : 'border-transparent text-slate-300 hover:border-[#00F0FF]/15 hover:bg-[#030712]/50 hover:text-white'
                }`}
              >
                <FolderKanban
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#00F0FF]' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{project.name}</div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>{project.backendId ? `ID #${project.backendId}` : 'Lokal'}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 ${
                        isActive ? 'bg-[#00F0FF]/20 text-[#00F0FF]' : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      {project.results.length} teks
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Export Data & PDF + User Session */}
      <div className="space-y-2.5 border-t border-[#00F0FF]/15 p-3.5">
        {!isGuest && (
          <button
            type="button"
            onClick={onOpenExportModal}
            disabled={!canExport}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#00F0FF]/30 bg-[#030712]/75 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-[#00F0FF]/60 hover:text-[#00F0FF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4 text-[#00F0FF]" />
            Export Data &amp; PDF
          </button>
        )}

        {user && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#030712]/80 px-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-[11px] font-semibold text-white">
                {user.full_name}
              </div>
              <div className="font-mono text-[10px] text-[#00F0FF] uppercase">
                Role: {user.role}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#FF2A6D]/15 hover:text-[#FF2A6D]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )

  return (
    <>
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">{sidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  )
}
