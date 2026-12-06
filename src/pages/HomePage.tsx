import { useState } from 'react'
import { CategoriesSection } from '../components/landing/CategoriesSection'
import { CtaSection } from '../components/landing/CtaSection'
import { FeaturedWorkersSection } from '../components/landing/FeaturedWorkersSection'
import { HeroSection } from '../components/landing/HeroSection'
import { HowItWorksSection } from '../components/landing/HowItWorksSection'
import { WorkerPreviewModal } from '../components/landing/WorkerPreviewModal'
import type { TradeCategoryId, WorkerProfile } from '../types'

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<TradeCategoryId>('all')
  const [inspectedWorker, setInspectedWorker] = useState<WorkerProfile | null>(null)

  const handleCategorySelect = (categoryId: Exclude<TradeCategoryId, 'all'>) => {
    setSelectedCategory((prev) => (prev === categoryId ? 'all' : categoryId))
    const featuredSection = document.getElementById('featured-workers')
    if (featuredSection) {
      featuredSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <HeroSection onInspectWorker={setInspectedWorker} />

      <CategoriesSection
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
      />

      <HowItWorksSection />

      <FeaturedWorkersSection
        selectedCategory={selectedCategory}
        onChangeCategory={setSelectedCategory}
        onSelectWorker={setInspectedWorker}
      />

      <CtaSection />

      <WorkerPreviewModal
        worker={inspectedWorker}
        onClose={() => setInspectedWorker(null)}
      />
    </>
  )
}
