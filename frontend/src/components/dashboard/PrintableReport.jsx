import {
  TAXONOMY_11,
  computeKeywordFrequencies,
  getIntensityLevel,
} from '../../data/samples.js'

export default function PrintableReport({ projectName, results, chiSquare }) {
  const total = results.length
  const politeCount = results.filter((r) => r.category_code <= 2).length
  const impoliteCount = total - politeCount
  const datasetCount = results.filter((r) => r.detection_source === 'dataset').length
  const aiCount = total - datasetCount

  const distribution = TAXONOMY_11.map((cat) => {
    const count = results.filter((r) => r.category_code === cat.code).length
    const percent = total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0
    return {
      ...cat,
      count,
      percent,
      intensity: getIntensityLevel(percent).label,
    }
  })

  const keywords = computeKeywordFrequencies(results).slice(0, 15)

  return (
    <div className="hidden bg-white p-8 text-slate-900 print:block">
      {/* Report Header */}
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="font-mono text-xs tracking-widest text-slate-600 uppercase">
          ASIK! (Arena Simulasi Interaksi &amp; Komunikasi) — A Game by Ruang Santun • Telkom University
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">
          Laporan Analisis Kesantunan Bahasa: {projectName}
        </h1>
        <p className="mt-1 font-mono text-xs text-slate-600">
          Dicetak pada: {new Date().toLocaleString('id-ID')} • Total Korpus: {total} data
        </p>
      </div>

      {/* 4 KPI Summary */}
      <div className="mt-6 grid grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-300 p-3">
          <div className="font-mono text-[10px] text-slate-500 uppercase">Total Data</div>
          <div className="mt-1 font-mono text-2xl font-bold">{total}</div>
        </div>
        <div className="rounded-lg border border-slate-300 p-3">
          <div className="font-mono text-[10px] text-slate-500 uppercase">Kesopanan (1–2)</div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {total ? Math.round((politeCount / total) * 100) : 0}% ({politeCount})
          </div>
        </div>
        <div className="rounded-lg border border-slate-300 p-3">
          <div className="font-mono text-[10px] text-slate-500 uppercase">Ketidaksopanan (3–11)</div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {total ? Math.round((impoliteCount / total) * 100) : 0}% ({impoliteCount})
          </div>
        </div>
        <div className="rounded-lg border border-slate-300 p-3">
          <div className="font-mono text-[10px] text-slate-500 uppercase">Dataset / AI</div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {datasetCount} / {aiCount}
          </div>
        </div>
      </div>

      {/* Distribusi 11 Kategori */}
      <div className="mt-6">
        <h2 className="text-base font-bold text-slate-900">
          1. Distribusi 11 Kategori Resmi &amp; Intensitas
        </h2>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-400 bg-slate-100 text-left font-mono">
              <th className="p-2">Kode</th>
              <th className="p-2">Kategori Utama</th>
              <th className="p-2">Nama Kategori</th>
              <th className="p-2 text-right">N</th>
              <th className="p-2 text-right">Persentase</th>
              <th className="p-2 text-right">Intensitas</th>
            </tr>
          </thead>
          <tbody>
            {distribution.map((row) => (
              <tr key={row.code} className="border-b border-slate-200">
                <td className="p-2 font-mono font-bold">{row.code}</td>
                <td className="p-2">{row.main_category}</td>
                <td className="p-2 font-medium">{row.category_name}</td>
                <td className="p-2 text-right font-mono">{row.count}</td>
                <td className="p-2 text-right font-mono">{row.percent}%</td>
                <td className="p-2 text-right font-mono">{row.intensity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chi-Square SPSS Table */}
      {chiSquare && (
        <div className="mt-6">
          <h2 className="text-base font-bold text-slate-900">
            2. Uji Chi-Square Goodness of Fit (Setara SPSS)
          </h2>
          <p className="mt-1 font-mono text-xs text-slate-700">
            Chi-Square (χ²) = {chiSquare.chi_square} | df = {chiSquare.df} | Asymp. Sig (p) ={' '}
            {chiSquare.p_value} | Status:{' '}
            <strong>{chiSquare.is_significant ? 'Signifikan (p < 0.05)' : 'Tidak Signifikan'}</strong>
          </p>
          <table className="mt-2 w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-400 bg-slate-100 text-left font-mono">
                <th className="p-2">Kategori</th>
                <th className="p-2 text-right">Observed N</th>
                <th className="p-2 text-right">Expected N</th>
                <th className="p-2 text-right">Residual</th>
              </tr>
            </thead>
            <tbody>
              {chiSquare.categories.map((row) => (
                <tr key={row.category_code} className="border-b border-slate-200">
                  <td className="p-2">
                    [{row.category_code}] {row.category_name}
                  </td>
                  <td className="p-2 text-right font-mono">{row.observed_n}</td>
                  <td className="p-2 text-right font-mono">{row.expected_n}</td>
                  <td className="p-2 text-right font-mono">
                    {row.residual > 0 ? `+${row.residual}` : row.residual}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs italic text-slate-700">{chiSquare.interpretation}</p>
        </div>
      )}

      {/* Top Keyword Frequencies */}
      <div className="mt-6">
        <h2 className="text-base font-bold text-slate-900">
          3. Tabel Frekuensi Keyword Terbanyak (Keyword, N, f)
        </h2>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-400 bg-slate-100 text-left font-mono">
              <th className="p-2">Keyword</th>
              <th className="p-2 text-right">N</th>
              <th className="p-2 text-right">f (%)</th>
            </tr>
          </thead>
          <tbody>
            {keywords.map((kw) => (
              <tr key={kw.keyword} className="border-b border-slate-200">
                <td className="p-2 font-mono">{kw.keyword}</td>
                <td className="p-2 text-right font-mono">{kw.n}</td>
                <td className="p-2 text-right font-mono">{kw.f}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
