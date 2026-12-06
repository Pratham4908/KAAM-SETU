import { Info } from 'lucide-react'
import { cn } from '../../utils/cn'

interface DemoModeBannerProps {
  title?: string
  description: string
  className?: string
}

/**
 * Clearly marks Milestone 2 localStorage authentication and profiles as demo-only.
 */
export function DemoModeBanner({
  title = 'Demo Mode · Local Browser Storage',
  description,
  className,
}: DemoModeBannerProps) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100 sm:text-sm',
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
      <div>
        <span className="font-semibold text-amber-200">{title}: </span>
        <span className="text-amber-100/90">{description}</span>
      </div>
    </div>
  )
}
