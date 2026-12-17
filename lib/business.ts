/**
 * Single source of truth for East St Kilda Dental's name, address, phone and
 * other hard facts.
 *
 * Anything a search engine or AI answer engine could quote about the practice
 * lives here so it can never drift between pages, or between the visible copy
 * and the JSON-LD structured data.
 *
 * Always use the production domain in @id and url values, even on staging, so
 * they match the canonical URL.
 */

import { publishedPractitioners } from '@/data/practitioners'

/**
 * The production origin, and the bare domain rather than www on purpose.
 *
 * The host serves the site on eaststkildadental.com.au and 301s
 * www.eaststkildadental.com.au to it, and every URL Google has indexed is the
 * bare form. A canonical, an og:url or a schema @id on the www host would
 * therefore name a URL that immediately redirects — pointing the strongest
 * signal a page has at an address that does not serve it.
 *
 * If the practice ever moves to www as the primary host, this is the one line
 * to change, but it is not a free swap: the redirect at the host has to be
 * reversed and the Search Console property re-pointed on the same day, or the
 * canonical and the redirect will contradict each other. Domain-level DNS
 * verification already covers both hosts, so that part needs nothing.
 */
export const SITE_URL = 'https://eaststkildadental.com.au'

/** Stable @id values for the nodes in the site-wide entity graph. */
export const SCHEMA_ID = {
  practice: `${SITE_URL}/#practice`,
  website: `${SITE_URL}/#website`,
  faq: `${SITE_URL}/#faq`,
  /** The Learn hub as a collection, and the list of guides it contains. */
  learnCollection: `${SITE_URL}/learn#collection`,
  learnGuides: `${SITE_URL}/learn#guides`,
  /** Emergency dental care as a service, and that page's questions. */
  emergencyService: `${SITE_URL}/emergency-dentist#service`,
  emergencyFaq: `${SITE_URL}/emergency-dentist#faq`,
  /** The locations hub as a collection, and the list of suburbs it contains. */
  areasCollection: `${SITE_URL}/areas-we-serve#collection`,
  areasSuburbs: `${SITE_URL}/areas-we-serve#suburbs`,
  /** The team page itself. The Person nodes it anchors use clinicianId(). */
  teamPage: `${SITE_URL}/about/our-team#webpage`,
} as const

/**
 * A topic listing page's own two nodes: /learn/<topic-slug>.
 *
 * The Learn hub's equivalents are fixed strings above; a topic's are built per
 * slug, the way the suburb and service pages build theirs.
 */
export const topicCollectionId = (slug: string) => `${SITE_URL}/learn/${slug}#collection`
export const topicGuidesId = (slug: string) => `${SITE_URL}/learn/${slug}#guides`

export const business = {
  name: 'East St Kilda Dental',
  url: `${SITE_URL}/`,
  /** E.164, for structured data and tel: links. */
  telephone: '+61395273678',
  /** Human-readable, for visible copy. */
  telephoneDisplay: '(03) 9527 3678',
  email: 'reception@eaststkildadental.com.au',
  currenciesAccepted: 'AUD',
  /** The practice has cared for the neighbourhood since around 1980. */
  foundedYear: 1980,
  /** One-sentence description of the practice, for the Organization/Dentist node. */
  description:
    'Gentle, judgement-free family dental practice in St Kilda East, Melbourne, caring for the local community since 1980 — check-ups, nervous patients, cosmetic, implants and emergency dentistry.',
  /** The catchment, as we describe it in prose. */
  serviceRegion: "Melbourne's inner south-east",
  address: {
    streetAddress: '364 Dandenong Rd',
    addressLocality: 'St Kilda East',
    addressRegion: 'VIC',
    postalCode: '3183',
    addressCountry: 'AU',
  },
  /**
   * The pin of the practice's own Google Maps listing — the same coordinates
   * that appear in GOOGLE_MAPS_LISTING_URL below. Numbers, not strings, as
   * schema.org's GeoCoordinates expects.
   */
  geo: {
    latitude: -37.8606393,
    longitude: 145.0101836,
  },
  /**
   * The Google Business Profile by its customer ID (CID), which names the one
   * listing outright. A Maps search can resolve to somewhere else.
   */
  hasMap: 'https://maps.google.com/?cid=2069137169460990995',
} as const

