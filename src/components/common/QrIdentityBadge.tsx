import { useMemo } from 'react'
import { cn } from '../../utils/cn'
import { buildRealQrMatrix } from '../../utils/qrPattern'

interface QrIdentityBadgeProps {
  kaamId: string
  profilePath?: string
  size?: 'sm' | 'md'
  className?: string
}

/**
 * Renders a scannable ISO QR code linking directly to a worker's digital KAAM-ID profile.
 */
export function QrIdentityBadge({
  kaamId,
  profilePath,
  size = 'sm',
  className,
}: QrIdentityBadgeProps) {
  const qrPayload = useMemo(() => {
    if (profilePath) {
      const origin =
        typeof window !== 'undefined' && window.location?.origin
          ? window.location.origin
          : 'https://kaam-setu.in'
      return `${origin}${profilePath.startsWith('/') ? profilePath : `/${profilePath}`}`
    }
    return `KAAM-SETU:${kaamId}`
  }, [kaamId, profilePath])

  const matrix = useMemo(() => buildRealQrMatrix(qrPayload), [qrPayload])
  const boxClass = size === 'sm' ? 'h-16 w-16 p-1.5' : 'h-24 w-24 p-2'

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center rounded-xl border border-white/15 bg-white shadow-md',
        boxClass,
        className
      )}
      aria-label={`Scannable QR code for ${kaamId}`}
    >
      <svg
        viewBox={`0 0 ${matrix.length} ${matrix.length}`}
        className="h-full w-full"
        shapeRendering="crispEdges"
        role="img"
        aria-hidden="true"
      >
        <rect width={matrix.length} height={matrix.length} fill="#FFFFFF" />
        {matrix.map((row, rIdx) =>
          row.map((filled, cIdx) =>
            filled ? (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx}
                y={rIdx}
                width={1}
                height={1}
                fill="#0A1224"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  )
}
