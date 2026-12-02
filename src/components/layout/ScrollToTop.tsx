import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scroll to the top of the page on every client-side route change.
 * If the URL has a hash (e.g. /treatments#hormone), scroll to that section instead.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      let tries = 0
      const tryScroll = () => {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else if (tries++ < 20) {
          window.setTimeout(tryScroll, 50)
        }
      }
      tryScroll()
      return
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
