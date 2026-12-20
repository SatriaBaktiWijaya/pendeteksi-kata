import { useEffect, useState } from 'react'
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
  ShieldCheck,
  X,
} from 'lucide-react'
import AsikLogo from '../AsikLogo.tsx'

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

  useEffect(() => {
    if (!mobileOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onCloseMobile?.()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [mobileOpen, onCloseMobile])

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    onCreateProject(trimmed)
    setNewName('')
    setCreating(false)
  }

  const sidebarContent = (
    <aside className="flex h-full w-[256px] shrink-0 flex-col border-r border-[#D6E5F2] bg-white dark:border-white/10 dark:bg-[#141B38]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#D6E5F2] px-4 dark:border-white/10">
        <Link to="/" className="group flex items-center transition-transform duration-200 hover:scale-[1.02]">
          <AsikLogo
            size="sm"
            showText
            showSubtitle
            subtitle="Ruang Santun • Tel-U"
          />
        </Link>

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup sidebar"
            className="rounded-lg p-1.5 text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] lg:hidden dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#F7FCFF]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Main Research & Admin Navigation Tabs */}
      <div className="border-b border-[#D6E5F2] p-3 dark:border-white/10">
        <div className="mb-2 px-2 text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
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
                ? 'border-[#3B5BFF]/35 bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                : 'border-transparent text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#F7FCFF]'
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
                ? 'border-[#6F6EFF]/40 bg-[#6F6EFF]/12 text-[#3B5BFF] dark:border-[#F3A8F2]/40 dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2]'
                : 'border-transparent text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#F7FCFF]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <BrainCircuit className="h-4 w-4 shrink-0" />
              <span>Memori AI Learned</span>
            </span>
            {unverifiedMemoryCount > 0 && (
              <span className="allo-tnum rounded-full bg-[#6F6EFF]/15 px-2 py-0.5 text-xs font-bold text-[#3B5BFF] dark:bg-[#F3A8F2]/20 dark:text-[#F3A8F2]">
                {unverifiedMemoryCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('quick-count')
              onCloseMobile?.()
            }}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
              activeTab === 'quick-count'
                ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/16 text-[#0B7A6C] dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                : 'border-transparent text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#F7FCFF]'
            }`}
          >
            <BarChart3 className="h-4 w-4 shrink-0" />
            <span>Rekap &amp; Telemetri Quest</span>
          </button>
        </div>

        {isAdmin && (
          <>
            <div className="mt-3 mb-2 px-2 text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
              Panel Admin Quest
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectTab('moderation')
                  onCloseMobile?.()
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  activeTab === 'moderation'
                    ? 'border-[#7DD3FC]/60 bg-[#7DD3FC]/20 text-[#0369A1] dark:border-[#7DD3FC]/40 dark:bg-[#7DD3FC]/14 dark:text-[#7DD3FC]'
                    : 'border-transparent text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#F7FCFF]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Moderasi Soal User</span>
                </span>
                {pendingQuestCount > 0 && (
                  <span className="allo-tnum rounded-full bg-[#7DD3FC]/25 px-2 py-0.5 text-xs font-bold text-[#0369A1] dark:bg-[#7DD3FC]/20 dark:text-[#7DD3FC]">
                    {pendingQuestCount}
                  </span>
                )}
              </button>
            </div>
          </>
        )}

        <div className="mt-2 space-y-1">
          {!isGuest && (
            <Link
              to="/guru/game"
              onClick={() => onCloseMobile?.()}
              className="flex w-full items-center gap-2.5 rounded-xl border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-3 py-2 text-left text-xs font-bold text-[#3B5BFF] transition hover:bg-[#3B5BFF]/15 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]"
            >
              <Gamepad2 className="h-4 w-4 shrink-0" />
              <span>Buat Game Kelas (Guru)</span>
            </Link>
          )}
          <Link
            to="/quest"
            className="flex w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-1.5 text-left text-xs font-semibold text-[#4B587C] transition hover:bg-[#EEF6FB] hover:text-[#3B5BFF] dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#1CE3C8]"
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
              className="btn-gradient-cyber flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              New Research Project
            </button>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-[#3B5BFF]/35 bg-[#EEF6FB] p-2.5 dark:border-[#1CE3C8]/35 dark:bg-[#1C254A]"
            >
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama project riset..."
                className="w-full rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs text-[#1A2347] placeholder:text-[#4B587C]/70 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
              />
              <div className="mt-2 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCreating(false)
                    setNewName('')
                  }}
                  className="rounded-md px-2 py-1 text-xs font-medium text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-md bg-[#3B5BFF] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#2F4CE6] dark:bg-[#1CE3C8] dark:text-[#141B38]"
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
          <span className="text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
            Project Riset
          </span>
          <span className="allo-tnum text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            {projects.length}
          </span>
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
                    ? 'border-[#3B5BFF]/30 bg-[#3B5BFF]/8 text-[#1A2347] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/10 dark:text-[#F7FCFF]'
                    : 'border-transparent text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#1C254A] dark:hover:text-[#F7FCFF]'
                }`}
              >
                <FolderKanban
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-[#3B5BFF] dark:text-[#1CE3C8]'
                      : 'text-[#4B587C] group-hover:text-[#1A2347] dark:text-[#B8C5E6] dark:group-hover:text-[#F7FCFF]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{project.name}</div>
                  <div className="allo-tnum mt-0.5 flex items-center justify-between text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                    <span>{project.backendId ? `ID #${project.backendId}` : 'Lokal'}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-semibold ${
                        isActive
                          ? 'bg-[#3B5BFF]/14 text-[#3B5BFF] dark:bg-[#1CE3C8]/18 dark:text-[#1CE3C8]'
                          : 'bg-[#EEF6FB] text-[#4B587C] dark:bg-[#1C254A] dark:text-[#B8C5E6]'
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
      <div className="space-y-2.5 border-t border-[#D6E5F2] p-3.5 dark:border-white/10">
        {!isGuest && (
          <button
            type="button"
            onClick={onOpenExportModal}
            disabled={!canExport}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-2 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
          >
            <Download className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
            Export Data &amp; PDF
          </button>
        )}

        {user && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 px-3 py-2 dark:border-white/12 dark:bg-[#1C254A]">
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                {user.full_name}
              </div>
              <div className="text-xs font-semibold text-[#3B5BFF] uppercase dark:text-[#1CE3C8]">
                Role: {user.role}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar"
              aria-label="Keluar dari akun"
              className="rounded-lg p-1.5 text-[#4B587C] transition hover:bg-[#E11D48]/12 hover:text-[#BE123C] dark:text-[#B8C5E6] dark:hover:bg-[#FB7185]/15 dark:hover:text-[#FB7185]"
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
            className="fixed inset-0 bg-[#141B38]/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  )
}
