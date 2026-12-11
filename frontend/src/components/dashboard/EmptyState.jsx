import { ArrowUp, Radar, Sparkles } from 'lucide-react'

export default function EmptyState({ onLoadFiveSamples, onFocusInput }) {
  return (
    <section className="glass-panel relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-10 sm:py-16">
      {/* Ambient radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(0, 240, 255, 0.14), transparent 55%), radial-gradient(circle at 50% 80%, rgba(124, 58, 237, 0.16), transparent 55%)',
        }}
      />

      <div className="relative mx-auto max-w-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00F0FF]/35 bg-[#030712]/80 shadow-[0_0_32px_rgba(0,240,255,0.2)]">
          <Radar className="h-8 w-8 text-[#00F0FF]" />
        </div>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#00F0FF]/20 bg-[#030712]/80 px-3.5 py-1 font-mono text-[11px] text-[#00F0FF]">
          READY FOR PRAGMATIC INFERENCE
        </div>

        <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Belum Ada Data Teks yang Dianalisis
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
          Masukkan komentar Bahasa Indonesia pada panel{' '}
          <span className="font-medium text-slate-200">Live Text / Paste</span> di atas, atau muat
          5 sampel komentar acak untuk melihat pemetaan 4 Kuadran Pragmatik, distribusi gaya
          bahasa, dan penalaran Explainable AI secara real-time.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onLoadFiveSamples}
            className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-slate-950 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            Muat 5 Komentar Acak
          </button>

          <button
            type="button"
            onClick={onFocusInput}
            className="inline-flex items-center gap-2 rounded-xl border border-[#00F0FF]/25 bg-[#030712]/70 px-5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#00F0FF]/50 hover:text-[#00F0FF] sm:text-sm"
          >
            <ArrowUp className="h-4 w-4" />
            Mulai Ketik Manual
          </button>
        </div>
      </div>
    </section>
  )
}
