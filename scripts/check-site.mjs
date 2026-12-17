/**
 * Crawls a running copy of the site and fails if anything a visitor or a search
 * engine would trip over is broken.
 *
 *   npm run build && npm start        then, in another terminal:
 *   npm run check:site                checks http://localhost:3000
 *   npm run check:site -- https://eaststkildadental.com.au
 *
 * Run on every push by .github/workflows/checks.yml. What it checks:
 *
 *   Pages      every sitemap URL answers 200 directly, is indexable, has one h1,
 *              names itself as its canonical, has a title of at most 60
 *              characters that no other page uses, and alt text on every image.
 *   Links      every internal link and image on those pages resolves, without
 *              a redirect, and every #fragment exists on the page it points at.
 *   Schema     every JSON-LD block parses; every page carries the practice in
 *              full; breadcrumbs and FAQs have what Google requires; every FAQ question is visible on its
 *              page; every @id that is referenced is declared somewhere.
 *   Redirects  every old URL in next.config.ts goes to a live page in one hop
 *              (local build only: the list is read from .next).
 *
 * It does not follow links to other websites. Those fail for reasons that have
 * nothing to do with this site, and a check that cries wolf gets ignored.
 *
 * It is not Google's Rich Results Test, which has no public API. It catches the
 * mistakes that fail that test; run the real one after changing a schema type.
 */
import { existsSync, readFileSync } from 'node:fs'

const SITE = 'https://eaststkildadental.com.au'
const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const IS_LOCAL = /\/\/(localhost|127\.0\.0\.1)/.test(BASE)
const CONCURRENCY = 8
const PRACTICE_ID = `${SITE}/#practice`
const PRACTICE_NEEDS = [
  'name', 'address', 'telephone', 'url', 'image', 'geo', 'hasMap',
  'openingHoursSpecification', 'areaServed', 'hasOfferCatalog', 'sameAs',
]

const problems = []
const fail = (where, what) => problems.push(`${where}: ${what}`)

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n] ?? m)
const visibleText = (html) =>
  decode(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
// Tags split words from punctuation, so text is compared with spaces removed.
const squash = (s) => s.replace(/\s+/g, '')

async function each(items, fn) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await fn(item)
    }),
  )
}

const get = (path) => fetch(BASE + path, { redirect: 'manual', signal: AbortSignal.timeout(30_000) })

// ── Pages ────────────────────────────────────────────────
const sitemap = await (await get('/sitemap.xml')).text()
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
if (paths.length < 50) fail('/sitemap.xml', `lists only ${paths.length} URLs`)

const pages = new Map() // path → html
const links = new Map() // path → Map(fragment or '' → page it was found on)
const images = new Map() // path → page it was found on
const titles = new Map() // title → page it was found on
const declared = new Set()
const referenced = new Map() // @id → page it was found on

