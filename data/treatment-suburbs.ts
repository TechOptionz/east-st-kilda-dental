import { services } from './services'
import { nearbySuburbs, suburbs, suburbsFor, type SuburbData } from './suburbs'

/**
 * Which suburbs each treatment page names in its "Patients come to us from"
 * block.
 *
 * A page leads with the suburbs whose own page is about that treatment
 * (suburbsFor), then is topped up to five. The top-up goes to whichever suburbs
 * have the fewest links so far, neighbours of the ones already named first, so
 * the links are shared evenly across all twenty suburb pages and no two
 * treatments carry the same list by accident.
 *
 * Worked out once, from the data, so a new treatment or suburb joins in by
 * itself.
 */
const PER_PAGE = 5
const MAX_PER_PAGE = 6

/** Every page that describes a treatment, including the three outside /services. */
const TREATMENT_PATHS = [
  ...services.map((s) => `/services/${s.slug}`),
  '/emergency-dentist',
  '/nervous-patients',
  '/new-patient-comprehensive-care-visit',
]

function assign(): Map<string, SuburbData[]> {
  const byPath = new Map(TREATMENT_PATHS.map((path) => [path, suburbsFor(path).slice(0, MAX_PER_PAGE)]))
  const links = new Map(suburbs.map((s) => [s.slug, 0]))
  const count = (s: SuburbData) => links.set(s.slug, links.get(s.slug)! + 1)
  for (const named of byPath.values()) named.forEach(count)

  for (const named of byPath.values()) {
    while (named.length < PER_PAGE) {
      const near = new Set(named.flatMap((s) => nearbySuburbs(s.slug)))
      const [next] = suburbs
        .filter((s) => !named.includes(s))
        .sort((a, b) => links.get(a.slug)! - links.get(b.slug)! || Number(near.has(b)) - Number(near.has(a)))
      named.push(next)
      count(next)
    }
  }
  return byPath
}

const SUBURBS_BY_TREATMENT = assign()

/** The suburbs to name on the treatment page at `path`. Throws at build time for a path that is not one. */
export function treatmentSuburbs(path: string): SuburbData[] {
  const named = SUBURBS_BY_TREATMENT.get(path)
  if (!named) throw new Error(`No treatment page at ${path}`)
  return named
}
