import { useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  GitBranch,
  Layers,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import {
  CORE_FEATURES,
  ROADMAP,
  SAMPLE_ANALYSES,
  TAXONOMY,
} from './data/blueprint'

const TONE_STYLES = {
  positive: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
  accent: 'bg-teal-50 text-teal-800 border-teal-200',
  mixed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  neutral: 'bg-stone-100 text-stone-700 border-stone-200',
}

function HighlightedText({ text, phrase }) {
  if (!phrase || !text.includes(phrase)) {
    return <span>{text}</span>
  }
  const [before, after] = text.split(phrase)
  return (
    <span>
      {before}
      <mark className="rounded bg-amber-200/70 px-1 py-0.5 text-stone-900">
        {phrase}
      </mark>
      {after}
    </span>
  )
}

function App() {
  const [selectedSampleId, setSelectedSampleId] = useState(SAMPLE_ANALYSES[0].id)
  const [activeTab, setActiveTab] = useState('taxonomy')

  const activeSample =
    SAMPLE_ANALYSES.find((item) => item.id === selectedSampleId) ||
    SAMPLE_ANALYSES[0]

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900">
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f4c5c] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-stone-900">
                Pragmatic &amp; Sentiment Text Analyzer
              </p>
              <p className="text-xs text-stone-500">
                Repository Sementara · Blueprint Riset Ilmu Komunikasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 font-medium text-teal-800">
              <GitBranch className="h-3.5 w-3.5" />
              Scaffold React + Vite
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-6 py-10">
        <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0f4c5c]">
              Project Blueprint · Bahasa Indonesia
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Deteksi Sentimen, Kesantunan, &amp; Gaya Bahasa Pragmatik untuk Riset Ilkom
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-stone-600">
              Dirancang untuk dosen dan mahasiswa Ilmu Komunikasi—mencakup riset
              Public Relations, Media Sosial, Jurnalistik, dan Komunikasi
              Digital. Repo ini menjadi fondasi frontend sementara sambil
              menunggu penetapan nama resmi dan arahan pengembangan lanjutan.
            </p>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                  <Layers className="h-4 w-4 text-[#0f4c5c]" />
                  Frontend &amp; Backend
                </div>
                <p className="mt-1.5 text-sm font-medium text-stone-900">
                  React + Tailwind CSS · Python FastAPI
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                  <Database className="h-4 w-4 text-[#0f4c5c]" />
                  AI Engine &amp; Database
                </div>
                <p className="mt-1.5 text-sm font-medium text-stone-900">
                  LLM Structured JSON · PostgreSQL / MySQL
                </p>
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  Simulasi Output Single Analyzer (XAI)
                </h2>
                <p className="text-xs text-stone-500">
                  Data contoh statis sebelum integrasi endpoint /analyze
                </p>
              </div>
              <span className="rounded-md bg-stone-100 px-2 py-1 font-mono text-xs font-medium text-stone-700">
                {(activeSample.confidence * 100).toFixed(0)}% conf
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {SAMPLE_ANALYSES.map((sample) => {
                const isSelected = sample.id === activeSample.id
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSampleId(sample.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0f4c5c] text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {sample.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 rounded-xl border border-stone-200 bg-[#faf9f6] p-4 text-sm leading-relaxed text-stone-800">
              “
              <HighlightedText
                text={activeSample.text}
                phrase={activeSample.triggerPhrase}
              />
              ”
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-stone-200 p-2.5">
                <dt className="text-stone-500">Level 1</dt>
                <dd className="mt-1 font-semibold text-stone-900">
                  {activeSample.level1}
                </dd>
              </div>
              <div className="rounded-lg border border-stone-200 p-2.5">
                <dt className="text-stone-500">Level 2</dt>
                <dd className="mt-1 font-semibold text-stone-900">
                  {activeSample.level2}
                </dd>
              </div>
              <div className="rounded-lg border border-stone-200 p-2.5">
                <dt className="text-stone-500">Level 3</dt>
                <dd className="mt-1 font-semibold text-stone-900">
                  {activeSample.level3}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-lg bg-stone-50 p-3 text-xs leading-relaxed text-stone-600">
              <span className="font-semibold text-stone-800">Penalaran XAI: </span>
              {activeSample.reasoning}
            </div>
          </aside>
        </section>

        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-3">
            <div className="flex gap-2">
              {[
                { id: 'taxonomy', label: 'Taksonomi 3 Level', icon: BookOpen },
                { id: 'features', label: 'Fitur Inti', icon: FileSpreadsheet },
                { id: 'roadmap', label: 'Roadmap 3 Fase', icon: CheckCircle2 },
              ].map((tab) => {
                const Icon = tab.icon
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0f4c5c] text-white'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-stone-500">
              Pegangan stakeholder &amp; acuan pengembangan bertahap
            </p>
          </div>

          {activeTab === 'taxonomy' && (
            <div className="grid gap-6 lg:grid-cols-3">
              {TAXONOMY.map((group) => (
                <article
                  key={group.level}
                  className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0f4c5c]">
                      {group.level}
                    </span>
                    {group.level === 'Level 3' && (
                      <ShieldAlert className="h-4 w-4 text-rose-600" />
                    )}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-stone-900">
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500">{group.subtitle}</p>

                  <ul className="mt-4 space-y-2.5">
                    {group.items.map((item) => (
                      <li
                        key={item.label}
                        className="rounded-xl border border-stone-100 bg-stone-50/70 p-3"
                      >
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${
                            TONE_STYLES[item.tone] || TONE_STYLES.neutral
                          }`}
                        >
                          {item.label}
                        </span>
                        {item.note && (
                          <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                            {item.note}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'features' && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {CORE_FEATURES.map((feature) => (
                <article
                  key={feature.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5"
                >
                  <span className="inline-block rounded-md bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
                    {feature.status}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-stone-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="grid gap-5 lg:grid-cols-3">
              {ROADMAP.map((stage) => (
                <article
                  key={stage.phase}
                  className="rounded-2xl border border-stone-200 bg-white p-5"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#0f4c5c]">
                    {stage.phase}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-stone-900">
                    {stage.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-stone-500">
                    {stage.focus}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-stone-600">
                    {stage.deliverables.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0f4c5c]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-5 text-xs text-stone-500">
          <span>Pragmatic &amp; Sentiment Text Analyzer · Temporary Public Repository</span>
          <span>React + Vite + Tailwind CSS</span>
        </div>
      </footer>
    </div>
  )
}

export default App
