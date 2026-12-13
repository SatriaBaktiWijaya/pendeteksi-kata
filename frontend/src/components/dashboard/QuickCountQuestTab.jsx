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
import { AppleEmojiText } from '../AppleEmoji.jsx'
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
    <div className="allo-tnum rounded-xl border border-[#D6E5F2] bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-[#1C254A]/95">
      <div className="font-bold text-[#1A2347] dark:text-[#F7FCFF]">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="mt-0.5 font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.value}%
        </div>
      ))}
    </div>
  )
}

export default function QuickCountQuestTab({ data, loading, onRefresh }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const axisTickColor = isDark ? '#B8C5E6' : '#4B587C'
  const gridStrokeColor = isDark ? 'rgba(255,255,255,0.1)' : '#D6E5F2'
  const sopanBarColor = isDark ? '#1CE3C8' : '#0B7A6C'
  const tidakSopanBarColor = isDark ? '#FB7185' : '#E11D48'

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
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#3B5BFF] text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                ASIK! Research Telemetry • Quick Count &amp; Ekspor SPSS
              </span>
              <h2 className="mt-0.5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Rekap Telemetri &amp; Quest
              </h2>
              <p className="mt-1 text-xs text-[#4B587C] sm:text-base dark:text-[#B8C5E6]">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              disabled={!filteredTelemetry.length}
              onClick={() => exportQuestRawCsv(filteredTelemetry, batchFilter)}
              className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              CSV Mentah (SPSS)
            </button>

            <button
              type="button"
              disabled={!filteredTelemetry.length}
              onClick={() => exportQuestSummaryCsv(filteredTelemetry, batchFilter)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6F6EFF]/35 bg-[#6F6EFF]/10 px-3.5 py-2 text-xs font-semibold text-[#3B5BFF] transition hover:bg-[#6F6EFF]/18 disabled:opacity-45 dark:border-[#F3A8F2]/35 dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2] dark:hover:bg-[#F3A8F2]/22"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              CSV Rekap Kondisi
            </button>
          </div>
        </div>

        {/* Filter Bar per Batch, Mode, Variant */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#D6E5F2] pt-4 dark:border-white/10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            <Filter className="h-3.5 w-3.5" />
            Filter:
          </div>

          <select
            aria-label="Filter Kode Batch"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="allo-tnum rounded-lg border border-[#D6E5F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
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
            className="rounded-lg border border-[#D6E5F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
          >
            <option value="ALL">Semua Mode</option>
            <option value="riset">Mode Riset</option>
            <option value="bebas">Mode Bebas</option>
          </select>

          <select
            aria-label="Filter Kondisi Paralinguistik"
            value={variantFilter}
            onChange={(e) => setVariantFilter(e.target.value)}
            className="rounded-lg border border-[#D6E5F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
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
              className="inline-flex items-center gap-1 rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-1.5 text-xs font-semibold text-[#1A2347] hover:border-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8]"
            >
              <Database className="h-3 w-3" />
              + Sampel Riset
            </button>
            {telemetry.length > 0 && (
              <button
                type="button"
                onClick={handleClearTelemetry}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E11D48]/30 bg-[#E11D48]/10 px-2.5 py-1.5 text-xs font-semibold text-[#BE123C] hover:bg-[#E11D48]/18 dark:border-[#FB7185]/30 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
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
            <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              Total Percobaan (N)
            </span>
            <MessageSquare className="h-4 w-4 text-[#3B5BFF] dark:text-[#7DD3FC]" />
          </div>
          <div className="allo-tnum mt-2 text-4xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
            {telemetryKpis.totalTrials}
          </div>
          <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
            Ronde terekam sesuai filter
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              Sesi Unik
            </span>
            <Users className="h-4 w-4 text-[#0B7A6C] dark:text-[#1CE3C8]" />
          </div>
          <div className="allo-tnum mt-2 text-4xl font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
            {telemetryKpis.uniqueSessions}
          </div>
          <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
            Partisipan unik pada batch
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              Rata-rata RT
            </span>
            <Clock className="h-4 w-4 text-[#0369A1] dark:text-[#7DD3FC]" />
          </div>
          <div className="allo-tnum mt-2 text-4xl font-bold text-[#0369A1] dark:text-[#7DD3FC]">
            {telemetryKpis.meanRtSec}s
          </div>
          <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
            Waktu muncul hingga submit
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              Ganti Pilihan
            </span>
            <Shuffle className="h-4 w-4 text-[#6F6EFF] dark:text-[#F3A8F2]" />
          </div>
          <div className="allo-tnum mt-2 text-4xl font-bold text-[#6F6EFF] dark:text-[#F3A8F2]">
            {telemetryKpis.meanChanges}
          </div>
          <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
            Rata-rata ragu per ronde
          </p>
        </div>
      </div>

      {/* Paralinguistic Variant Comparison Chart */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <h3 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
          Efek Kondisi Paralinguistik
        </h3>
        <p className="mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
          <AppleEmojiText text="Persentase persepsi Sopan vs Kurang Sopan/Berisiko per tanda paralinguistik (Emoji 🙏/😅/🙂/🙃, Tanpa Emoji, Tanda Seru !!!, CAPSLOCK)" />
        </p>

        {variantChartData.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-[#D6E5F2] bg-[#EEF6FB]/65 p-8 text-center dark:border-white/15 dark:bg-[#141B38]">
            <p className="text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
              Belum ada data telemetri Quest yang cocok dengan filter saat ini.
            </p>
            <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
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
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'Allo' }}
                  axisLine={{ stroke: gridStrokeColor }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'Allo' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<QuickCountTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Allo' }} />
                <Bar dataKey="Sopan" fill={sopanBarColor} radius={[6, 6, 0, 0]} barSize={30} />
                <Bar
                  dataKey="Tidak Sopan"
                  fill={tidakSopanBarColor}
                  radius={[6, 6, 0, 0]}
                  barSize={30}
                />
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
              <h3 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Log Data Mentah Telemetri
              </h3>
              <p className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Menampilkan {Math.min(filteredTelemetry.length, 25)} dari {filteredTelemetry.length}{' '}
                baris terbaru
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-[#D6E5F2] dark:border-white/12">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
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
              <tbody className="divide-y divide-[#D6E5F2] bg-white text-[#1A2347] dark:divide-white/10 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                {filteredTelemetry.slice(0, 25).map((row) => (
                  <tr key={row.id} className="hover:bg-[#EEF6FB]/70 dark:hover:bg-white/5">
                    <td className="allo-tnum px-3 py-2.5 align-top">
                      <div className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                        {row.batch_code || 'BEBAS'}
                      </div>
                      <div className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                        {row.respondent_profile?.cultural_background || '-'} •{' '}
                        {row.respondent_profile?.age_group || '-'}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="text-xs font-semibold">{row.scenario_id}</div>
                      <div className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                        {row.interlocutor} ({row.channel})
                      </div>
                    </td>
                    <td className="px-3 py-2.5 align-top text-xs">
                      <span className="rounded-md border border-[#D6E5F2] bg-[#EEF6FB] px-2 py-0.5 font-semibold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                        <AppleEmojiText
                          text={
                            VARIANT_CONDITIONS[row.variant_condition]?.short ||
                            row.variant_condition
                          }
                        />
                      </span>
                    </td>
                    <td className="max-w-[240px] px-3 py-2.5 align-top">
                      <div className="truncate font-medium">
                        <AppleEmojiText text={row.selected_choice_or_input} />
                      </div>
                      {row.rationale_note && (
                        <div className="mt-0.5 truncate text-xs italic text-[#4B587C] dark:text-[#B8C5E6]">
                          &ldquo;
                          <AppleEmojiText text={row.rationale_note} />
                          &rdquo;
                        </div>
                      )}
                    </td>
                    <td className="allo-tnum px-3 py-2.5 align-top text-xs">
                      <span className="font-semibold text-[#6F6EFF] dark:text-[#F3A8F2]">
                        [{row.detected_category_code}] {row.detected_category_name}
                      </span>
                      <div className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                        Conf: {row.confidence_score}%
                      </div>
                    </td>
                    <td className="allo-tnum px-3 py-2.5 text-right align-top font-semibold">
                      {row.response_time_ms}
                    </td>
                    <td className="allo-tnum px-3 py-2.5 text-right align-top">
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
        <div className="space-y-5 border-t border-[#D6E5F2] pt-6 dark:border-white/10">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#3B5BFF] dark:text-[#1CE3C8]" />
            <h3 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
              Quick Count Bank Soal
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                  Total Responden Server
                </span>
                <Users className="h-4 w-4 text-[#3B5BFF] dark:text-[#7DD3FC]" />
              </div>
              <div className="allo-tnum mt-2 text-4xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                {data?.total_participants ?? 0}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                  Total Jawaban Server
                </span>
                <MessageSquare className="h-4 w-4 text-[#0B7A6C] dark:text-[#1CE3C8]" />
              </div>
              <div className="allo-tnum mt-2 text-4xl font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                {data?.total_responses ?? 0}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                  Bank Soal Aktif
                </span>
                <Gamepad2 className="h-4 w-4 text-[#6F6EFF] dark:text-[#F3A8F2]" />
              </div>
              <div className="allo-tnum mt-2 text-4xl font-bold text-[#6F6EFF] dark:text-[#F3A8F2]">
                {data?.by_question?.length ?? 0}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
              <h4 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Persepsi Emoji vs Capslock
              </h4>
              {loading && !data ? (
                <div className="flex h-[240px] items-center justify-center text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
                  Memuat grafik quick count...
                </div>
              ) : (
                <div className="mt-4 h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStrokeColor} />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: axisTickColor, fontSize: 12, fontFamily: 'Allo' }}
                        axisLine={{ stroke: gridStrokeColor }}
                      />
                      <YAxis
                        domain={[0, 100]}
                        unit="%"
                        tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'Allo' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<QuickCountTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Allo' }} />
                      <Bar dataKey="Sopan" fill={sopanBarColor} radius={[6, 6, 0, 0]} barSize={38} />
                      <Bar
                        dataKey="Tidak Sopan"
                        fill={tidakSopanBarColor}
                        radius={[6, 6, 0, 0]}
                        barSize={38}
                      />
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
                          <Smile className="h-5 w-5 text-[#0B7A6C] dark:text-[#1CE3C8]" />
                        ) : (
                          <Type className="h-5 w-5 text-[#6F6EFF] dark:text-[#F3A8F2]" />
                        )}
                        <h4 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                          {cat.name}
                        </h4>
                      </div>
                      <span className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                        {cat.total} jawaban
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-[#1CE3C8]/50 bg-[#1CE3C8]/12 p-3 dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/10">
                        <div className="text-xs font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                          Sopan
                        </div>
                        <div className="allo-tnum mt-1 text-2xl font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                          {cat.Sopan}%
                        </div>
                        <div className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                          {cat.sopanCount} suara
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 p-3 dark:border-[#FB7185]/30 dark:bg-[#FB7185]/10">
                        <div className="text-xs font-bold text-[#BE123C] dark:text-[#FB7185]">
                          Tidak Sopan
                        </div>
                        <div className="allo-tnum mt-1 text-2xl font-bold text-[#BE123C] dark:text-[#FB7185]">
                          {cat['Tidak Sopan']}%
                        </div>
                        <div className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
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
                <h4 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                  Rincian per Pertanyaan Soal
                </h4>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-1 dark:border-white/12 dark:bg-[#141B38]">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'emoji', label: 'Emoji' },
                  { id: 'capslock', label: 'Capslock' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      categoryFilter === tab.id
                        ? 'bg-white text-[#3B5BFF] shadow-sm dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                        : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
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
                  className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/70 p-4 dark:border-white/10 dark:bg-[#141B38]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`allo-tnum rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                        q.category === 'emoji'
                          ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/10 dark:text-[#1CE3C8]'
                          : 'border-[#6F6EFF]/35 bg-[#6F6EFF]/12 text-[#3B5BFF] dark:border-[#F3A8F2]/35 dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2]'
                      }`}
                    >
                      #{q.question_id} • {q.category}
                    </span>
                    <span className="allo-tnum text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                      {q.total_responses} suara
                    </span>
                  </div>

                  <p className="mt-2.5 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                    &ldquo;
                    <AppleEmojiText text={q.question_text} />
                    &rdquo;
                  </p>

                  <div className="mt-3">
                    <div className="allo-tnum mb-1 flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#0B7A6C] dark:text-[#1CE3C8]">
                        Sopan: {q.sopan_percent}% ({q.sopan_count})
                      </span>
                      <span className="text-[#BE123C] dark:text-[#FB7185]">
                        Tidak Sopan: {q.tidak_sopan_percent}% ({q.tidak_sopan_count})
                      </span>
                    </div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-white dark:bg-[#1C254A]">
                      <div
                        className="h-full bg-[#1CE3C8] transition-all duration-500"
                        style={{ width: `${q.sopan_percent}%` }}
                      />
                      <div
                        className="h-full bg-[#E11D48] transition-all duration-500 dark:bg-[#FB7185]"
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
