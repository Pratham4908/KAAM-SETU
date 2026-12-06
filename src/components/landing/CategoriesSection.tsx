import { ArrowUpRight } from 'lucide-react'
import { SAMPLE_WORKERS, WORKER_CATEGORIES } from '../../data/sampleLandingData'
import type { TradeCategoryId } from '../../types'
import { cn } from '../../utils/cn'
import { SectionHeader } from '../common/SectionHeader'
import { TradeIcon } from '../common/TradeIcon'

interface CategoriesSectionProps {
  selectedCategory: TradeCategoryId
  onSelectCategory: (categoryId: Exclude<TradeCategoryId, 'all'>) => void
}

export function CategoriesSection({
  selectedCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  const getSampleCount = (categoryId: Exclude<TradeCategoryId, 'all'>) =>
    SAMPLE_WORKERS.filter((worker) => worker.categoryId === categoryId).length

  return (
    <section
      id="categories"
      className="scroll-mt-20 border-b border-white/10 bg-[#070D1D] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Worker Categories"
          title="Skilled Trades Across"
          highlight="Every Indian City"
          description="From bijli mistris and rajmistris to solar rooftop specialists—select any trade below to filter our sample worker showcase."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WORKER_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id
            const sampleCount = getSampleCount(category.id)

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                aria-pressed={isSelected}
                className={cn(
                  'group flex h-full cursor-pointer flex-col rounded-2xl border p-5 text-left transition-all duration-200',
                  isSelected
                    ? 'border-orange-500/60 bg-[#121F3D] shadow-lg shadow-orange-500/15'
                    : 'border-white/10 bg-[#0B1429]/85 hover:-translate-y-1 hover:border-orange-500/35 hover:bg-[#101C37]'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${category.accentFrom}25, ${category.accentTo}25)`,
                    }}
                  >
                    <TradeIcon
                      icon={category.icon}
                      className="h-6 w-6 text-orange-400 transition-transform duration-200 group-hover:scale-110"
                    />
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                    {category.regionalLabel}
                  </span>
                </div>

                <h3 className="font-display mt-5 flex items-center justify-between text-lg font-bold text-white">
                  <span>{category.name}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-400"
                    aria-hidden="true"
                  />
                </h3>

                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {category.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.popularSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                  <span className="font-semibold text-orange-300">
                    {category.typicalRateRange}
                  </span>
                  <span className="text-slate-400">
                    {sampleCount > 0 ? `${sampleCount} sample profile` : 'Filter empty demo'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
