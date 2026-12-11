import { AlertTriangle, Cpu, FileText, ShieldCheck } from 'lucide-react'
import { AnimatedCounter } from '../motion/MotionPrimitives.jsx'

export default function KpiSummaryRow({ results }) {
  const total = results.length

  const politeCount = results.filter(
    (item) => item.category_code === 1 || item.category_code === 2,
  ).length
  const impoliteCount = total - politeCount

  const politePercent = total > 0 ? Math.round((politeCount / total) * 100) : 0
  const impolitePercent = total > 0 ? Math.round((impoliteCount / total) * 100) : 0

  const datasetCount = results.filter((item) => item.detection_source === 'dataset').length
  const aiLearnedCount = total - datasetCount
  const datasetPercent = total > 0 ? Math.round((datasetCount / total) * 100) : 0

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* KPI 1: Total Data */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Total Data
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#00F0FF]/25 bg-[#00F0FF]/10 text-[#00F0FF]">
            <FileText className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 font-mono text-3xl font-bold text-white">
          <AnimatedCounter value={total} />
        </div>
        <p className="mt-1 text-xs text-slate-400">
          {total > 0 ? 'Korpus terklasifikasi (Kode 1–11)' : 'Menunggu input teks / CSV'}
        </p>
      </div>

      {/* KPI 2: % Kesopanan (Kode 1-2) */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            % Kesopanan (1–2)
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#00FFA3]/25 bg-[#00FFA3]/10 text-[#00FFA3]">
            <ShieldCheck className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 font-mono text-3xl font-bold text-[#00FFA3]">
          <AnimatedCounter value={politePercent} suffix="%" />
        </div>
        <p className="mt-1 font-mono text-xs text-slate-400">
          {politeCount} data (Positif &amp; Negatif)
        </p>
      </div>

      {/* KPI 3: % Ketidaksopanan (Kode 3-11) */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            % Ketidaksopanan (3–11)
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FF2A6D]/30 bg-[#FF2A6D]/10 text-[#FF2A6D]">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 font-mono text-3xl font-bold text-[#FF2A6D]">
          <AnimatedCounter value={impolitePercent} suffix="%" />
        </div>
        <p className="mt-1 font-mono text-xs text-slate-400">
          {impoliteCount} data (Sarkastik s/d Berulang)
        </p>
      </div>

      {/* KPI 4: Rasio Deteksi (Dataset vs AI Learned) */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Dataset vs AI Learned
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#7C3AED]/35 bg-[#7C3AED]/15 text-violet-300">
            <Cpu className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2 font-mono text-3xl font-bold">
          <span className="text-[#00F0FF]">
            <AnimatedCounter value={datasetCount} />
          </span>
          <span className="text-base font-normal text-slate-500">/</span>
          <span className="text-[#A855F7]">
            <AnimatedCounter value={aiLearnedCount} />
          </span>
        </div>
        <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-[#00F0FF] transition-all duration-500"
            style={{ width: total > 0 ? `${datasetPercent}%` : '0%' }}
          />
          <div
            className="h-full bg-[#7C3AED] transition-all duration-500"
            style={{ width: total > 0 ? `${100 - datasetPercent}%` : '0%' }}
          />
        </div>
      </div>
    </section>
  )
}
