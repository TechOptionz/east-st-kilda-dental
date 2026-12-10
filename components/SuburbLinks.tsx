import { Fragment } from 'react'
import Link from 'next/link'
import { suburbPath, type SuburbData } from '@/data/suburbs'

/**
 * A run of suburb names as prose — "Armadale, Toorak and Malvern" — each one
 * linked to its own page.
 *
 * Suburb pages are kept out of the main menu, so sentences are how the rest of
 * the site reaches them: the areas line on a service page or guide, and the
 * nearby line on another suburb page. This is the one place that list is
 * punctuated, so all three read the same way.
 */
export default function SuburbLinks({ suburbs, linkClassName }: { suburbs: SuburbData[]; linkClassName?: string }) {
  return (
    <>
      {suburbs.map((s, i) => (
        <Fragment key={s.slug}>
          {i > 0 && (i === suburbs.length - 1 ? ' and ' : ', ')}
          <Link href={suburbPath(s.slug)} className={linkClassName}>{s.name}</Link>
        </Fragment>
      ))}
    </>
  )
}
