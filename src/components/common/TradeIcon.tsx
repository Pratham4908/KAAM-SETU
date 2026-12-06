import {
  BrickWall,
  Droplets,
  Flame,
  Hammer,
  LayoutGrid,
  Paintbrush,
  Sun,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { TradeIconKey } from '../../types'

const ICON_MAP: Record<TradeIconKey, LucideIcon> = {
  zap: Zap,
  droplets: Droplets,
  bricks: BrickWall,
  hammer: Hammer,
  paintbrush: Paintbrush,
  sun: Sun,
  flame: Flame,
  grid: LayoutGrid,
}

interface TradeIconProps {
  icon: TradeIconKey
  className?: string
}

export function TradeIcon({ icon, className }: TradeIconProps) {
  const IconComponent = ICON_MAP[icon]
  return <IconComponent className={className} aria-hidden="true" />
}
