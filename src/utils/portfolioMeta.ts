import type { PortfolioHighlight } from '../types'

const META_MARKER = '\n<!--KS_MEDIA:'
const META_END = '-->'

export interface PortfolioMediaMeta {
  workCategory?: string
  beforePhotoUrl?: string
  afterPhotoUrl?: string
  videoUrl?: string
}

/**
 * Encodes optional rich portfolio showcase metadata cleanly into summary text
 * so Before/After images, work categories, and video links persist even before
 * optional DDL columns are added, while stripping cleanly for display.
 */
export function encodePortfolioSummary(
  cleanSummary: string,
  meta: PortfolioMediaMeta
): string {
  const trimmed = cleanSummary.trim()
  const compact: PortfolioMediaMeta = {}
  if (meta.workCategory?.trim()) compact.workCategory = meta.workCategory.trim()
  if (meta.beforePhotoUrl?.trim()) compact.beforePhotoUrl = meta.beforePhotoUrl.trim()
  if (meta.afterPhotoUrl?.trim()) compact.afterPhotoUrl = meta.afterPhotoUrl.trim()
  if (meta.videoUrl?.trim()) compact.videoUrl = meta.videoUrl.trim()

  if (Object.keys(compact).length === 0) {
    return trimmed
  }
  return `${trimmed}${META_MARKER}${JSON.stringify(compact)}${META_END}`
}

export function decodePortfolioItem(raw: {
  id?: string
  title: string
  location: string
  duration: string
  summary: string
  createdAt?: string
  work_category?: string | null
  before_photo_url?: string | null
  after_photo_url?: string | null
  video_url?: string | null
}): PortfolioHighlight {
  const markerIdx = raw.summary.indexOf(META_MARKER)
  let cleanSummary = raw.summary
  let parsedMeta: PortfolioMediaMeta = {}

  if (markerIdx !== -1) {
    cleanSummary = raw.summary.slice(0, markerIdx).trim()
    const endIdx = raw.summary.indexOf(META_END, markerIdx + META_MARKER.length)
    if (endIdx !== -1) {
      const jsonStr = raw.summary.slice(markerIdx + META_MARKER.length, endIdx)
      try {
        parsedMeta = JSON.parse(jsonStr) as PortfolioMediaMeta
      } catch {
        parsedMeta = {}
      }
    }
  }

  return {
    id: raw.id,
    title: raw.title,
    location: raw.location,
    duration: raw.duration,
    summary: cleanSummary,
    createdAt: raw.createdAt,
    workCategory: raw.work_category ?? parsedMeta.workCategory,
    beforePhotoUrl: raw.before_photo_url ?? parsedMeta.beforePhotoUrl,
    afterPhotoUrl: raw.after_photo_url ?? parsedMeta.afterPhotoUrl,
    videoUrl: raw.video_url ?? parsedMeta.videoUrl,
  }
}
