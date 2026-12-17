import { useId } from 'react'
import Link from 'next/link'
import { suburbPath, type SuburbData } from '@/data/suburbs'
import styles from './SuburbBlock.module.css'

/**
 * A short heading over a row of suburb names, each linked to its own page.
 *
 * Suburb pages are kept out of the main menu, so this is how the rest of the
 * site reaches them: "Nearby suburbs" on another suburb page, and "Patients
 * come to us from" on a treatment page.
 */
export default function SuburbBlock({
  heading,
  suburbs,
  className = '',
}: {
  heading: string
  suburbs: SuburbData[]
  className?: string
}) {
  const id = useId()
  return (
    <nav className={`${styles.block} ${className}`} aria-labelledby={id}>
      <h3 id={id}>{heading}</h3>
      <ul>
        {suburbs.map((s) => (
          <li key={s.slug}><Link href={suburbPath(s.slug)}>{s.name}</Link></li>
        ))}
      </ul>
    </nav>
  )
}
