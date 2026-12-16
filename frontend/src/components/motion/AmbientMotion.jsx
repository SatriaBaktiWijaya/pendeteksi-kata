import { useTheme } from '../../context/ThemeContext.jsx'
import { TAXONOMY_11, getThemeCategoryColor } from '../../data/samples.js'

export function AmbientAuroraBackground() {
  return null
}

export function TaxonomyMarqueeStrip() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const doubled = [...TAXONOMY_11, ...TAXONOMY_11]

  return (
    <section
      aria-label="11 Kategori Resmi Taksonomi Telkom University"
      className="relative bg-transparent py-6"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="marquee-mask overflow-hidden py-1">
          <div className="marquee-track gap-3">
            {doubled.map((cat, idx) => {
              const dotColor = getThemeCategoryColor(cat, isDark)
              return (
                <div
                  key={`${cat.code}-${idx}`}
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2 transition hover:border-[#3B5BFF] dark:border-white/15 dark:bg-[#1C254A] dark:hover:border-[#1CE3C8]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span className="allo-tnum text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
                    {String(cat.code).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-semibold whitespace-nowrap text-[#1A2347] dark:text-[#F7FCFF]">
                    {cat.category_name}
                  </span>
                  <span className="rounded-md bg-[#EEF6FB] px-1.5 py-0.5 text-xs font-medium text-[#4B587C] dark:bg-[#232E59] dark:text-[#B8C5E6]">
                    {cat.main_category}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
