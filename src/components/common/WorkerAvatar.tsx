import { cn } from '../../utils/cn'

interface WorkerAvatarProps {
  name: string
  initials: string
  gradient?: string
  photoDataUrl?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE_CLASSES = {
  sm: 'h-12 w-12 text-sm rounded-xl',
  md: 'h-14 w-14 text-base rounded-2xl',
  lg: 'h-20 w-20 text-2xl rounded-2xl',
} as const

export function WorkerAvatar({
  name,
  initials,
  gradient = 'from-orange-500 via-rose-500 to-pink-600',
  photoDataUrl,
  size = 'md',
  className,
}: WorkerAvatarProps) {
  if (photoDataUrl) {
    return (
      <img
        src={photoDataUrl}
        alt={`${name} profile photograph`}
        className={cn(
          'shrink-0 border border-white/15 object-cover shadow-lg',
          SIZE_CLASSES[size],
          className
        )}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center bg-gradient-to-br font-extrabold text-white shadow-lg',
        gradient,
        SIZE_CLASSES[size],
        className
      )}
    >
      {initials}
    </div>
  )
}