/**
 * The map embedded on the home, contact, booking and suburb pages.
 *
 * A place embed of the practice's own Google listing (the 0x…:0x… pair is its
 * ID; the second half is the CID above in hex), so the map card carries the
 * practice's name, rating and reviews. Embedding the street address instead
 * gives a pin labelled "364 Dandenong Rd" with none of those.
 */
export const GOOGLE_MAP_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.5!2d145.0101836!3d-37.8606393!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad669cc1b29e941%3A0x1cb70d4af9479413!2sEast%20St%20Kilda%20Dental!5e0!3m2!1sen!2sau'

/**
 * Where "Read all reviews" links: the practice's Google Maps listing, which
 * opens on the reviews.
 *
 * A Maps search URL (Google's documented Maps URLs format) rather than a
 * share.google or maps.app.goo.gl short link: those answer with a 302 to a
 * second Google URL, so every page linking to them was reported by the SEO
 * crawl as linking to a redirect. This one serves a 200 directly.
 */
export const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps/search/?api=1&query=East+St+Kilda+Dental%2C+364+Dandenong+Rd%2C+St+Kilda+East+VIC+3183'

/**
 * Ready-made strings for visible copy and href attributes.
 *
 * Import these rather than retyping the address or phone number. A stray
 * "Dandenong Road" where the rest of the web says "Dandenong Rd" is exactly the
 * kind of drift that costs an entity its knowledge panel.
 */
export const telHref = `tel:${business.telephone}`
export const emailHref = `mailto:${business.email}`

/**
 * The practice management system's public booking page, embedded on
 * /online-booking and linked as its fallback.
 *
 * It is a different domain, so nothing after the click is visible to our
 * analytics — a completed booking is counted in the practice software, not
 * here. BOOKING_HOST exists so a link that opens it can be recognised as a
 * booking_start wherever it appears; see components/AnalyticsEvents.tsx.
 */
export const BOOKING_HOST = 'centaurportal.com'
export const BOOKING_URL = `https://www.${BOOKING_HOST}/d4w/org-1240/extended_search`

/**
 * Third-party platforms a patient can book the practice through instead of
 * this site, keyed by domain. A link to any of them is tracked as an
 * external_booking_click carrying the value as `provider`, so patients who
 * start here and book elsewhere are still counted. The site links to none of
 * them today; add the domain here on the commit that adds the first link.
 */
export const EXTERNAL_BOOKING_PROVIDERS: Record<string, string> = {
  'healthengine.com.au': 'healthengine',
}

/** "364 Dandenong Rd" */
export const streetAddress = business.address.streetAddress
/** "St Kilda East VIC 3183" */
export const localityLine = `${business.address.addressLocality} ${business.address.addressRegion} ${business.address.postalCode}`
/** "364 Dandenong Rd, St Kilda East VIC 3183" */
export const fullAddress = `${streetAddress}, ${localityLine}`

/**
 * Weekly opening hours, as the OpeningHoursSpecification in the LocalBusiness
 * JSON-LD. The visible hours lists are still written out by hand in app/page.tsx,
 * app/contact/page.tsx, app/online-booking/page.tsx and components/GetInTouch.tsx
 * — change those alongside this, or the markup and the page disagree.
 */
export const openingHours = [
  { days: ['Monday'], opens: '08:30', closes: '17:00' },
  { days: ['Tuesday', 'Wednesday'], opens: '08:30', closes: '18:00' },
  { days: ['Thursday', 'Friday'], opens: '08:30', closes: '17:00' },
  { days: ['Saturday'], opens: '09:00', closes: '16:00' },
] as const

