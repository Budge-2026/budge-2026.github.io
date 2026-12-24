// Build-time pre-render for GitHub Pages.
//
// After `vite build`, this opens every page of the site in headless Chrome, waits for React
// to render it, and saves the finished HTML as dist/<page>/index.html. Search engines then
// get each page's full text, title, description and structured data in the HTML itself,
// instead of an empty <div id="root">. React still takes over in the browser as before.
//
// It also writes dist/404.html (the plain app shell, for unknown URLs), dist/sitemap.xml
// and dist/robots.txt. Pages are found by following the site's own links from the home
// page, so new treatment pages are picked up automatically.
//
// Chrome: uses CHROME_PATH if set, otherwise the usual install locations (GitHub's
// ubuntu-latest runners include Google Chrome).

import fs from 'node:fs'
import path from 'node:path'
import { preview } from 'vite'
import puppeteer from 'puppeteer-core'

const DIST = path.resolve('dist')
const SITE_URL = 'https://www.budgerx.com'
const PORT = 4179
const BASE = `http://localhost:${PORT}`
/** Pages that are rendered but left out of the sitemap (ad landing pages). */
const NOT_IN_SITEMAP = [/^\/s$/, /^\/articles\//]

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean)
  const found = candidates.find((p) => fs.existsSync(p))
  if (!found) throw new Error('prerender: Chrome not found. Set CHROME_PATH to the Chrome executable.')
  return found
}

function normalize(href) {
  const p = href.split('#')[0].split('?')[0]
  if (!p || p === '/') return '/'
  return p.replace(/\/+$/, '')
}

function spanishBaseUrl() {
  const src = fs.readFileSync(path.resolve('src/lib/seo.ts'), 'utf8')
  const m = src.match(/export const SPANISH_SITE_URL = '([^']*)'/)
  return m ? m[1].replace(/\/+$/, '') : ''
}

const urlFor = (base, p) => (p === '/' ? `${base}/` : `${base}${p}/`)

const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
fs.writeFileSync(path.join(DIST, '404.html'), shell)

const server = await preview({ preview: { port: PORT, strictPort: true, open: false }, logLevel: 'error' })
const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
})