await each(paths, async (path) => {
  const res = await get(path)
  if (res.status !== 200) return fail(path, `in the sitemap but answers ${res.status}`)
  const html = await res.text()
  pages.set(path, html)

  if (/noindex/i.test(res.headers.get('x-robots-tag') ?? '') || /<meta name="robots" content="[^"]*noindex/i.test(html)) {
    fail(path, 'in the sitemap but marked noindex')
  }
  const h1s = html.match(/<h1\b/g)?.length ?? 0
  if (h1s !== 1) fail(path, `has ${h1s} h1 headings`)
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
  if (!title) fail(path, 'has no title')
  if (title.length > 60) fail(path, `title is ${title.length} characters: ${title}`)
  if (titles.has(title)) fail(path, `has the same title as ${titles.get(title)}`)
  titles.set(title, path)
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="[^"]+"/.test(img)) fail(path, `image has no alt text: ${decode(img.match(/\ssrc="([^"]*)"/)?.[1] ?? img)}`)
  }
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  if (canonical?.replace(/\/$/, '') !== `${SITE}${path}`.replace(/\/$/, '')) fail(path, `canonical is ${canonical}`)

  for (const [, raw] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    const url = new URL(decode(raw), SITE + path)
    if (url.origin !== SITE) continue
    if (!links.has(url.pathname)) links.set(url.pathname, new Map())
    links.get(url.pathname).set(url.hash.slice(1), path)
  }
  for (const [, raw] of html.matchAll(/<(?:img|source|video)\b[^>]*?\s(?:src|poster)="([^"]+)"/g)) {
    const url = new URL(decode(raw), SITE + path)
    if (url.origin !== SITE) continue
    images.set(url.pathname === '/_next/image' ? url.searchParams.get('url') : url.pathname, path)
  }

  checkSchema(path, html)
})

// ── Schema ───────────────────────────────────────────────
function checkSchema(path, html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  if (!blocks.length) return fail(path, 'has no JSON-LD')
  const text = squash(visibleText(html))
  const practice = {}

  for (const [, json] of blocks) {
    let data
    try {
      data = JSON.parse(json)
    } catch (e) {
      fail(path, `JSON-LD does not parse (${e.message})`)
      continue
    }
    if (data['@context'] !== 'https://schema.org') fail(path, 'JSON-LD has no schema.org @context')
    walk(data, (node) => {
      const id = node['@id']
      if (id && Object.keys(node).length === 1) return void referenced.set(id, path)
      if (id) declared.add(id)
      if (id === PRACTICE_ID) Object.assign(practice, node)
      checkNode(path, node, text)
    })
  }

  // In full on every page, not just pointed at: a search engine reads one page
  // at a time.
  for (const key of PRACTICE_NEEDS) if (!practice[key]) fail(path, `practice schema has no ${key}`)
}

function walk(value, visit) {
  if (Array.isArray(value)) return value.forEach((v) => walk(v, visit))
  if (value === null || typeof value !== 'object') return
  if (value['@type'] || value['@id']) visit(value)
  Object.values(value).forEach((v) => walk(v, visit))
}

function checkNode(path, node, text) {
  const type = node['@type']
  const need = (...keys) => keys.forEach((k) => node[k] || fail(path, `${type} has no ${k}`))

  if (/(WebPage|AboutPage|ContactPage|CollectionPage)$/.test(type)) {
    need('name', 'url')
    if (node.url && node.url !== SITE + path) fail(path, `${type} url is ${node.url}`)
  }
  if (type === 'BreadcrumbList') {
    const items = node.itemListElement ?? []
    if (items.length < 2) fail(path, 'breadcrumb has fewer than two items')
    items.forEach((item, i) => {
      if (item.position !== i + 1) fail(path, `breadcrumb item ${i + 1} has position ${item.position}`)
      if (!item.name) fail(path, `breadcrumb item ${i + 1} has no name`)
      // Only the last crumb, the page itself, may leave its URL out.
      if (!item.item && i < items.length - 1) fail(path, `breadcrumb "${item.name}" has no URL`)
    })
  }
  if (type === 'FAQPage') {
    if (!node.mainEntity?.length) fail(path, 'FAQPage has no questions')
    for (const { name, acceptedAnswer } of node.mainEntity ?? []) {
      if (!acceptedAnswer?.text) fail(path, `FAQ "${name}" has no answer`)
      if (!text.includes(squash(name))) fail(path, `FAQ "${name}" is in the schema but not on the page`)
    }
  }
}

for (const [id, path] of referenced) {
  if (!declared.has(id)) fail(path, `schema refers to ${id}, which no page declares`)
}

// ── Links and images ─────────────────────────────────────
await each(links, async ([path, fragments]) => {
  const from = [...fragments.values()][0]
  let html = pages.get(path)
  if (html === undefined) {
    const res = await get(path)
    if (res.status !== 200) return fail(from, `links to ${path}, which answers ${res.status}`)
    html = await res.text()
  }
  for (const [fragment, page] of fragments) {
    if (fragment && !html.includes(`id="${fragment}"`)) fail(page, `links to ${path}#${fragment}, which is not on that page`)
  }
})
await each(images, async ([path, from]) => {
  const res = await get(encodeURI(decodeURI(path)))
  await res.body?.cancel()
  if (res.status !== 200) fail(from, `shows ${path}, which answers ${res.status}`)
})

// ── Redirects ────────────────────────────────────────────
const manifest = '.next/routes-manifest.json'
let redirects = []
if (IS_LOCAL && existsSync(manifest)) {
  // The www and wildcard rules need a host or a pattern to test; the rest are
  // plain old URLs.
  redirects = JSON.parse(readFileSync(manifest, 'utf8')).redirects.filter((r) => !r.has && !r.source.includes(':'))
  if (!redirects.length) fail(manifest, 'has no redirects to check')
  await each(redirects, async ({ source, destination, statusCode }) => {
    for (const from of [source, `${source}/`]) {
      const res = await get(from)
      const to = new URL(res.headers.get('location') ?? '', BASE).pathname
      if (res.status !== statusCode || to !== destination) {
        fail(from, `answers ${res.status} → ${to}, expected ${statusCode} → ${destination}`)
      }
    }
    if (!pages.has(destination)) fail(source, `redirects to ${destination}, which is not a page in the sitemap`)
  })
}

const review = await get('/review')
if (review.status !== 302) fail('/review', `answers ${review.status}, expected 302`)
if (!/noindex/.test(review.headers.get('x-robots-tag') ?? '')) fail('/review', 'is not marked noindex')
if (paths.includes('/review')) fail('/review', 'is in the sitemap')

// ── Report ───────────────────────────────────────────────
console.log(
  `${BASE}: ${pages.size} pages, ${links.size} internal links, ${images.size} images, ` +
    `${declared.size} schema entities, ${redirects.length} redirects`,
)
const unique = [...new Set(problems)].sort()
if (unique.length) {
  console.error(`\n${unique.length} problem(s):\n${unique.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}
console.log('No problems found.')