/** The practice's public profiles that the footer links to, as icons. */
export const SOCIAL_LINKS = {
  google: business.hasMap,
  facebook: 'https://www.facebook.com/eaststkildadental/',
  instagram: 'https://www.instagram.com/eaststkildadental/',
} as const

/**
 * External profiles, published as `sameAs` in the structured data.
 *
 * These are what let a search or AI engine tie the website, the Google Business
 * Profile and the social accounts together into one entity. Only add a URL here
 * once it has been opened and confirmed to resolve to a live profile whose
 * name, address and phone match this file — an unverified or redirecting URL
 * weakens the entity rather than strengthening it.
 *
 * Every entry below was opened and checked on 16 December 2026.
 */
export const socialProfiles: string[] = [
  SOCIAL_LINKS.google,
  'https://www.healthdirect.gov.au/australian-health-services/healthcare-service/st-kilda-east-3183-vic/east-st-kilda-dental-clinic/dentists/ff8ab8da-a27d-ae43-8d1f-c561b8614d4b',
  'https://healthengine.com.au/dentist/vic/st-kilda-east/east-st-kilda-dental/s35712',
  'https://www.hotdoc.com.au/medical-centres/st-kilda-east-VIC-3183/east-st-kilda-dental/doctors',
  SOCIAL_LINKS.facebook,
  SOCIAL_LINKS.instagram,
]

/**
 * Google's "write a review" form for the practice. Reached through the short
 * link /review (app/review/route.ts), which is what gets printed and texted, so
 * the destination can change here without reprinting anything.
 */
export const GOOGLE_WRITE_REVIEW_URL = 'https://g.page/r/CROUR_lKDbccEBM/review'

/**
 * Named clinicians, in the order they appear on the home page.
 *
 * Dr Goldman is titled "Dentist" here and on the site. Do not restore
 * "Prosthodontist" in either place unless AHPRA specialist registration in
 * prosthodontics is confirmed.
 */
export const clinicians = [
  { slug: 'anbar-ganatra', name: 'Dr Anbar Ganatra', jobTitle: 'Cosmetic & General Dentist' },
  { slug: 'edmund-goldman', name: 'Dr Edmund Goldman', jobTitle: 'Dentist' },
  { slug: 'jarrod-dean', name: 'Dr Jarrod Dean', jobTitle: 'Dentist' },
  { slug: 'michelle-callaghan', name: 'Michelle Callaghan', jobTitle: 'Dental Hygienist' },
] as const

/**
 * The one Person @id for a clinician, used by every page that names them.
 *
 * A clinician with a published profile is identified by that page
 * (/about/<profile>#person), which is where the entity is described in full;
 * everyone else by their card on the team page. Because every node goes
 * through this, publishing a profile moves the home page, team page, landing
 * pages and article bylines onto the new @id together — there is never a
 * second Person for the same clinician.
 */
export const clinicianId = (slug: string) => {
  const profile = publishedPractitioners.find(p => p.clinicianSlug === slug)
  return profile ? `${SITE_URL}/about/${profile.slug}#person` : `${SITE_URL}/about/our-team#${slug}`
}

/** The URL a clinician's Person node publishes: their profile once live, else their team card. */
export const clinicianUrl = (slug: string) => {
  const profile = publishedPractitioners.find(p => p.clinicianSlug === slug)
  return profile ? `${SITE_URL}/about/${profile.slug}` : `${SITE_URL}/about/our-team#${slug}`
}

/**
 * The jobTitle to publish for a clinician, where the entity graph pins one.
 *
 * The team page shows each person's role in its own words; where that person is
 * one of the four named above, the structured data uses the title from this
 * file instead, so a warmer visible card can never drift from the title the
 * graph publishes.
 */
export const clinicianJobTitle = (slug: string): string | undefined =>
  clinicians.find(c => c.slug === slug)?.jobTitle

export const comprehensiveCareVisit = {
  name: 'The New Patient Comprehensive Care Visit',
  description:
    'A 60 to 75 minute comprehensive first-visit dental appointment including examination, digital X-rays, oral cancer screening, scale and clean, and a personalised care plan.',
} as const
