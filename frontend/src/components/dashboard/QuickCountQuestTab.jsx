import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  BarChart3,
  Gamepad2,
  Loader2,
  MessageSquare,
  RefreshCw,
  Smile,
  Type,
  Users,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'

function QuickCountTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[#00F0FF]/30 bg-[#0B1120]/95 px-3 py-2 font-mono text-xs shadow-xl backdrop-blur-md">
      <div className="font-semibold text-white">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="mt-0.5" style={{ color: entry.color }}>
          {entry.name}: {entry.value}%
        </div>
      ))}
    </div>
  )
}

export default function QuickCountQuestTab({ data, loading, onRefresh }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const axisTickColor = isDark ? '#CBD5E1' : '#334155'
  const gridStrokeColor = isDark ? '#1E293B' : '#E2E8F0'
  const [categoryFilter, setCategoryFilter] = useState('all') // 'all' | 'emoji' | 'capslock'

  const chartData = useMemo(() => {
    const byCat = data?.by_category || []
    return byCat.map((item) => ({
      name: item.category === 'emoji' ? 'Quest Emoji' : 'Quest Capslock',
      category: item.category,
      Sopan: item.sopan_percent,
      'Tidak Sopan': item.tidak_sopan_percent,
      total: item.total_responses,
      sopanCount: item.sopan_count,
      tidakSopanCount: item.tidak_sopan_count,
    }))
  }, [data])

  const filteredQuestions = useMemo(() => {
    const list = data?.by_question || []
    if (categoryFilter === 'all') return list
    return list.filter((q) => q.category === categoryFilter)
  }, [data, categoryFilter])

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#00F0FF]/35 bg-[#00F0FF]/12 text-[#00F0FF]">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-widest text-[#00F0FF] uppercase">
                ADMIN ANALYTICS • REAL-TIME QUICK COUNT
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
                Quick Count Paralinguistic Quest
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Pemantauan real-time persepsi kesantunan responden terhadap stimulus Emoji &amp;
                Capslock.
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
            Refresh Live
          </button>
        </div>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-400 uppercase">Total Responden</span>
            <Users className="h-4 w-4 text-[#00F0FF]" />
          </div>
          <div className="mt-2.5 font-mono text-3xl font-bold text-white">
            {data?.total_participants ?? 0}
          </div>
          <p className="mt-1 text-xs text-slate-400">Sesi unik partisipan Quest</p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-400 uppercase">Total Jawaban</span>
            <MessageSquare className="h-4 w-4 text-[#00FFA3]" />
          </div>
          <div className="mt-2.5 font-mono text-3xl font-bold text-[#00FFA3]">
            {data?.total_responses ?? 0}
          </div>
          <p className="mt-1 text-xs text-slate-400">Total penilaian Sopan / Tidak Sopan</p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-400 uppercase">Bank Soal Aktif</span>
            <Gamepad2 className="h-4 w-4 text-violet-300" />
          </div>
          <div className="mt-2.5 font-mono text-3xl font-bold text-violet-200">
            {data?.by_question?.length ?? 0}
          </div>
          <p className="mt-1 text-xs text-slate-400">Soal Emoji &amp; Capslock terdaftar</p>
        </div>
      </div>

      {/* Comparison Chart: Emoji vs Capslock */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
          <h3 className="text-sm font-bold text-white sm:text-base">
            Perbandingan Persepsi: Quest Emoji vs Capslock (%)
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Persentase pilihan Sopan (#00FFA3) vs Tidak Sopan (#FF2A6D) per kategori
          </p>

          {loading && !data ? (
            <div className="flex h-[250px] items-center justify-center font-mono text-xs text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#00F0FF]" />
              Memuat grafik quick count...
            </div>
          ) : (
            <div className="mt-4 h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStrokeColor} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: axisTickColor, fontSize: 12, fontFamily: 'Space Grotesk' }}
                    axisLine={{ stroke: gridStrokeColor }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<QuickCountTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }} />
                  <Bar dataKey="Sopan" fill="#00FFA3" radius={[6, 6, 0, 0]} barSize={38} />
                  <Bar dataKey="Tidak Sopan" fill="#FF2A6D" radius={[6, 6, 0, 0]} barSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Category Breakdown Cards */}
        <div className="space-y-4 xl:col-span-5">
          {chartData.map((cat) => {
            const isEmoji = cat.category === 'emoji'
            return (
              <div key={cat.category} className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isEmoji ? (
                      <Smile className="h-5 w-5 text-[#00F0FF]" />
                    ) : (
                      <Type className="h-5 w-5 text-violet-300" />
                    )}
                    <h4 className="text-sm font-bold text-white">{cat.name}</h4>
                  </div>
                  <span className="font-mono text-xs text-slate-400">{cat.total} jawaban</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#00FFA3]/30 bg-[#00FFA3]/10 p-3">
                    <div className="font-mono text-[10px] text-[#00FFA3] uppercase">Sopan</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#00FFA3]">
                      {cat.Sopan}%
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {cat.sopanCount} suara
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#FF2A6D]/30 bg-[#FF2A6D]/10 p-3">
                    <div className="font-mono text-[10px] text-[#FF2A6D] uppercase">
                      Tidak Sopan
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#FF2A6D]">
                      {cat['Tidak Sopan']}%
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {cat.tidakSopanCount} suara
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Per-Question Detailed Breakdown */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white sm:text-base">
              Rincian Persentase per Pertanyaan
            </h3>
            <p className="text-xs text-slate-400">
              Distribusi suara responden untuk setiap stimulus soal
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#00F0FF]/15 bg-[#030712]/80 p-1">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'emoji', label: 'Emoji' },
              { id: 'capslock', label: 'Capslock' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold transition ${
                  categoryFilter === tab.id
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {filteredQuestions.map((q) => (
            <div
              key={q.question_id}
              className="rounded-xl border border-[#00F0FF]/12 bg-[#030712]/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    q.category === 'emoji'
                      ? 'border-[#00F0FF]/35 bg-[#00F0FF]/10 text-[#00F0FF]'
                      : 'border-[#7C3AED]/45 bg-[#7C3AED]/15 text-violet-200'
                  }`}
                >
                  #{q.question_id} • {q.category}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {q.total_responses} suara
                </span>
              </div>

              <p className="mt-2.5 text-sm font-medium text-slate-100">
                &ldquo;{q.question_text}&rdquo;
              </p>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#00FFA3]">
                    Sopan: {q.sopan_percent}% ({q.sopan_count})
                  </span>
                  <span className="text-[#FF2A6D]">
                    Tidak Sopan: {q.tidak_sopan_percent}% ({q.tidak_sopan_count})
                  </span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-[#00FFA3] transition-all duration-500"
                    style={{ width: `${q.sopan_percent}%` }}
                  />
                  <div
                    className="h-full bg-[#FF2A6D] transition-all duration-500"
                    style={{ width: `${q.tidak_sopan_percent}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
