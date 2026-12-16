import { GOOGLE_WRITE_REVIEW_URL } from '@/lib/business'

/**
 * /review — a short link to Google's review form, for cards, texts and emails.
 *
 * A route rather than an entry in next.config.ts's redirect table, for two
 * reasons. That table is 301s for pages that have moved for good; this is a 302,
 * so browsers and Google never cache it and the destination can change. And the
 * response has to carry its own noindex, which keeps the short link itself out
 * of search results.
 *
 * Not in lib/site-pages.ts, so it stays out of the sitemap and llms.txt. Not
 * blocked in robots.txt either: a crawler that cannot fetch it would never see
 * the noindex.
 */
export const dynamic = 'force-static'

export function GET() {
  return new Response(null, {
    status: 302,
    headers: {
      Location: GOOGLE_WRITE_REVIEW_URL,
      'X-Robots-Tag': 'noindex',
    },
  })
}
