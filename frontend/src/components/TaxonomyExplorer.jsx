import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Sparkles } from 'lucide-react'

const EXPLORER_ITEMS = [
  {
    code: 1,
    main: 'Kesopanan',
    name: 'Kesopanan positif',
    color: '#00FFA3',
    description:
      'Tuturan ramah, apresiasi tulus, dukungan, solidaritas, atau kedekatan sosial yang memperkuat hubungan antarpihak.',
    example: 'Terima kasih banyak atas penjelasannya, sangat membantu tim kami!',
    trigger: 'Terima kasih banyak',
  },
  {
    code: 2,
    main: 'Kesopanan',
    name: 'Kesopanan negatif',
    color: '#00F0FF',
    description:
      'Tuturan formal, penghormatan, permohonan maaf, dan strategi mitigasi/hedging untuk menjaga ruang otonomi lawan tutur.',
    example: 'Mohon maaf sebelumnya, izin menyampaikan masukan terkait jadwal rapat.',
    trigger: 'Mohon maaf sebelumnya',
  },
  {
    code: 3,
    main: 'Ketidaksopanan',
    name: 'Sarkastik',
    color: '#FFB800',
    description:
      'Sindiran tajam yang membalikkan makna literal untuk mencemooh atau merendahkan pihak tertentu secara tidak langsung.',
    example: 'Wah hebat banget ya, baru datang pas semua kerjaan udah beres.',
    trigger: 'hebat banget ya',
  },
  {
    code: 4,
    main: 'Ketidaksopanan',
    name: 'Menghina',
    color: '#FF2A6D',
    description:
      'Serangan personal, makian eksplisit, atau pelabelan yang merendahkan martabat individu maupun kelompok.',
    example: 'Bikin aturan kok kayak orang gak punya otak sama sekali.',
    trigger: 'gak punya otak',
  },
  {
    code: 5,
    main: 'Ketidaksopanan',
    name: 'Ironi',
    color: '#F97316',
    description:
      'Kontras antara ekspektasi atau pernyataan literal dengan realitas situasional yang bernada menyindir atau kecewa.',
    example: 'Katanya layanan prioritas 24 jam, tapi tiket bantuan dibalas minggu depan.',
    trigger: 'layanan prioritas 24 jam',
  },
  {
    code: 6,
    main: 'Ketidaksopanan',
    name: 'Memarahi',
    color: '#EF4444',
    description:
      'Luapan kemarahan langsung, bentakan, nada perintah kasar, atau ekspresi emosi agresif secara terang-terangan.',
    example: 'DIAM KAMU! Jangan ikut campur kalau tidak paham masalahnya!',
    trigger: 'DIAM KAMU!',
  },
  {
    code: 7,
    main: 'Ketidaksopanan',
    name: 'Teguran',
    color: '#EAB308',
    description:
      'Peringatan atau koreksi langsung bernada tegas/keras terhadap sikap atau tindakan yang dinilai keliru.',
    example: 'Tolong jaga sikap dan jangan asal menyebar informasi tanpa verifikasi.',
    trigger: 'Tolong jaga sikap',
  },
  {
    code: 8,
    main: 'Ketidaksopanan',
    name: 'Kritik berlebihan',
    color: '#FB7185',
    description:
      'Kritik ekstrem yang menghakimi secara tidak proporsional atau menyudutkan tanpa memberikan solusi konstruktif.',
    example: 'Semua program kalian gagal total dan sama sekali tidak berguna bagi publik.',
    trigger: 'gagal total',
  },
  {
    code: 9,
    main: 'Ketidaksopanan',
    name: 'Provokatif',
    color: '#F43F5E',
    description:
      'Ujaran pancingan, hasutan, atau tantangan yang sengaja memicu emosi, konflik, maupun perdebatan panas.',
    example: 'Ayo boikot aja sekalian, lihat siapa yang berani membela kebijakan ini!',
    trigger: 'Ayo boikot aja',
  },
  {
    code: 10,
    main: 'Ketidaksopanan',
    name: 'Keluhan/emosional',
    color: '#A855F7',
    description:
      'Luapan frustrasi, kekecewaan berat, atau keluhan emosional negatif yang diekspresikan secara impulsif.',
    example: 'Capek banget nunggu sistem error dari pagi gak kelar-kelar anjir.',
    trigger: 'Capek banget',
  },
  {
    code: 11,
    main: 'Ketidaksopanan',
    name: 'Bahasa berulang',
    color: '#EC4899',
    description:
      'Pengulangan kata, pemanjangan huruf, atau tanda baca beruntun sebagai penekanan paralinguistik yang mengganggu.',
    example: 'WOY WOY WOY BACA DONG PENGUMUMANNYA PARAHHHH!!!',
    trigger: 'WOY WOY WOY',
  },
]

