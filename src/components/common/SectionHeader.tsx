import { cn } from '../../utils/cn'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  highlight?: string
  description: string
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeader({
  eyebrow,
  title,
  highlight,
  description,
  align = 'center',
  className,
}: SectionHeaderProps) {
  const isCentered = align === 'center'

  return (
    <div
      className={cn(
        'max-w-3xl',
        isCentered ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      <div
        className={cn(
          'inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-orange-300 uppercase',
          isCentered && 'mx-auto'
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-orange-400 to-pink-500" />
        {eyebrow}
      </div>

      <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.14]">
        {title}{' '}
        {highlight ? <span className="gradient-text-brand">{highlight}</span> : null}
      </h2>

      <p className="mt-4 text-base leading-relaxed text-slate-300/90 sm:text-lg">
        {description}
      </p>
    </div>
  )
}
