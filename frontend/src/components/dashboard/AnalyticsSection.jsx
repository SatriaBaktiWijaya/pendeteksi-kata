import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  BarChart3,
  CheckCircle2,
  Hash,
  Info,
  Loader2,
  RotateCcw,
  Sigma,
} from 'lucide-react'
import {
  TAXONOMY_11,
  computeKeywordFrequencies,
  getIntensityLevel,
} from '../../data/samples.js'
import { useTheme } from '../../context/ThemeContext.jsx'

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const entry = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 font-mono text-xs shadow-xl backdrop-blur-md dark:border-[#00F0FF]/30 dark:bg-[#0B1120]/95">
      <div className="font-semibold text-slate-900 dark:text-white">
        [{entry.code}] {entry.category_name}
      </div>
      <div className="mt-0.5 text-sky-700 dark:text-[#00F0FF]">
        N = {entry.count} ({entry.percent}%) • Intensitas: {entry.intensity.label}
      </div>
    </div>
  )
}

export default function AnalyticsSection({
  results,
  selectedCategoryCode,
  onSelectCategoryCode,
  chiSquare,
  chiSquareLoading,
}) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const axisTickColor = isDark ? '#CBD5E1' : '#334155'
  const gridStrokeColor = isDark ? '#1E293B' : '#E2E8F0'
  const total = results.length

  const distributionData = TAXONOMY_11.map((cat) => {
    const count = results.filter((item) => item.category_code === cat.code).length
    const percent = total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0
    return {
      ...cat,
      shortLabel: `${String(cat.code).padStart(2, '0')} ${cat.category_name}`,
      count,
      percent,
      intensity: getIntensityLevel(percent),
    }
  })

  const keywordRows = computeKeywordFrequencies(results).slice(0, 12)

  return (
    <section className="space-y-5">
      {/* PANEL 1: Grafik Distribusi 11 Kategori Resmi + Status Intensitas */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00F0FF]/25 bg-[#00F0FF]/10 text-[#00F0FF]">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white sm:text-base">
                Distribusi 11 Kategori Resmi (Kode 1–11)
              </h2>
              <p className="text-xs text-slate-400">
                Klik kategori untuk memfilter daftar hasil • Intensitas otomatis (Rendah / Sedang /
                Tinggi)
              </p>
            </div>
          </div>

          {selectedCategoryCode !== null && (
            <button
              type="button"
              onClick={() => onSelectCategoryCode(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#00F0FF]/35 bg-[#00F0FF]/12 px-3 py-1.5 font-mono text-xs font-semibold text-[#00F0FF] transition hover:bg-[#00F0FF]/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tampilkan Semua
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-6 xl:grid-cols-12">
          {/* Recharts Bar Chart */}
          <div className="h-[340px] w-full xl:col-span-7">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distributionData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={gridStrokeColor}
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: gridStrokeColor }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  width={158}
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'Space Grotesk' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(0, 240, 255, 0.06)' : 'rgba(2, 132, 199, 0.08)' }}
                  content={<CategoryTooltip />}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                  {distributionData.map((entry) => (
                    <Cell
                      key={entry.code}
                      fill={entry.color}
                      fillOpacity={
                        selectedCategoryCode === null || selectedCategoryCode === entry.code
                          ? 0.92
                          : 0.28
                      }
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        onSelectCategoryCode(
                          selectedCategoryCode === entry.code ? null : entry.code,
                        )
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Intensity Matrix List (Clickable Filter) */}
          <div className="space-y-1.5 xl:col-span-5">
            <div className="grid grid-cols-12 px-2.5 pb-1 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              <span className="col-span-6">Kategori</span>
              <span className="col-span-3 text-right">N (%)</span>
              <span className="col-span-3 text-right">Intensitas</span>
            </div>

            <div className="max-h-[312px] space-y-1.5 overflow-y-auto pr-1">
              {distributionData.map((item) => {
                const isSelected = selectedCategoryCode === item.code
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onSelectCategoryCode(isSelected ? null : item.code)}
                    className={`grid w-full grid-cols-12 items-center rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-[#00F0FF]/60 bg-[#00F0FF]/12 text-white'
                        : 'border-[#00F0FF]/10 bg-[#030712]/65 text-slate-300 hover:border-[#00F0FF]/30'
                    }`}
                  >
                    <span className="col-span-6 flex items-center gap-2 truncate">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate font-medium">
                        {item.code}. {item.category_name}
                      </span>
                    </span>

                    <span className="col-span-3 text-right font-mono text-[11px] text-slate-200">
                      {item.count}{' '}
                      <span className="text-slate-500">({item.percent}%)</span>
                    </span>

                    <span className="col-span-3 flex justify-end">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold"
                        style={{
                          backgroundColor: `${item.intensity.color}1A`,
                          color: item.intensity.color,
                          border: `1px solid ${item.intensity.color}40`,
                        }}
                      >
                        {item.intensity.label}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* PANEL 2: 2-Column Keyword Frequency Table + Chi-Square SPSS Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Tabel Frekuensi Keyword Terbanyak (Keyword, N, f) */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-[#00F0FF]" />
              <div>
                <h2 className="text-sm font-bold text-white sm:text-base">
                  Frekuensi Keyword Terbanyak
                </h2>
                <p className="text-xs text-slate-400">
                  Format tabulasi riset (Keyword, N, f %)
                </p>
              </div>
            </div>
            <span className="rounded-lg border border-[#00F0FF]/20 bg-[#030712]/70 px-2.5 py-1 font-mono text-[11px] text-[#00F0FF]">
              Top {keywordRows.length}
            </span>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-100 font-mono text-[11px] text-slate-700 uppercase dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5">Keyword</th>
                  <th className="px-3.5 py-2.5 text-right">N</th>
                  <th className="px-3.5 py-2.5 text-right">f (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-slate-800 dark:divide-slate-800/80 dark:bg-[#030712]/55 dark:text-slate-200">
                {keywordRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3.5 py-6 text-center text-slate-500">
                      Belum ada keyword terdeteksi.
                    </td>
                  </tr>
                ) : (
                  keywordRows.map((row) => (
                    <tr
                      key={row.keyword}
                      className="border-b border-slate-100 hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-[#00F0FF]/5"
                    >
                      <td className="px-3.5 py-2 font-mono font-semibold text-sky-700 dark:text-cyan-200">
                        {row.keyword}
                      </td>
                      <td className="px-3.5 py-2 text-right font-mono font-bold text-slate-800 dark:text-white">
                        {row.n}
                      </td>
                      <td className="px-3.5 py-2 text-right font-mono font-semibold text-emerald-700 dark:text-[#00FFA3]">
                        {row.f}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Panel Uji Chi-Square Goodness of Fit (Setara SPSS) */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sigma className="h-4 w-4 text-[#00F0FF]" />
              <div>
                <h2 className="text-sm font-bold text-white sm:text-base">
                  Uji Chi-Square Goodness of Fit (Setara SPSS)
                </h2>
                <p className="text-xs text-slate-400">
                  Dihitung real-time via scipy.stats.chisquare (α = 0.05)
                </p>
              </div>
            </div>

            {chiSquareLoading && (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#00F0FF]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Menghitung...
              </span>
            )}
          </div>

          {!chiSquare ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#00F0FF]/15 bg-[#030712]/65 p-4 text-xs text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00F0FF]" />
              <span>
                Uji Chi-Square memerlukan minimal <strong>2 kategori berbeda</strong> pada hasil
                analisis untuk menghitung distribusi Observed N vs Expected N.
              </span>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* SPSS Test Statistics Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#00F0FF]/20 bg-[#030712]/75 p-3">
                  <div className="font-mono text-[10px] text-slate-400 uppercase">Chi-Square (χ²)</div>
                  <div className="mt-1 font-mono text-lg font-bold text-[#00F0FF]">
                    {chiSquare.chi_square}
                  </div>
                </div>
                <div className="rounded-xl border border-[#00F0FF]/20 bg-[#030712]/75 p-3">
                  <div className="font-mono text-[10px] text-slate-400 uppercase">df</div>
                  <div className="mt-1 font-mono text-lg font-bold text-white">
                    {chiSquare.df}
                  </div>
                </div>
                <div className="rounded-xl border border-[#00F0FF]/20 bg-[#030712]/75 p-3">
                  <div className="font-mono text-[10px] text-slate-400 uppercase">Asymp. Sig (p)</div>
                  <div className="mt-1 font-mono text-lg font-bold text-white">
                    {chiSquare.p_value}
                  </div>
                </div>
                <div className="rounded-xl border border-[#00F0FF]/20 bg-[#030712]/75 p-3">
                  <div className="font-mono text-[10px] text-slate-400 uppercase">Signifikansi</div>
                  <div
                    className={`mt-1 inline-flex items-center gap-1 font-mono text-xs font-bold ${
                      chiSquare.is_significant ? 'text-[#00FFA3]' : 'text-[#FFB800]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {chiSquare.is_significant ? 'Signifikan (p<0.05)' : 'Tidak Signifikan'}
                  </div>
                </div>
              </div>

              {/* SPSS Observed / Expected / Residual Table */}
              <div className="max-h-[220px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 border-b border-slate-200 bg-slate-100 font-mono text-[11px] text-slate-700 uppercase dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <tr>
                      <th className="px-3 py-2">Kategori</th>
                      <th className="px-3 py-2 text-right">Observed N</th>
                      <th className="px-3 py-2 text-right">Expected N</th>
                      <th className="px-3 py-2 text-right">Residual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white text-slate-800 dark:divide-slate-800/80 dark:bg-[#030712]/60 dark:text-slate-200">
                    {chiSquare.categories.map((row) => (
                      <tr key={row.category_code} className="hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                          <span className="font-mono font-semibold text-sky-700 dark:text-[#00F0FF]">
                            [{row.category_code}]
                          </span>{' '}
                          {row.category_name}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white">
                          {row.observed_n}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-slate-600 dark:text-slate-400">
                          {row.expected_n}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-mono font-semibold ${
                            row.residual > 0
                              ? 'text-emerald-700 dark:text-[#00FFA3]'
                              : row.residual < 0
                                ? 'text-rose-600 dark:text-[#FF2A6D]'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {row.residual > 0 ? `+${row.residual}` : row.residual}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="rounded-xl border border-[#00F0FF]/15 bg-[#030712]/65 px-3.5 py-2.5 text-xs text-slate-300">
                {chiSquare.interpretation}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