function HighlightTrigger({ text, trigger, color }) {
  const idx = text.toLowerCase().indexOf(trigger.toLowerCase())
  if (idx === -1) return <span>{text}</span>

  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + trigger.length)
  const after = text.slice(idx + trigger.length)

  return (
    <>
      <span>{before}</span>
      <mark
        className="rounded px-1.5 py-0.5 font-semibold"
        style={{
          backgroundColor: `${color}24`,
          color,
          boxShadow: `inset 0 -1px 0 ${color}80`,
        }}
      >
        {match}
      </mark>
      <span>{after}</span>
    </>
  )
}

export default function TaxonomyExplorer() {
  const [filter, setFilter] = useState('all') // 'all' | 'Kesopanan' | 'Ketidaksopanan'
  const [activeCode, setActiveCode] = useState(3)

  const visibleItems = EXPLORER_ITEMS.filter((item) =>
    filter === 'all' ? true : item.main === filter,
  )

  const activeItem =
    visibleItems.find((i) => i.code === activeCode) ?? visibleItems[0] ?? EXPLORER_ITEMS[0]

  return (
    <section id="taksonomi" className="scroll-mt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          {/* Header + Filter Tabs */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-white/10">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-widest text-sky-600 uppercase dark:text-[#00F0FF]">
                <Sparkles className="h-3.5 w-3.5" />
                INTERACTIVE 11-CATEGORY EXPLORER
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Taksonomi Resmi Ilmu Komunikasi Telkom University
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-[#030712]/80">
              {[
                { id: 'all', label: 'Semua (11)' },
                { id: 'Kesopanan', label: 'Kesopanan (1–2)' },
                { id: 'Ketidaksopanan', label: 'Ketidaksopanan (3–11)' },
              ].map((tab) => {
                const isSelected = filter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFilter(tab.id)
                      const nextList = EXPLORER_ITEMS.filter((i) =>
                        tab.id === 'all' ? true : i.main === tab.id,
                      )
                      if (nextList.length && !nextList.some((i) => i.code === activeCode)) {
                        setActiveCode(nextList[0].code)
                      }
                    }}
                    className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                      isSelected
                        ? 'bg-white text-sky-700 shadow-sm dark:bg-[#00F0FF]/15 dark:text-[#00F0FF]'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Explorer Body: Left Pills + Right Dynamic Preview */}
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left Pill Selector */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-7">
              {visibleItems.map((cat) => {
                const isActive = cat.code === activeItem.code
                return (
                  <button
                    key={cat.code}
                    type="button"
                    onClick={() => setActiveCode(cat.code)}
                    onMouseEnter={() => setActiveCode(cat.code)}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                      isActive
                        ? 'border-sky-400 bg-sky-50/90 shadow-sm dark:border-[#00F0FF]/55 dark:bg-[#00F0FF]/12'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/10 dark:bg-[#030712]/65 dark:hover:border-white/20'
                    }`}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
                      style={{
                        backgroundColor: `${cat.color}1C`,
                        color: cat.color,
                        border: `1px solid ${cat.color}45`,
                      }}
                    >
                      {String(cat.code).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {cat.name}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {cat.main}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Right Dynamic Preview Panel */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-100/90 p-6 dark:border-white/10 dark:bg-[#030712]/80"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs font-bold"
                        style={{
                          backgroundColor: `${activeItem.color}1C`,
                          color: activeItem.color,
                          border: `1px solid ${activeItem.color}55`,
                        }}
                      >
                        KODE {String(activeItem.code).padStart(2, '0')}
                      </span>

                      <span className="rounded-full border border-slate-300 bg-white px-3 py-1 font-mono text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {activeItem.main}
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                      {activeItem.name}
                    </h3>

                    <div className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-[#00F0FF]" />
                      <p>{activeItem.description}</p>
                    </div>
                  </div>

                  {/* Highlighted Real Example */}
                  <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/60 dark:bg-slate-900/75">
                    <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-sky-700 uppercase dark:text-[#00F0FF]">
                      Contoh Kalimat Nyata
                    </div>
                    <p className="text-sm leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                      &ldquo;
                      <HighlightTrigger
                        text={activeItem.example}
                        trigger={activeItem.trigger}
                        color={activeItem.color}
                      />
                      &rdquo;
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
