import { motion } from 'framer-motion'
import { Award, Crown, Medal, Sparkles, Trophy } from 'lucide-react'
import GeoSquadFullBody from './GeoSquadFullBody.jsx'

const PODIUM_STYLES = [
  {
    rank: 1,
    orderClass: 'order-2 sm:order-2',
    heightClass: 'min-h-[210px]',
    badgeBg: 'bg-amber-400 text-[#1A2347]',
    cardBorder: 'border-amber-400/70 bg-gradient-to-b from-amber-50/90 to-white dark:from-amber-500/15 dark:to-[#182042]',
    icon: Crown,
    label: 'Juara 1',
  },
  {
    rank: 2,
    orderClass: 'order-1 sm:order-1',
    heightClass: 'min-h-[184px]',
    badgeBg: 'bg-slate-300 text-[#1A2347]',
    cardBorder: 'border-slate-300/70 bg-gradient-to-b from-slate-50/90 to-white dark:from-slate-400/15 dark:to-[#182042]',
    icon: Medal,
    label: 'Juara 2',
  },
  {
    rank: 3,
    orderClass: 'order-3 sm:order-3',
    heightClass: 'min-h-[172px]',
    badgeBg: 'bg-orange-300 text-[#1A2347]',
    cardBorder: 'border-orange-300/70 bg-gradient-to-b from-orange-50/90 to-white dark:from-orange-500/15 dark:to-[#182042]',
    icon: Award,
    label: 'Juara 3',
  },
]

export default function ClassroomLeaderboard({
  participants = [],
  questionCount = 5,
  highlightParticipantId = null,
}) {
  // Aturan wajib: jika peserta <= 1 orang, JANGAN tampilkan papan peringkat
  if (!participants || participants.length <= 1) {
    return null
  }

  const topThree = participants.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-500 dark:bg-amber-400/15 dark:text-amber-300">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[#1A2347] dark:text-[#F7FCFF]">
              Papan Peringkat Kelas
            </h3>
            <p className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              Total {participants.length} peserta didik menyelesaikan tantangan
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF]/10 px-3 py-1 text-xs font-bold text-[#3B5BFF] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]">
          <Sparkles className="h-3.5 w-3.5" />
          Podium Juara
        </span>
      </div>

      {/* Podium Top 3 */}
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
        {PODIUM_STYLES.map((slot) => {
          const player = topThree[slot.rank - 1]
          if (!player) return <div key={slot.rank} className={`hidden sm:block ${slot.orderClass}`} />
          const Icon = slot.icon
          const isMe = highlightParticipantId && player.id === highlightParticipantId

          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: slot.rank * 0.08 }}
              className={`${slot.orderClass} ${slot.heightClass} ${slot.cardBorder} relative flex flex-col items-center justify-end rounded-3xl border-2 p-4 text-center shadow-sm ${
                isMe ? 'ring-2 ring-[#3B5BFF] ring-offset-2 dark:ring-[#1CE3C8] dark:ring-offset-[#0F1631]' : ''
              }`}
            >
              <span
                className={`mb-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${slot.badgeBg}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {slot.label}
              </span>

              <div className="my-1">
                <GeoSquadFullBody
                  character={player.character_id || 'sapa'}
                  mood="happy"
                  cosmetics={player.cosmetics || {}}
                  size={slot.rank === 1 ? 108 : 92}
                  animateFloat
                  showAura
                />
              </div>

              <div className="mt-1 flex items-center gap-1.5">
                <span className="max-w-[140px] truncate text-sm font-extrabold text-[#1A2347] dark:text-[#F7FCFF]">
                  {player.display_name}
                </span>
                {isMe && (
                  <span className="rounded-full bg-[#3B5BFF] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
                    Kamu
                  </span>
                )}
              </div>

              <div className="mt-1 text-xl font-black text-[#3B5BFF] dark:text-[#1CE3C8]">
                {player.score} <span className="text-xs font-bold opacity-75">poin</span>
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                {player.aligned_count}/{questionCount} selaras
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Daftar Peringkat Lengkap */}
      <div className="overflow-hidden rounded-2xl border border-[#D6E5F2] bg-white dark:border-white/10 dark:bg-[#141B38]">
        <div className="divide-y divide-[#E6EFF8] dark:divide-white/10">
          {participants.map((player, index) => {
            const rankNum = player.rank || index + 1
            const isMe = highlightParticipantId && player.id === highlightParticipantId
            return (
              <div
                key={player.id}
                className={`flex items-center justify-between gap-3 px-4 py-3 transition ${
                  isMe
                    ? 'bg-[#3B5BFF]/8 dark:bg-[#1CE3C8]/10'
                    : 'hover:bg-[#F7FCFF] dark:hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                      rankNum === 1
                        ? 'bg-amber-400 text-[#1A2347]'
                        : rankNum === 2
                          ? 'bg-slate-300 text-[#1A2347]'
                          : rankNum === 3
                            ? 'bg-orange-300 text-[#1A2347]'
                            : 'bg-[#EEF6FB] text-[#4B587C] dark:bg-white/10 dark:text-[#B8C5E6]'
                    }`}
                  >
                    #{rankNum}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                        {player.display_name}
                      </span>
                      {isMe && (
                        <span className="rounded-full bg-[#3B5BFF] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
                          Kamu
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                      Selesai {player.answered_count}/{questionCount} soal • {player.aligned_count} selaras
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-base font-black text-[#3B5BFF] dark:text-[#1CE3C8]">
                    {player.score}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-[#4B587C] dark:text-[#B8C5E6]">
                    Poin
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
