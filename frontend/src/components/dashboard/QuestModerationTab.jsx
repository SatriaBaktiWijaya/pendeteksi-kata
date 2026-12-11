import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smile,
  Type,
  User,
  XCircle,
} from 'lucide-react'
import { API_BASE_URL } from '../../data/samples.js'

export default function QuestModerationTab({
  pendingQuestions,
  loading,
  onRefresh,
  onModerated,
}) {
  const [confirming, setConfirming] = useState(null) // { id, action: 'approved' | 'rejected' }
  const [submittingId, setSubmittingId] = useState(null)
  const [toast, setToast] = useState(null)

  const handleModerate = async (questionId, status) => {
    setSubmittingId(questionId)
    setToast(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/quest/${questionId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error(`Gagal memperbarui status soal (HTTP ${response.status}).`)
      }

      onModerated(questionId)
      setConfirming(null)
      setToast({
        type: status === 'approved' ? 'approved' : 'rejected',
        message:
          status === 'approved'
            ? `Soal #${questionId} disetujui dan resmi masuk Bank Soal Paralinguistic Quest.`
            : `Soal #${questionId} telah ditolak.`,
      })
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Gagal memproses moderasi.',
      })
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <section className="space-y-5">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#FFB800]/35 bg-[#FFB800]/12 text-[#FFB800]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-widest text-[#FFB800] uppercase">
                ADMIN MODERATION QUEUE
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
                Moderasi Soal Usulan User ({pendingQuestions.length} Pending)
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Tinjau pertanyaan baru kiriman partisipan sebelum masuk ke bank soal aktif
                Paralinguistic Quest.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#00F0FF]/30 bg-[#030712]/70 px-4 py-2 font-mono text-xs font-semibold text-[#00F0FF] transition hover:border-[#00F0FF]/60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>

        {toast && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs ${
              toast.type === 'approved'
                ? 'border-[#00FFA3]/40 bg-[#00FFA3]/12 text-[#00FFA3]'
                : 'border-[#FF2A6D]/40 bg-[#FF2A6D]/12 text-rose-200'
            }`}
          >
            {toast.type === 'approved' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </div>

      {/* Pending List */}
      {loading ? (
        <div className="glass-panel rounded-2xl p-12 text-center font-mono text-xs text-slate-400">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#00F0FF]" />
          Memuat antrean soal pending...
        </div>
      ) : pendingQuestions.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <Inbox className="mx-auto h-8 w-8 text-[#00FFA3]" />
          <h3 className="mt-3 text-base font-bold text-white">Semua Usulan Sudah Dimoderasi</h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Saat ini tidak ada pertanyaan berstatus pending. Usulan baru dari pemain di halaman{' '}
            <code className="text-[#00F0FF]">/quest</code> akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingQuestions.map((q) => {
            const isEmoji = q.category === 'emoji'
            const isConfirmTarget = confirming?.id === q.id
            const isSubmitting = submittingId === q.id

            return (
              <article key={q.id} className="glass-panel rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase ${
                        isEmoji
                          ? 'border-[#00F0FF]/40 bg-[#00F0FF]/12 text-[#00F0FF]'
                          : 'border-[#7C3AED]/45 bg-[#7C3AED]/15 text-violet-200'
                      }`}
                    >
                      {isEmoji ? <Smile className="h-3.5 w-3.5" /> : <Type className="h-3.5 w-3.5" />}
                      {q.category}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full border border-[#FFB800]/35 bg-[#FFB800]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#FFB800]">
                      <Clock className="h-3 w-3" />
                      PENDING #{q.id}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                    <User className="h-3.5 w-3.5" />
                    {q.submitted_by || 'Partisipan Anonim'}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-slate-800 bg-[#030712]/75 p-4 text-sm font-medium text-white sm:text-base">
                  &ldquo;{q.question_text}&rdquo;
                </div>

                {/* Action / Confirmation Row */}
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  {isConfirmTarget ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#00F0FF]/25 bg-[#030712]/85 px-3.5 py-2">
                      <span className="text-xs font-medium text-slate-200">
                        Konfirmasi{' '}
                        <strong
                          className={
                            confirming.action === 'approved'
                              ? 'text-[#00FFA3]'
                              : 'text-[#FF2A6D]'
                          }
                        >
                          {confirming.action === 'approved' ? 'Setujui ke Bank Soal' : 'Tolak Soal'}
                        </strong>
                        ?
                      </span>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleModerate(q.id, confirming.action)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-mono text-xs font-bold text-slate-950 ${
                          confirming.action === 'approved' ? 'bg-[#00FFA3]' : 'bg-[#FF2A6D] text-white'
                        }`}
                      >
                        {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Ya, Lanjutkan'}
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setConfirming(null)}
                        className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirming({ id: q.id, action: 'rejected' })}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF2A6D]/45 bg-[#FF2A6D]/12 px-4 py-2 text-xs font-semibold text-[#FF2A6D] transition hover:bg-[#FF2A6D]/22"
                      >
                        <XCircle className="h-4 w-4" />
                        Tolak
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirming({ id: q.id, action: 'approved' })}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#00FFA3]/50 bg-[#00FFA3]/15 px-4 py-2 text-xs font-semibold text-[#00FFA3] transition hover:bg-[#00FFA3]/25"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Setujui (Masuk Bank Soal)
                      </button>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
