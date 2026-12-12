import { useEffect, useMemo, useState } from 'react'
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
  Clock,
  Database,
  Download,
  FileSpreadsheet,
  Filter,
  FlaskConical,
  Gamepad2,
  Loader2,
  MessageSquare,
  RefreshCw,
  Shuffle,
  Smile,
  Trash2,
  Type,
  Users,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import {
  VARIANT_CONDITIONS,
  clearQuestTelemetry,
  exportQuestRawCsv,
  exportQuestSummaryCsv,
  loadQuestTelemetry,
  seedSampleQuestTelemetry,
} from '../../data/questResearch.js'

function QuickCountTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-300 bg-white/95 px-3 py-2 font-mono text-xs shadow-xl backdrop-blur-md dark:border-[#00F0FF]/30 dark:bg-[#0B1120]/95">
      <div className="font-semibold text-slate-900 dark:text-white">{label}</div>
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

  // Live Quick Count (Server) filter
  const [categoryFilter, setCategoryFilter] = useState('all')

  // Local + Session Quest Research Telemetry state
  const [telemetry, setTelemetry] = useState(() => loadQuestTelemetry())
  const [batchFilter, setBatchFilter] = useState('ALL')
  const [modeFilter, setModeFilter] = useState('ALL')
  const [variantFilter, setVariantFilter] = useState('ALL')

  useEffect(() => {
    setTelemetry(loadQuestTelemetry())
  }, [])

  const handleReloadAll = () => {
    setTelemetry(loadQuestTelemetry())
    onRefresh?.()
  }

  const handleSeedSamples = () => {
    const updated = seedSampleQuestTelemetry()
    setTelemetry(updated)
  }

  const handleClearTelemetry = () => {
    if (!window.confirm('Hapus seluruh catatan telemetri Quest lokal di browser ini?')) return
    setTelemetry(clearQuestTelemetry())
  }

  const availableBatches = useMemo(() => {
    const set = new Set(telemetry.map((t) => t.batch_code || 'BEBAS'))
    return Array.from(set).sort()
  }, [telemetry])

  const filteredTelemetry = useMemo(() => {
    return telemetry.filter((t) => {
      if (batchFilter !== 'ALL' && (t.batch_code || 'BEBAS') !== batchFilter) return false
      if (modeFilter !== 'ALL' && (t.mode || 'bebas') !== modeFilter) return false
      if (variantFilter !== 'ALL' && t.variant_condition !== variantFilter) return false
      return true
    })
  }, [telemetry, batchFilter, modeFilter, variantFilter])

  const telemetryKpis = useMemo(() => {
    const n = filteredTelemetry.length
    if (!n) {
      return { totalTrials: 0, uniqueSessions: 0, meanRtSec: '0.0', meanChanges: '0.00' }
    }
    const uniqueSessions = new Set(filteredTelemetry.map((t) => t.session_id)).size
    const meanRtMs =
      filteredTelemetry.reduce((s, t) => s + (Number(t.response_time_ms) || 0), 0) / n
    const meanChanges =
      filteredTelemetry.reduce((s, t) => s + (Number(t.answer_changes) || 0), 0) / n
    return {
      totalTrials: n,
      uniqueSessions,
      meanRtSec: (meanRtMs / 1000).toFixed(1),
      meanChanges: meanChanges.toFixed(2),
    }
  }, [filteredTelemetry])

  const variantChartData = useMemo(() => {
    const map = new Map()
    for (const item of filteredTelemetry) {
      const key = item.variant_condition || 'no_emoji'
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: VARIANT_CONDITIONS[key]?.short || key,
          sopan: 0,
          tidakSopan: 0,
          total: 0,
        })
      }
      const bucket = map.get(key)
      bucket.total += 1
      if (item.perception_label === 'Sopan') bucket.sopan += 1
      else bucket.tidakSopan += 1
    }
    return Array.from(map.values()).map((b) => ({
      name: b.name,
      Sopan: Number(((b.sopan / b.total) * 100).toFixed(1)),
      'Tidak Sopan': Number(((b.tidakSopan / b.total) * 100).toFixed(1)),
      total: b.total,
    }))
  }, [filteredTelemetry])

  // Server Quick Count Data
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
    <section className="space-y-6 pb-10">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-300 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/35 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-widest text-sky-700 uppercase dark:text-[#00F0FF]">
                ASIK! RESEARCH TELEMETRY • QUICK COUNT &amp; EKSPOR SPSS
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                Rekap Telemetri Quest &amp; Eksperimen Paralinguistik
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                Filter data eksperimen berdasarkan Kode Room/Batch, bandingkan efek kondisi
                paralinguistik, lalu ekspor ke CSV siap olah SPSS.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReloadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-700 dark:border-[#00F0FF]/30 dark:bg-[#030712]/70 dark:text-[#00F0FF] dark:hover:border-[#00F0FF]/60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              disabled={!filteredTelemetry.length}
              onClick={() => exportQuestRawCsv(filteredTelemetry, batchFilter)}
              className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs font-bold text-slate-950 disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              CSV Mentah (SPSS)
            </button>

            <button
              type="button"
              disabled={!filteredTelemetry.length}
              onClick={() => exportQuestSummaryCsv(filteredTelemetry, batchFilter)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 bg-violet-50 px-3.5 py-2 font-mono text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-45 dark:border-violet-400/40 dark:bg-violet-500/15 dark:text-violet-200 dark:hover:bg-violet-500/25"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              CSV Rekap Kondisi
            </button>
          </div>
        </div>

        {/* Filter Bar per Batch, Mode, Variant */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-600 uppercase dark:text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            Filter:
          </div>

          <select
            aria-label="Filter Kode Batch"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/80 dark:text-slate-100"
          >
            <option value="ALL">Semua Kode Batch ({telemetry.length})</option>
            {availableBatches.map((code) => (
              <option key={code} value={code}>
                Batch: {code}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Mode Sesi"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/80 dark:text-slate-100"
          >
            <option value="ALL">Semua Mode</option>
            <option value="riset">Mode Riset</option>
            <option value="bebas">Mode Bebas</option>
          </select>

          <select
            aria-label="Filter Kondisi Paralinguistik"
            value={variantFilter}
            onChange={(e) => setVariantFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#030712]/80 dark:text-slate-100"
          >
            <option value="ALL">Semua Kondisi Paralinguistik</option>
            {Object.entries(VARIANT_CONDITIONS).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleSeedSamples}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Database className="h-3 w-3" />
              + Sampel Riset
            </button>
            {telemetry.length > 0 && (
              <button
                type="button"
                onClick={handleClearTelemetry}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <Trash2 className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Telemetry KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
              Total Percobaan (N)
            </span>
            <MessageSquare className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900 dark:text-white">
            {telemetryKpis.totalTrials}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ronde terekam sesuai filter
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
              Sesi Unik
            </span>
            <Users className="h-4 w-4 text-emerald-600 dark:text-[#00FFA3]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-emerald-700 dark:text-[#00FFA3]">
            {telemetryKpis.uniqueSessions}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Partisipan unik pada batch
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
              Rata-rata RT
            </span>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-300" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-amber-700 dark:text-amber-300">
            {telemetryKpis.meanRtSec}s
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Waktu muncul hingga submit
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
              Ganti Pilihan
            </span>
            <Shuffle className="h-4 w-4 text-violet-600 dark:text-violet-300" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-violet-700 dark:text-violet-200">
            {telemetryKpis.meanChanges}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Rata-rata ragu per ronde
          </p>
        </div>
      </div>

      {/* Paralinguistic Variant Comparison Chart */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
          Perbandingan Efek Kondisi Paralinguistik (`variant_condition`)
        </h3>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Persentase persepsi Sopan vs Kurang Sopan/Berisiko per tanda paralinguistik (Emoji 🙏/😅/🙂/🙃,
          Tanpa Emoji, Tanda Seru !!!, CAPSLOCK)
        </p>

        {variantChartData.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-[#030712]/50">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Belum ada data telemetri Quest yang cocok dengan filter saat ini.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Mainkan Arena Quest di halaman <code>/quest</code> atau klik{' '}
              <strong>+ Sampel Riset</strong> di atas untuk melihat visualisasi &amp; ekspor SPSS.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={variantChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStrokeColor} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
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
                <Bar dataKey="Sopan" fill="#10B981" radius={[6, 6, 0, 0]} barSize={30} />
                <Bar dataKey="Tidak Sopan" fill="#F43F5E" radius={[6, 6, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Raw Telemetry Table Preview */}
      {filteredTelemetry.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                Log Data Mentah Telemetri (Siap Ekspor SPSS)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Menampilkan {Math.min(filteredTelemetry.length, 25)} dari {filteredTelemetry.length}{' '}
                baris terbaru
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-100 font-mono text-[10px] font-bold text-slate-700 uppercase dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Batch / Sesi</th>
                  <th className="px-3 py-2.5">Skenario &amp; Lawan Bicara</th>
                  <th className="px-3 py-2.5">Kondisi Uji</th>
                  <th className="px-3 py-2.5">Respons &amp; Alasan</th>
                  <th className="px-3 py-2.5">Kategori (1–11)</th>
                  <th className="px-3 py-2.5 text-right">RT (ms)</th>
                  <th className="px-3 py-2.5 text-right">Ubah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-slate-800 dark:divide-slate-800 dark:bg-[#0B1120]/60 dark:text-slate-200">
                {filteredTelemetry.slice(0, 25).map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="px-3 py-2.5 align-top font-mono">
                      <div className="font-bold text-sky-700 dark:text-[#00F0FF]">
                        {row.batch_code || 'BEBAS'}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {row.respondent_profile?.cultural_background || '-'} •{' '}
                        {row.respondent_profile?.age_group || '-'}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="font-mono text-[11px] font-semibold">{row.scenario_id}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        {row.interlocutor} ({row.channel})
                      </div>
                    </td>
                    <td className="px-3 py-2.5 align-top font-mono text-[11px]">
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200">
                        {VARIANT_CONDITIONS[row.variant_condition]?.short || row.variant_condition}
                      </span>
                    </td>
                    <td className="max-w-[240px] px-3 py-2.5 align-top">
                      <div className="truncate font-medium">{row.selected_choice_or_input}</div>
                      {row.rationale_note && (
                        <div className="mt-0.5 truncate text-[11px] italic text-slate-500 dark:text-slate-400">
                          &ldquo;{row.rationale_note}&rdquo;
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 align-top font-mono text-[11px]">
                      <span className="font-semibold text-violet-700 dark:text-violet-300">
                        [{row.detected_category_code}] {row.detected_category_name}
                      </span>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Conf: {row.confidence_score}%
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono font-semibold">
                      {row.response_time_ms}
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono">
                      {row.answer_changes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Server Quick Count (Admin Live Database Stats) */}
      {data && (
        <div className="space-y-5 border-t border-slate-200 pt-6 dark:border-white/10">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-sky-600 dark:text-[#00F0FF]" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Quick Count Bank Soal Server (Emoji vs Capslock)
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
                  Total Responden Server
                </span>
                <Users className="h-4 w-4 text-sky-600 dark:text-[#00F0FF]" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-slate-900 dark:text-white">
                {data?.total_participants ?? 0}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
                  Total Jawaban Server
                </span>
                <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-[#00FFA3]" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-emerald-700 dark:text-[#00FFA3]">
                {data?.total_responses ?? 0}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-600 uppercase dark:text-slate-400">
                  Bank Soal Aktif
                </span>
                <Gamepad2 className="h-4 w-4 text-violet-600 dark:text-violet-300" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-violet-700 dark:text-violet-200">
                {data?.by_question?.length ?? 0}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
              <h4 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                Perbandingan Persepsi: Quest Emoji vs Capslock (%)
              </h4>
              {loading && !data ? (
                <div className="flex h-[240px] items-center justify-center font-mono text-xs text-slate-500">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-600 dark:text-[#00F0FF]" />
                  Memuat grafik quick count...
                </div>
              ) : (
                <div className="mt-4 h-[240px] w-full">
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
                      <Bar dataKey="Sopan" fill="#10B981" radius={[6, 6, 0, 0]} barSize={38} />
                      <Bar dataKey="Tidak Sopan" fill="#F43F5E" radius={[6, 6, 0, 0]} barSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="space-y-4 xl:col-span-5">
              {chartData.map((cat) => {
                const isEmoji = cat.category === 'emoji'
                return (
                  <div key={cat.category} className="glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isEmoji ? (
                          <Smile className="h-5 w-5 text-sky-600 dark:text-[#00F0FF]" />
                        ) : (
                          <Type className="h-5 w-5 text-violet-600 dark:text-violet-300" />
                        )}
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {cat.name}
                        </h4>
                      </div>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {cat.total} jawaban
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 dark:border-[#00FFA3]/30 dark:bg-[#00FFA3]/10">
                        <div className="font-mono text-[10px] font-semibold text-emerald-700 uppercase dark:text-[#00FFA3]">
                          Sopan
                        </div>
                        <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-[#00FFA3]">
                          {cat.Sopan}%
                        </div>
                        <div className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                          {cat.sopanCount} suara
                        </div>
                      </div>
                      <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 dark:border-[#FF2A6D]/30 dark:bg-[#FF2A6D]/10">
                        <div className="font-mono text-[10px] font-semibold text-rose-700 uppercase dark:text-[#FF2A6D]">
                          Tidak Sopan
                        </div>
                        <div className="mt-1 font-mono text-2xl font-bold text-rose-700 dark:text-[#FF2A6D]">
                          {cat['Tidak Sopan']}%
                        </div>
                        <div className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                          {cat.tidakSopanCount} suara
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  Rincian Persentase per Pertanyaan Bank Soal
                </h4>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-[#00F0FF]/15 dark:bg-[#030712]/80">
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
                        ? 'bg-white text-sky-700 shadow-sm dark:bg-[#00F0FF]/15 dark:text-[#00F0FF]'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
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
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-[#00F0FF]/12 dark:bg-[#030712]/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        q.category === 'emoji'
                          ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-[#00F0FF]/35 dark:bg-[#00F0FF]/10 dark:text-[#00F0FF]'
                          : 'border-violet-300 bg-violet-50 text-violet-700 dark:border-[#7C3AED]/45 dark:bg-[#7C3AED]/15 dark:text-violet-200'
                      }`}
                    >
                      #{q.question_id} • {q.category}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {q.total_responses} suara
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                    &ldquo;{q.question_text}&rdquo;
                  </p>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-emerald-700 dark:text-[#00FFA3]">
                        Sopan: {q.sopan_percent}% ({q.sopan_count})
                      </span>
                      <span className="text-rose-700 dark:text-[#FF2A6D]">
                        Tidak Sopan: {q.tidak_sopan_percent}% ({q.tidak_sopan_count})
                      </span>
                    </div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500 dark:bg-[#00FFA3]"
                        style={{ width: `${q.sopan_percent}%` }}
                      />
                      <div
                        className="h-full bg-rose-500 transition-all duration-500 dark:bg-[#FF2A6D]"
                        style={{ width: `${q.tidak_sopan_percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