const rendered = new Map() // path -> html
const pageInfo = new Map() // path -> { title, description, h1 }
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  await page.setRequestInterception(true)
  // Only load the site itself: no analytics, Weglot or other third-party calls during the build.
  page.on('request', (req) => {
    const u = req.url()
    if (u.startsWith(BASE) || u.startsWith('data:') || u.startsWith('blob:')) req.continue()
    else req.abort()
  })

  // Linked pages are found automatically; ad landing pages that nothing links to are listed here.
  const queue = ['/', '/s', '/articles/compounded-tirzepatide']
  const seen = new Set(queue)
  while (queue.length) {
    const route = queue.shift()
    await page.goto(BASE + (route === '/' ? '/' : route), { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForFunction(() => document.getElementById('root')?.children.length > 0, { timeout: 30000 })
    await new Promise((r) => setTimeout(r, 400))

    const finalPath = normalize(new URL(page.url()).pathname)
    // Tag scripts injected at run time (Tracklution's script-dynamic.js) are added again by the page
    // itself in the browser; keep them out of the saved HTML so they don't load twice.
    await page.evaluate(() => {
      document
        .querySelectorAll('script[src*="tralut.budgerx.com"], script[src*="trlution.com"], script[src*="connect.facebook.net"], script[src*="widgets.leadconnectorhq.com"]')
        .forEach((s) => s.remove())
    })
    const info = await page.evaluate(() => ({
      notFound: [...document.querySelectorAll('h1')].some((h) => h.textContent?.trim() === 'Page not found'),
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') || ''),
      html: '<!doctype html>\n' + document.documentElement.outerHTML,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      h1: document.querySelector('h1')?.textContent?.trim() || '',
    }))

    for (const href of info.links) {
      if (!href.startsWith('/') || href.startsWith('//')) continue
      const p = normalize(href)
      if (/\.[a-z0-9]{2,5}$/i.test(p)) continue // files, not pages
      if (!seen.has(p)) {
        seen.add(p)
        queue.push(p)
      }
    }

    if (info.notFound) {
      console.warn(`prerender: ${route} renders "Page not found" (linked from the site?), skipped`)
      continue
    }
    if (finalPath !== route) continue // client-side redirect (e.g. /treatments/tesamorelin)
    if (route !== '/' && fs.existsSync(path.join(DIST, route.slice(1), 'index.html'))) continue // real static page in public/
    rendered.set(route, info.html)
    pageInfo.set(route, { title: info.title, description: info.description, h1: info.h1 })
  }
} finally {
  await browser.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}

for (const [route, html] of rendered) {
  const file = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, route.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

const es = spanishBaseUrl()
const today = new Date().toISOString().slice(0, 10)
const sitemapRoutes = [...rendered.keys()].filter((r) => !NOT_IN_SITEMAP.some((re) => re.test(r))).sort()
const entries = sitemapRoutes.map((r) => {
  const alt = es
    ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${urlFor(SITE_URL, r)}"/>` +
      `\n    <xhtml:link rel="alternate" hreflang="es-419" href="${urlFor(es, r)}"/>` +
      `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(SITE_URL, r)}"/>`
    : ''
  return `  <url>\n    <loc>${urlFor(SITE_URL, r)}</loc>\n    <lastmod>${today}</lastmod>${alt}\n  </url>`
})
const esEntries = es
  ? sitemapRoutes.map(
      (r) =>
        `  <url>\n    <loc>${urlFor(es, r)}</loc>\n    <lastmod>${today}</lastmod>` +
        `\n    <xhtml:link rel="alternate" hreflang="en" href="${urlFor(SITE_URL, r)}"/>` +
        `\n    <xhtml:link rel="alternate" hreflang="es-419" href="${urlFor(es, r)}"/>` +
        `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(SITE_URL, r)}"/>\n  </url>`,
    )
  : []
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${
    es ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''
  }>\n${[...entries, ...esEntries].join('\n')}\n</urlset>\n`,
)
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

writeLlmsTxt(sitemapRoutes)

console.log(`prerender: ${rendered.size} pages written, ${sitemapRoutes.length} in sitemap.xml${es ? ' (+ Spanish)' : ''}, llms.txt`)

// llms.txt (https://llmstxt.org): a plain-language guide to the site for AI assistants and
// answer engines. Built from the same rendered pages, so it always matches the live site.
function writeLlmsTxt(routes) {
  const brand = fs.readFileSync(path.resolve('src/constants/brand.ts'), 'utf8')
  const pick = (key) => brand.match(new RegExp(`${key}: '([^']*)'`))?.[1] ?? ''
  const entity = pick('legalEntity')
  const email = pick('supportEmail')
  const phone = pick('supportPhone')
  const hours = pick('supportHours')
  const item = (r, fallback, preferFallback = false) => {
    const i = pageInfo.get(r)
    const name = (preferFallback && fallback) || i?.h1 || fallback
    return `- [${name}](${urlFor(SITE_URL, r)}): ${i?.description ?? ''}`
  }
  const treatments = routes.filter((r) => r.startsWith('/treatments/')).sort()
  const main = ['/', '/how-it-works', '/treatments', '/about', '/contact'].filter((r) => routes.includes(r))
  const policies = ['/terms', '/privacy', '/refund-policy', '/telehealth-consent', '/ai-use-policy'].filter((r) =>
    routes.includes(r),
  )
  const label = { '/': 'Home', '/how-it-works': 'How it works', '/treatments': 'All treatments', '/about': 'About BudgeRx', '/contact': 'Contact' }
  const lines = [
    '# BudgeRx',
    '',
    `> BudgeRx (${entity}) is a U.S. telehealth service for metabolic health, weight loss, hormone health, recovery, longevity, sleep, sexual health and cognitive care. Patients complete a short online intake, an independent licensed provider reviews it and decides whether a treatment is appropriate, and prescriptions are prepared by licensed U.S. pharmacies and shipped to the patient.`,
    '',
    'Important information:',
    '',
    '- Compounded medications are prepared by a licensed pharmacy for an individual patient and are not FDA-approved drug products.',
    '- Submitting an intake or payment does not guarantee a prescription; a licensed provider decides whether treatment is appropriate.',
    '- Intake forms, checkout and patient accounts are on https://try.budgerx.com. Each treatment page links to its own intake.',
    '- The website is also available in Spanish through the language switcher on every page.',
    `- Patient support: ${email}, ${phone}, ${hours}.`,
    '',
    '## Treatments',
    '',
    ...treatments.map((r) => item(r, r.split('/').pop())),
    '',
    '## About BudgeRx',
    '',
    ...main.map((r) => item(r, label[r], true)),
    '',
    '## Policies',
    '',
    ...policies.map((r) => item(r, r.slice(1))),
    '',
  ]
  fs.writeFileSync(path.join(DIST, 'llms.txt'), lines.join('\n'))
}
