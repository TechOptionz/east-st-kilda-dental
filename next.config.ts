import type { NextConfig } from 'next'
import { suburbs, suburbPath } from './data/suburbs'

/**
 * Every URL this site has served that no longer exists, and where it goes now.
 *
 * Each one is a route that was live in the repository under an older name and
 * was renamed or removed without a redirect, so any inbound link or indexed
 * result still pointing at it landed on the 404 page — losing both the visitor
 * and whatever ranking the old URL had earned.
 *
 * Two rules held throughout:
 *
 *   Every destination is a final URL, never another redirect. /offer's page was
 *     renamed twice (→ /comprehensive-care-visit → /new-patient-comprehensive-
 *     care-visit) and /booking's twice (→ /book → /online-booking); each is
 *     sent straight to where the content actually lives, so nobody pays for two
 *     round trips and no signal is diluted through a chain.
 *
 *   The destination is the page that replaced the old one, not the home page.
 *     A redirect to "/" reads to Google as a soft 404 and drops the ranking
 *     entirely — /take-care-of-you was the new-patient offer campaign, so it
 *     goes to the page carrying that offer today.
 *
 * A redirect costs nothing until someone requests the URL, so a path that
 * turns out never to have been indexed is simply never asked for. The reverse
 * mistake — a missing redirect — is only discovered from the 404 report weeks
 * later. Anything renamed from here on belongs in this list on the same commit.
 */
const LEGACY_PATHS: Record<string, string> = {
  // Renamed 2026-06-09, "routes fixed" — short names replaced by descriptive,
  // keyword-bearing ones.
  '/emergency': '/emergency-dentist',
  '/gentle': '/nervous-patients',
  '/super': '/using-your-super',
  '/first-visit': '/new-patient-comprehensive-care-visit',
  '/ourwork': '/our-work',
  '/about/story': '/about/our-story',
  '/about/team': '/about/our-team',
  '/about/different': '/about/why-were-different',
  '/booking': '/online-booking',
  '/offer': '/new-patient-comprehensive-care-visit',

  // /book was the live booking URL before /online-booking, so it is linked
  // from outside the site and indexed.
  '/book': '/online-booking',

  // The first-visit page under the offer's earlier name. It was linked from the
  // header and the utility bar, and indexed.
  '/comprehensive-care-visit': '/new-patient-comprehensive-care-visit',

  // A legacy duplicate of /services/check-ups and /services/cleans-and-hygiene
  // — the same treatment on a third URL. The page is gone from data/services.ts.
  '/services/check-up-clean': '/services/check-ups',

  // /home was a second copy of the home page, kept alive as a redirect route
  // that called next/navigation's redirect() — which issues a 307 Temporary.
  // A temporary redirect tells Google the old URL is coming back, so it stays
  // in the index competing with "/". It belongs here, as a permanent one.
  '/home': '/',

  // The new-patient offer campaign page, live and indexable until it was
  // removed on 2026-09-07. The offer itself did not go away — it is the
  // Comprehensive Care Visit — so both of its URLs point at that page.
  '/campaign': '/new-patient-comprehensive-care-visit',
  '/take-care-of-you': '/new-patient-comprehensive-care-visit',

  // /your-first-visit was the walk-through of a first appointment, live and
  // indexable until it was removed on 2026-09-08. The Comprehensive Care Visit
  // page covers the same ground, so it takes both this URL and the older
  // /first-visit that used to redirect here.
  '/your-first-visit': '/new-patient-comprehensive-care-visit',

  // The WordPress site this one replaced. Every URL in its last Yoast sitemap
  // (page-sitemap.xml and post-sitemap.xml, December 2025), plus the older
  // pages still showing up in Google's sitelinks. WordPress served them all
  // with a trailing slash; Next strips that with its own 308 first, so
  // /home/about/ reaches this table as /home/about.
  // (Its /dentist-near-<suburb> pages are generated from data/suburbs.ts in
  // LEGACY_REDIRECTS below, so every suburb is covered, not only the ones the
  // old site happened to have.)
  '/home/about': '/about',
  '/home/how-we-work': '/nervous-patients', // "Gentle dentist in inner Melbourne"
  '/home/foreign-languages': '/about/why-were-different', // the languages the team speaks
  '/home/languages': '/about/why-were-different',
  '/home/services': '/services',
  '/home/services/crowns-bridges': '/services/crowns-and-bridges',
  '/home/services/dental-implant-surgery': '/services/dental-implants',
  '/home/services/emergencies': '/emergency-dentist',
  '/home/services/gentle-dentistry': '/nervous-patients',
  '/home/services/how-we-work': '/nervous-patients',
  '/home/services/invisalign': '/services/invisalign',
  '/home/services/teeth-whitening': '/services/teeth-whitening',
  '/home/services/veneers': '/services/veneers',
  '/home/services/wisdom-teeth-extraction-surgical-extraction': '/services/extractions-wisdom-teeth',
  '/home/services-4': '/learn/prevention', // "How should I look after my teeth?"
  '/home/services-4/faqs': '/dental-faqs',
  '/contact-us': '/contact',
  // A malformed internal link on the old site, with a space for the hyphen.
  // Crawlers request it percent-encoded.
  '/contact%20us': '/contact',
  // WordPress's own site-wide RSS feeds. The posts they carried live in /learn.
  '/feed': '/learn',
  '/comments/feed': '/learn',
  // The services page's feed goes to /learn with the rest, not to /services: it
  // listed posts, and Search Console still reports it.
  '/home/services/feed': '/learn',
  // The old site's author archive, for the account that wrote its posts.
  '/author/dexter': '/about/our-team',
  // The Dental4Windows booking path, from when bookings ran on this domain.
  '/d4w/org-1240/search': '/online-booking',
  '/gentle-dentistry': '/nervous-patients',
  '/info-centre': '/learn',
  '/terms-conditions': '/terms',
  '/privacy-policy': '/privacy',
  '/249-clean-up': '/services/cleans-and-hygiene', // a scale-and-clean offer no longer running
  '/blog': '/learn',
  '/blog/back-to-the-dentist-st-kilda': '/learn/havent-been-to-the-dentist-in-years',
  '/blog/dental-cleaning-melbourne-gentle-guide': '/services/cleans-and-hygiene',
  '/blog/emergency-dentist-melbourne-inner-south': '/emergency-dentist', // "Dental Emergency St Kilda"
  '/blog/happy-gas-dental-anxiety-st-kilda': '/nervous-patients',
  '/category/working-with-your-dentist': '/learn',
  '/working-with-your-dentist/questions': '/dental-faqs',
  '/working-with-your-dentist/gum-disease-why-its-more-serious-than-you-think': '/learn/bleeding-gums',
  '/working-with-your-dentist/why-a-6-monthly-dental-cleanup-saves-you-money-and-protects-your-health':
    '/learn/how-often-should-you-see-the-dentist',
  '/working-with-your-dentist/why-living-in-st-kilda-means-regular-dental-check-ups-are-more-important-than-ever':
    '/learn/how-often-should-you-see-the-dentist',
}

