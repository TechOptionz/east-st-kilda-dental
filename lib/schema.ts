import type { Metadata } from 'next'
import { services } from '@/data/services'
import { suburbs } from '@/data/suburbs'
import {
  SCHEMA_ID,
  SITE_URL,
  business,
  clinicianId,
  clinicianUrl,
  clinicians,
  comprehensiveCareVisit,
  openingHours,
  socialProfiles,
} from './business'

/**
 * JSON-LD node builders.
 *
 * The practice and the website are declared in full on every page, by the root
 * layout (siteSchema). Everything a page adds itself points at those two by
 * @id, so it attaches to the same entity rather than inventing a second one.
 * Every fact comes from lib/business.ts and the data files.
 *
 * No Review or aggregateRating anywhere, per AHPRA advertising guidance.
 */

/**
 * Every suburb the practice serves: St Kilda East itself, whose page is the home
 * page, and each suburb with a landing page.
 *
 * Here rather than in lib/business.ts because that file is bundled into the
 * header in the browser, and the suburb pages' copy would go with it.
 */
export const areasServed = [business.address.addressLocality, ...suburbs.map((s) => s.name)]

/**
 * Every treatment, as the practice's OfferCatalog. Each entry is the Service
 * node its own page declares, by the same @id. No prices: nothing is quoted
 * before the practice has seen the patient.
 */
const offerCatalogNode = () => ({
  '@type': 'OfferCatalog',
  '@id': `${SITE_URL}/#treatments`,
  name: 'Dental treatments',
  itemListElement: [
    ...services.map((s) => ({ path: `/services/${s.slug}`, name: s.name })),
    { path: '/emergency-dentist', name: 'Emergency dental care' },
    { path: '/nervous-patients', name: 'Gentle dentistry for nervous patients' },
  ].map(({ path, name }) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', '@id': `${SITE_URL}${path}#service`, name, url: `${SITE_URL}${path}` },
  })),
})

/** How to reach the practice, as the Organization's ContactPoint. */
const contactPointNode = () => ({
  '@type': 'ContactPoint',
  contactType: 'customer service',
  telephone: business.telephone,
  email: business.email,
  areaServed: 'AU',
  availableLanguage: 'English',
})

/** The practice as a Dentist (a LocalBusiness subtype), in full. */
const practiceNode = () => ({
  '@type': 'Dentist',
  '@id': SCHEMA_ID.practice,
  name: business.name,
  description: business.description,
  url: business.url,
  image: `${SITE_URL}/assets/shared/meet-our-team.webp`,
  logo: `${SITE_URL}/assets/brand/eskd-logo.png`,
  foundingDate: String(business.foundedYear),
  telephone: business.telephone,
  email: business.email,
  contactPoint: contactPointNode(),
  currenciesAccepted: business.currenciesAccepted,
  address: { '@type': 'PostalAddress', ...business.address },
  geo: { '@type': 'GeoCoordinates', ...business.geo },
  hasMap: business.hasMap,
  openingHoursSpecification: openingHours.map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: [...h.days],
    opens: h.opens,
    closes: h.closes,
  })),
  areaServed: areasServed.map((name) => ({ '@type': 'City', name })),
  sameAs: socialProfiles,
  makesOffer: { '@type': 'Offer', ...comprehensiveCareVisit },
  hasOfferCatalog: offerCatalogNode(),
  employee: clinicians.map((c) => ({ '@id': clinicianId(c.slug) })),
})

/** The practice and its website: the two entities every page belongs to. Rendered by the root layout. */
export const siteSchema = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    practiceNode(),
    {
      '@type': 'WebSite',
      '@id': SCHEMA_ID.website,
      url: business.url,
      name: business.name,
      publisher: { '@id': SCHEMA_ID.practice },
    },
  ],
})

/**
 * A clinician as a Person. The full node — photo and bio — lives on their
 * profile page, or the team page until they have one; this restates only what
 * lib/business.ts pins.
 */
export const personNode = (c: (typeof clinicians)[number]) => ({
  '@type': 'Person',
  '@id': clinicianId(c.slug),
  name: c.name,
  jobTitle: c.jobTitle,
  url: clinicianUrl(c.slug),
  worksFor: { '@id': SCHEMA_ID.practice },
})

/** An FAQPage from the same q/a array that renders the visible accordion. */
export const faqPageNode = (id: string, faq: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  '@id': id,
  mainEntity: faq.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
})

/** The page types a WebPage node may take. All are WebPage or a subtype of it. */
type PageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage'

/**
 * The JSON-LD graph for a fixed page: what kind of page it is, tied to the
 * website, the practice and its own breadcrumb, plus its FAQ if it shows one.
 *
 * The name, description and URL are read from the page's own metadata, so the
 * markup cannot drift from the title and canonical in its <head>.
 *
 *   faq         — the array that renders the visible accordion, never a second
 *                 copy: Google only accepts questions a reader can see.
 *   mainEntity  — what the page is chiefly about, by @id. A page with an FAQ
 *                 and no mainEntity of its own gets the FAQ.
 *   nodes       — any further nodes the page declares.
 *
 * The BreadcrumbList is not built here. <BreadcrumbBar id={breadcrumbId(path)}>
 * emits it from the trail it renders, and the WebPage points at it by @id.
 */
export function pageSchema(
  metadata: Metadata,
  path: string,
  {
    type = 'WebPage',
    faq,
    mainEntity,
    nodes = [],
  }: {
    type?: PageType
    faq?: { q: string; a: string }[]
    mainEntity?: string
    nodes?: Record<string, unknown>[]
  } = {},
) {
  const url = `${SITE_URL}${path}`
  const { title } = metadata
  const name = title && typeof title === 'object' && 'absolute' in title ? title.absolute : title
  const faqId = `${url}#faq`
  const main = mainEntity ?? (faq ? faqId : undefined)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${url}#webpage`,
        url,
        name,
        description: metadata.description,
        isPartOf: { '@id': SCHEMA_ID.website },
        about: { '@id': SCHEMA_ID.practice },
        ...(main ? { mainEntity: { '@id': main } } : {}),
        breadcrumb: { '@id': breadcrumbId(path) },
        inLanguage: 'en-AU',
      },
      ...nodes,
      ...(faq ? [faqPageNode(faqId, faq)] : []),
    ],
  }
}

/** The @id of a page's BreadcrumbList, shared by the WebPage node and <BreadcrumbBar>. */
export const breadcrumbId = (path: string) => `${SITE_URL}${path}#breadcrumb`
