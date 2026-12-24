import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

declare global {
  interface Window {
    tlq?: (...args: unknown[]) => void
  }
}

/**
 * Tracklution PageView for in-app navigation. The first page view is sent by the
 * snippet in index.html; this sends one more each time the route changes.
 */
export function TracklutionPageView() {
  const { pathname } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    window.tlq?.('track', 'PageView')
  }, [pathname])

  return null
}
