import { useMemo } from 'react'
import { buildSampleQrMatrix } from '../../utils/qrPattern'
import { cn } from '../../utils/cn'

interface QrIdentityBadgeProps {
  kaamId: string
  size?: 'sm' | 'md'
  className?: string
}

/**
 * Deterministic visual QR-style badge used for Milestone 1 sample KAAM-ID cards.
 */
export function QrIdentityBadge({ kaamId, size = 'sm', className }: QrIdentityBadgeProps) {
  const matrix = useMemo(() => buildSampleQrMatrix(kaamId), [kaamId])
  const boxClass = size === 'sm' ? 'h-16 w-16 p-1.5' : 'h-24 w-24 p-2'

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center rounded-xl border border-white/15 bg-white shadow-md',
        boxClass,
        className
      )}
      aria-label={`Sample QR identity matrix for ${kaamId}`}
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
