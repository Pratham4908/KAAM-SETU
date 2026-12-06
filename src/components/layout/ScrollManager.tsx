import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Ensures hash links scroll smoothly to matching section IDs across route transitions,
 * and non-hash route transitions start cleanly at the top of the page.
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '')
      const scrollToTarget = () => {
        const element = document.getElementById(targetId)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }

      // Defer one animation frame so home sections exist after a route switch.
      const frame = requestAnimationFrame(scrollToTarget)
      return () => cancelAnimationFrame(frame)
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, hash])

  return null
}