/**
 * WordPress gave every page, post and category its own RSS feed at <url>/feed/,
 * and linked it from the page's <head>, so crawlers found and indexed them —
 * /home/services/feed/, /category/working-with-your-dentist/feed/ and the rest
 * show up in Ahrefs' 403 report from the old host. Each one goes to wherever
 * its page went, in one hop, unless LEGACY_PATHS names that feed itself.
 */
const LEGACY_FEEDS: [source: string, destination: string][] = Object.entries(LEGACY_PATHS)
  .filter(([source]) => !source.endsWith('/feed') && !source.includes('%20') && !(`${source}/feed` in LEGACY_PATHS))
  .map(([source, destination]) => [`${source}/feed`, destination])

/**
 * Every legacy path and its destination, in one list: the table above, the
 * feed of each, the old site's /dentist-near-<suburb> pages, and this site's own retired
 * /areas/<slug> pages — a second, generated copy of each suburb page that
 * competed with /dentist-<slug> for the same searches.
 *
 * `npm run check:site` reads this list back out of the build and tests every
 * entry against the running site.
 */
const LEGACY_REDIRECTS: [source: string, destination: string][] = [
  ...Object.entries(LEGACY_PATHS),
  ...LEGACY_FEEDS,
  ...suburbs.flatMap((s): [string, string][] => [
    [`/dentist-near-${s.slug}`, suburbPath(s.slug)],
    [`/areas/${s.slug}`, suburbPath(s.slug)],
  ]),
]

/** The preferred domain. The www host redirects here. */
const CANONICAL_ORIGIN = 'https://eaststkildadental.com.au'
const WWW_HOST = { type: 'host' as const, value: 'www.eaststkildadental.com.au' }

const nextConfig: NextConfig = {
  images: {
    // AVIF first (smaller), WebP fallback; browsers get the best format they support
    formats: ['image/avif', 'image/webp'],
  },
  /**
   * Next normally strips a trailing slash itself, with a 308, before the
   * redirect table is consulted. The WordPress site served every URL with a
   * trailing slash, so each legacy URL would have cost two hops — a 308 to the
   * slashless form, then the real redirect. With that turned off, redirects()
   * below answers both forms directly, and its last rule takes over the
   * slash-stripping for every other URL.
   */
  skipTrailingSlashRedirect: true,
  async redirects() {
    /*
     * statusCode: 301 rather than permanent: true, which would send a 308.
     * Google treats the two alike, but 301 is what SEO audits and crawl tools
     * expect to see for a moved page. Every redirect on this site uses the one
     * status code; switch the whole table together, or not at all.
     */
    return [
      /*
       * www → non-www. Every request on the www host goes straight to its
       * final URL on the bare domain in one hop: a legacy path to its current
       * page, a trailing-slash URL to the slashless form, anything else to the
       * same path. Query strings carry over untouched. These come first and
       * only match the www host, so the bare-domain rules below are unchanged.
       */
      ...LEGACY_REDIRECTS.map(([source, destination]) => ({
        source,
        has: [WWW_HOST],
        destination: `${CANONICAL_ORIGIN}${destination}`,
        statusCode: 301 as const,
      })),
      { source: '/:path+/', has: [WWW_HOST], destination: `${CANONICAL_ORIGIN}/:path+`, statusCode: 301 as const },
      { source: '/:path*', has: [WWW_HOST], destination: `${CANONICAL_ORIGIN}/:path*`, statusCode: 301 as const },

      // A source matches with or without its trailing slash.
      ...LEGACY_REDIRECTS.map(([source, destination]) => ({
        source,
        destination,
        statusCode: 301 as const,
      })),
      // The feed of any other old URL goes to the page it belonged to, which the
      // rules above then send on if that page moved too.
      { source: '/:path+/feed', destination: '/:path+', statusCode: 301 as const },
      // Any other URL requested with a trailing slash goes to the form without.
      { source: '/:path+/', destination: '/:path+', statusCode: 301 as const },
    ]
  },
}

export default nextConfig
