import { cn } from '../../utils/cn'

interface BrandLogoProps {
  showTagline?: boolean
  size?: 'sm' | 'md'
  className?: string
}

/**
 * Custom geometric bridge emblem ("Setu") and KAAM-SETU wordmark.
 */
export function BrandLogo({ showTagline = false, size = 'md', className }: BrandLogoProps) {
  const iconBoxSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10'
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl'

  return (
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      <span
        className={cn(
          'relative flex shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0D1730] shadow-lg shadow-orange-500/10',
          iconBoxSize
        )}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="h-6 w-6"
        >
          <defs>
            <linearGradient id="kaamSetuBridgeGrad" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF8A4C" />
              <stop offset="55%" stopColor="#FF6B2B" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <path
            d="M7 27C7 20.373 12.82 15 20 15C27.18 15 33 20.373 33 27"
            stroke="url(#kaamSetuBridgeGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M6 28.5H34"
            stroke="#F8FAFC"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="20" cy="9.5" r="2.75" fill="url(#kaamSetuBridgeGrad)" />
          <path
            d="M13.5 28.5V21M20 28.5V16.5M26.5 28.5V21"
            stroke="#CBD5E1"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('font-display font-extrabold tracking-tight text-white', titleSize)}>
          KAAM<span className="gradient-text-brand">-SETU</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[10px] font-medium tracking-wide text-slate-400">
            Har Hunar Ki Pehchaan
          </span>
        )}
      </span>
    </span>
  )
}
