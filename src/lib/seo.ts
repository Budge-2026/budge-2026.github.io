import { BRAND_NAME, PLACEHOLDERS, TREATMENTS, type Treatment } from '../constants/brand'

/** Live site address (no trailing slash). */
export const SITE_URL = 'https://www.budgerx.com'

/**
 * Spanish site address served by Weglot (Latin American Spanish, CNAME in Cloudflare).
 * Every page gets hreflang links (en / es-419 / x-default) and the sitemap lists both
 * languages. Leave empty to turn this off.
 */
export const SPANISH_SITE_URL = 'https://esla.budgerx.com'

export type PageMeta = {
  title: string
  description: string
  /** Extra JSON-LD blocks for this page. */
  jsonLd?: Record<string, unknown>[]
  /** Treatment shown on this page, if any. */
  treatment?: Treatment
}

const DEFAULT_DESCRIPTION =
  'BudgeRx — Better Medicine. Better Living. Premium telehealth for metabolic health, recovery, and longevity. Clinician-guided care delivered discreetly to your door.'

/** Pages handled by their own component (they set their own title). */
export const SELF_MANAGED_PATHS = ['/articles/']

const STATIC_META: Record<string, PageMeta> = {
  '/': {
    title: 'BudgeRx — Better Medicine. Better Living. | Online Telehealth',
    description: DEFAULT_DESCRIPTION,
  },
  '/treatments': {
    title: 'Treatments: Weight Loss, Hormones, Recovery & More | BudgeRx',
    description:
      'Explore BudgeRx treatments: GLP-1 weight loss, hormone health, recovery peptides, anti-aging, sleep, sexual health and cognitive care, prescribed only when a licensed provider determines they fit.',
  },
  '/how-it-works': {
    title: 'How BudgeRx Works | Online Visit, Licensed Provider, Delivered',
    description:
      'How BudgeRx works: answer a short online intake, an independent licensed provider reviews it, and if treatment is appropriate your prescription is shipped discreetly to your door.',
  },
  '/about': {
    title: 'About BudgeRx | Premium Longevity Medicine Without the Exclusivity',
    description:
      'BudgeRx was founded on a simple belief: access to premium longevity medicine should not be reserved for elite athletes and billionaires. Learn about our mission and care model.',
  },
  '/contact': {
    title: 'Contact BudgeRx | Patient Support',
    description: 'Contact the BudgeRx care team by email or phone, Monday to Friday, 9:00 a.m. to 5:00 p.m. Eastern.',
  },
  '/terms': { title: 'Terms of Service | BudgeRx', description: 'BudgeRx terms of service.' },
  '/privacy': { title: 'Privacy Policy | BudgeRx', description: 'How BudgeRx collects, uses and protects your information.' },
  '/refund-policy': { title: 'Refund Policy | BudgeRx', description: 'BudgeRx refund and cancellation policy.' },
  '/telehealth-consent': {
    title: 'Telehealth Consent | BudgeRx',
    description: 'BudgeRx telehealth informed consent.',
  },
  '/ai-use-policy': { title: 'AI Use Policy | BudgeRx', description: 'How BudgeRx uses artificial intelligence.' },
}

/** First sentence(s) of a text, kept under ~160 characters on a word boundary. */
export function shortDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  // Keep abbreviations like "U.S." from being read as the end of a sentence.
  const guarded = clean.replace(/\bU\.S\./g, 'U\u0000S\u0000').replace(/\be\.g\./g, 'e\u0000g\u0000')
  const sentences = (guarded.match(/[^.!?]+[.!?]+/g) ?? [guarded]).map((x) => x.replace(/\u0000/g, '.'))
  let out = ''
  for (const s of sentences) {
    if ((out + s).trim().length > max) break
    out += s
  }
  if (out.trim()) return out.trim()
  return clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}

/** Normalize a router pathname: no trailing slash (except root). */
export function normalizePath(pathname: string): string {
  if (pathname === '/' || pathname === '') return '/'
  return pathname.replace(/\/+$/, '')
}

/** Canonical URL for a path. Deep pages end in "/" because GitHub Pages serves folder/index.html there. */
export function canonicalUrl(pathname: string, base = SITE_URL): string {
  const p = normalizePath(pathname)
  return p === '/' ? `${base}/` : `${base}${p}/`
}

export function getPageMeta(pathname: string): PageMeta {
  const p = normalizePath(pathname)
  const fixed = STATIC_META[p]
  if (fixed) return fixed

  const m = p.match(/^\/treatments\/([^/]+)$/)
  const t = m ? TREATMENTS.find((x) => x.slug === m[1]) : undefined
  if (t) {
    return {
      title: `${t.name} Online | Prescribed by Licensed Providers | ${BRAND_NAME}`,
      description: shortDescription(t.description, 220),
      treatment: t,
    }
  }
  return { title: `${BRAND_NAME} — Better Medicine. Better Living.`, description: DEFAULT_DESCRIPTION }
}

const ORGANIZATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: BRAND_NAME,
  legalName: PLACEHOLDERS.legalName,
  url: `${SITE_URL}/`,
  email: PLACEHOLDERS.supportEmail,
  telephone: PLACEHOLDERS.supportPhone,
  logo: `${SITE_URL}/apple-touch-icon.png`,
  slogan: 'Better Medicine. Better Living.',
}

/** JSON-LD blocks for a page (only facts already shown on the site; no prices or ratings). */
export function getJsonLd(pathname: string, meta: PageMeta): Record<string, unknown>[] {
  const p = normalizePath(pathname)
  const url = canonicalUrl(p)
  const blocks: Record<string, unknown>[] = []
  if (p === '/') {
    blocks.push(ORGANIZATION)
    blocks.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND_NAME, url })
  }
  if (meta.treatment) {
    const t = meta.treatment
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: `${t.name} | ${BRAND_NAME}`,
      url,
      description: meta.description,
      about: { '@type': 'MedicalTherapy', name: t.name, description: t.tagline },
      publisher: { '@type': 'Organization', name: BRAND_NAME, url: `${SITE_URL}/` },
    })
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Treatments', item: canonicalUrl('/treatments') },
        { '@type': 'ListItem', position: 3, name: t.name, item: url },
      ],
    })
  }
  return blocks.concat(meta.jsonLd ?? [])
}
