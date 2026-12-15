import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import {
  SELF_MANAGED_PATHS,
  SITE_URL,
  SPANISH_SITE_URL,
  canonicalUrl,
  getJsonLd,
  getPageMeta,
  normalizePath,
} from '../../lib/seo'

/** Create or update a <meta> / <link> tag in <head>, identified by a selector. */
function upsert(selector: string, create: () => HTMLElement, attrs: Record<string, string>) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
}

function meta(attr: 'name' | 'property', key: string, content: string) {
  upsert(`meta[${attr}="${key}"]`, () => {
    const m = document.createElement('meta')
    m.setAttribute(attr, key)
    return m
  }, { content })
}

function link(rel: string, href: string, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`
  upsert(sel, () => {
    const l = document.createElement('link')
    l.setAttribute('rel', rel)
    if (hreflang) l.setAttribute('hreflang', hreflang)
    return l
  }, { href })
}

/**
 * Sets the page title, description, canonical URL, social tags, hreflang links (once the
 * Spanish site is connected) and JSON-LD for the current route. Runs in the browser and
 * during the build-time pre-render, so search engines get the tags in the HTML.
 */
export function SeoHead() {
  const { pathname } = useLocation()

  useEffect(() => {
    const p = normalizePath(pathname)
    if (SELF_MANAGED_PATHS.some((prefix) => p.startsWith(prefix))) return

    const m = getPageMeta(p)
    // On the Spanish address (served by Weglot) the page is its own canonical, not www.
    const onSpanish =
      !!SPANISH_SITE_URL &&
      typeof window !== 'undefined' &&
      window.location.hostname === new URL(SPANISH_SITE_URL).hostname
    const enUrl = canonicalUrl(p)
    const url = onSpanish ? canonicalUrl(p, SPANISH_SITE_URL) : enUrl
    document.title = m.title
    meta('name', 'description', m.description)
    link('canonical', url)

    meta('property', 'og:type', m.treatment ? 'article' : 'website')
    meta('property', 'og:site_name', 'BudgeRx')
    meta('property', 'og:title', m.title)
    meta('property', 'og:description', m.description)
    meta('property', 'og:url', url)
    meta('property', 'og:image', `${SITE_URL}/img/hero-poster.jpg`)
    meta('name', 'twitter:card', 'summary_large_image')

    if (SPANISH_SITE_URL) {
      link('alternate', enUrl, 'en')
      link('alternate', canonicalUrl(p, SPANISH_SITE_URL), 'es-419')
      link('alternate', enUrl, 'x-default')
    }

    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove())
    for (const block of getJsonLd(p, m)) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.setAttribute('data-seo-jsonld', '')
      s.textContent = JSON.stringify(block)
      document.head.appendChild(s)
    }
  }, [pathname])

  return null
}
