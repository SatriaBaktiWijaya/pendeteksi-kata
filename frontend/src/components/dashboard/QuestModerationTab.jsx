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
import { AppleEmojiText } from '../AppleEmoji.jsx'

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
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7DD3FC] text-[#141B38]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC]">
                Admin Moderation Queue
              </span>
              <h2 className="allo-tnum mt-0.5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Moderasi Soal ({pendingQuestions.length} Pending)
              </h2>
              <p className="mt-1 text-xs text-[#4B587C] sm:text-base dark:text-[#B8C5E6]">
                Tinjau pertanyaan baru kiriman partisipan sebelum masuk ke bank soal aktif
                Paralinguistic Quest.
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

        {toast && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              toast.type === 'approved'
                ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                : 'border-[#E11D48]/35 bg-[#E11D48]/10 text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]'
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
        <div className="glass-panel rounded-2xl p-12 text-center text-xs text-[#4B587C] dark:text-[#B8C5E6]">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
          Memuat antrean soal pending...
        </div>
      ) : pendingQuestions.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <Inbox className="mx-auto h-8 w-8 text-[#0B7A6C] dark:text-[#1CE3C8]" />
          <h3 className="mt-3 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
            Semua Usulan Sudah Dimoderasi
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#4B587C] dark:text-[#B8C5E6]">
            Saat ini tidak ada pertanyaan berstatus pending. Usulan baru dari pemain di halaman{' '}
            <code className="font-semibold text-[#3B5BFF] dark:text-[#1CE3C8]">/quest</code> akan
            otomatis muncul di sini.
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
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase ${
                        isEmoji
                          ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                          : 'border-[#6F6EFF]/35 bg-[#6F6EFF]/12 text-[#3B5BFF] dark:border-[#F3A8F2]/40 dark:bg-[#F3A8F2]/15 dark:text-[#F3A8F2]'
                      }`}
                    >
                      {isEmoji ? <Smile className="h-3.5 w-3.5" /> : <Type className="h-3.5 w-3.5" />}
                      {q.category}
                    </span>

                    <span className="allo-tnum inline-flex items-center gap-1 rounded-full border border-[#7DD3FC]/60 bg-[#7DD3FC]/20 px-2.5 py-1 text-xs font-bold text-[#0369A1] dark:border-[#7DD3FC]/35 dark:bg-[#7DD3FC]/12 dark:text-[#7DD3FC]">
                      <Clock className="h-3 w-3" />
                      PENDING #{q.id}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                    <User className="h-3.5 w-3.5" />
                    {q.submitted_by || 'Partisipan Anonim'}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-4 text-base font-semibold text-[#1A2347] dark:border-white/10 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                  &ldquo;
                  <AppleEmojiText text={q.question_text} />
                  &rdquo;
                </div>

                {/* Action / Confirmation Row */}
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  {isConfirmTarget ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] px-3.5 py-2 dark:border-white/15 dark:bg-[#141B38]">
                      <span className="text-xs font-medium text-[#1A2347] dark:text-[#F7FCFF]">
                        Konfirmasi{' '}
                        <strong
                          className={
                            confirming.action === 'approved'
                              ? 'text-[#0B7A6C] dark:text-[#1CE3C8]'
                              : 'text-[#BE123C] dark:text-[#FB7185]'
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
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                          confirming.action === 'approved'
                            ? 'bg-[#1CE3C8] text-[#141B38]'
                            : 'bg-[#E11D48] text-white'
                        }`}
                      >
                        {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Ya, Lanjutkan'}
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setConfirming(null)}
                        className="rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4B587C] hover:text-[#1A2347] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirming({ id: q.id, action: 'rejected' })}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-4 py-2 text-xs font-bold text-[#BE123C] transition hover:bg-[#E11D48]/18 dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF] dark:hover:bg-[#FB7185]/22"
                      >
                        <XCircle className="h-4 w-4" />
                        Tolak
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirming({ id: q.id, action: 'approved' })}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#1CE3C8]/55 bg-[#1CE3C8]/18 px-4 py-2 text-xs font-bold text-[#0B7A6C] transition hover:bg-[#1CE3C8]/28 dark:border-[#1CE3C8]/45 dark:bg-[#1CE3C8]/14 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/24"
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
