/**
 * Tells Bing and the other IndexNow search engines which pages have changed.
 *
 *   npm run indexnow               submit pages changed since the last run
 *   npm run indexnow -- --dry-run  list them without submitting
 *
 * Run after every production deploy by .github/workflows/indexnow.yml. Google
 * does not take part in IndexNow; it reads the sitemap.
 *
 * IndexNow asks for changed URLs only, and a deploy usually changes a few. So
 * this fingerprints what each page says — its title, description and main
 * content, not its header, footer or build files — and compares that with the
 * fingerprints saved last time. A page that has gone is submitted too, so it is
 * dropped. With no saved fingerprints, as on the first run, every page counts
 * as new.
 *
 * KEY is public by design: it only proves that whoever submits can also put a
 * file on this domain. It must match the name and contents of public/<KEY>.txt.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const HOST = 'eaststkildadental.com.au'
const KEY = '3bf72a75e6f1d23161747b79ae718bc7'
const STATE_FILE = '.indexnow-state.json'
const dryRun = process.argv.includes('--dry-run')

async function text(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res.text()
}

function fingerprint(html) {
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''
  const main = (html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? html)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
  return createHash('sha256').update(`${title}\n${description}\n${main}`).digest('hex').slice(0, 16)
}

if ((await text(`https://${HOST}/${KEY}.txt`)).trim() !== KEY) throw new Error('The live key file does not match KEY')

const urls = [...(await text(`https://${HOST}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urls.length) throw new Error('The live sitemap is empty')

const before = existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : {}
const now = {}
for (const url of urls) now[url] = fingerprint(await text(url))

const changed = [
  ...urls.filter((url) => now[url] !== before[url]),
  ...Object.keys(before).filter((url) => !(url in now)),
]
console.log(`${urls.length} pages, ${changed.length} changed${changed.map((url) => `\n  ${url}`).join('')}`)
if (dryRun) process.exit()

if (changed.length) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: changed }),
  })
  // 200 is accepted; 202 is accepted with the key still to be verified.
  if (!res.ok) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`)
  console.log(`Submitted to IndexNow (${res.status})`)
}

// Saved last, so a failed submission is tried again on the next run.
writeFileSync(STATE_FILE, JSON.stringify(now, null, 2))
