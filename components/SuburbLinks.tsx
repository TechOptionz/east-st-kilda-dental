import { Fragment } from 'react'
import Link from 'next/link'
import { suburbPath, type SuburbData } from '@/data/suburbs'

/**
 * A run of suburb names as prose — "Armadale, Toorak and Malvern" — each one
 * linked to its own page.
 *
 * For a guide's areas line, where the list belongs inside a sentence. Where it
 * stands on its own, use <SuburbBlock>.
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
