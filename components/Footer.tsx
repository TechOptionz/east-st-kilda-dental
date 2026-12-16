import Image from 'next/image'
import Link from 'next/link'
import { suburbs, suburbPath } from '@/data/suburbs'
import { SOCIAL_LINKS, business, emailHref, localityLine, streetAddress, telHref } from '@/lib/business'

/**
 * The practice's public profiles, as icons under the brand line. Each opens in
 * a new tab, so the site stays open behind it; the accessible name says so.
 *
 * The marks are drawn with currentColor so they take the footer's link colour
 * and hover, rather than three brands' own palettes.
 */
const SOCIALS = [
  {
    name: 'Google',
    href: SOCIAL_LINKS.google,
    path: 'M21.35 11.1H12v2.98h5.35c-.5 2.5-2.62 3.92-5.35 3.92a6 6 0 1 1 0-12c1.5 0 2.87.54 3.94 1.43l2.2-2.2A9.2 9.2 0 0 0 12 2.8a9.2 9.2 0 1 0 0 18.4c4.6 0 8.78-3.35 9.5-8.2.06-.6.02-1.27-.15-1.9z',
  },
  {
    name: 'Facebook',
    href: SOCIAL_LINKS.facebook,
    path: 'M13.5 21.5v-8h2.7l.5-3.2h-3.2V8.2c0-.9.45-1.75 1.85-1.75h1.45V3.7s-1.3-.2-2.55-.2c-2.6 0-4.3 1.55-4.3 4.4v2.4H7.05v3.2h2.9v8z',
  },
  {
    name: 'Instagram',
    href: SOCIAL_LINKS.instagram,
    path: 'M7.8 2.8h8.4a5 5 0 0 1 5 5v8.4a5 5 0 0 1-5 5H7.8a5 5 0 0 1-5-5V7.8a5 5 0 0 1 5-5zm0 1.9a3.1 3.1 0 0 0-3.1 3.1v8.4a3.1 3.1 0 0 0 3.1 3.1h8.4a3.1 3.1 0 0 0 3.1-3.1V7.8a3.1 3.1 0 0 0-3.1-3.1zM12 7.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zm0 1.9a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4zm4.85-3.25a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z',
  },
]

export default function Footer() {
  return (
    <footer className="footer-v2" id="footer">
      <div className="container">
        <div className="foot-grid">

          {/* ── Col 1: Brand + newsletter ─────────────────── */}
          <div>
            <Link href="/" className="foot-logo" aria-label="East St Kilda Dental — home">
              <Image src="/assets/brand/eskd-logo-reversed.png" alt="East St Kilda Dental" width={174} height={38} />
            </Link>
            <p style={{ fontSize: '14px' }}>
              Gentle, no-judgement dental care for the St Kilda East community since 1980.
            </p>
            <ul className="foot-social" data-analytics-location="footer-social">
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${business.name} on ${s.name} (opens in a new tab)`}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            {/* <div className="news">
              <input type="email" placeholder="Your email" />
              <button type="button">Sign up</button>
            </div>
            <p style={{ fontSize: '12.5px', marginTop: '10px' }}>Dental tips and clinic news. No spam.</p> */}
          </div>

          {/* ── Col 2: Care ───────────────────────────────── */}
          <div className="foot-care">
            <h2>Care</h2>
            <ul>
              <li><Link href="/services/check-ups">Check-ups &amp; cleans</Link></li>
              <li><Link href="/emergency-dentist">Emergency</Link></li>
              <li><Link href="/nervous-patients">Nervous patients</Link></li>
              <li><Link href="/services/dental-implants">Implants</Link></li>
              <li><Link href="/services/smile-design">Cosmetic</Link></li>
              <li><Link href="/dental-faqs">Dental FAQs</Link></li>
              <li><Link href="/services">All services</Link></li>
              <li><Link href="/using-your-super">Using your super</Link></li>
            </ul>
          </div>

          {/* ── Col 3: Areas ─────────────────────────────────
              Every suburb page, from data/suburbs.ts. They are kept out of the
              main menu by design, so this list is the site-wide path to them:
              each is one click from every page, and a new one joins by itself. */}
          <div className="foot-areas">
            <h2>Areas we serve</h2>
            <ul>
              <li><Link href="/">St Kilda East</Link></li>
              {suburbs.map((s) => (
                <li key={s.slug}><Link href={suburbPath(s.slug)}>{s.name}</Link></li>
              ))}
              <li><Link href="/areas-we-serve">All areas we serve</Link></li>
            </ul>
          </div>

          {/* ── Col 4: Contact ───────────────────────────── */}
          <div>
            <h2>Get in touch</h2>
            <ul>
              <li>
                {streetAddress}<br />
                {localityLine}
              </li>
              <li><a href={telHref}>{business.telephoneDisplay}</a></li>
              <li><a href={emailHref}>{business.email}</a></li>
            </ul>
          </div>

        </div>

        <div className="foot-bottom">
          <span>© 2026 East St Kilda Dental. All rights reserved.</span>
          <span>
            <Link href="/privacy">Privacy</Link>
            {' · '}
            <Link href="/terms">Terms</Link>
            {' · '}
            <Link href="/online-booking">Book online</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
