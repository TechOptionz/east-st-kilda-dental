import type { Metadata } from 'next'
import Link from 'next/link'
import BreadcrumbBar from '@/components/BreadcrumbBar'
import { pageTrail } from '@/components/Breadcrumb'
import JsonLd from '@/components/JsonLd'
import CallbackForm from '@/components/CallbackForm'
import Photo from '@/components/Photo'
import MapEmbed from '@/components/MapEmbed'
import { withSocial } from '@/lib/seo'
import { GOOGLE_MAP_EMBED_URL, business, fullAddress, localityLine, SCHEMA_ID, SITE_URL, streetAddress, telHref } from '@/lib/business'
import { breadcrumbId, pageSchema } from '@/lib/schema'

export const metadata: Metadata = withSocial({
  title: 'Contact Us | East St Kilda Dental',
  description:
    `Call ${business.telephoneDisplay}, book online, or leave your details and we'll call you back. Find ${business.name} at ${fullAddress}.`,
  alternates: { canonical: `${SITE_URL}/contact` },
})

/**
 * How to reach the clinic. Plain facts only, each one checkable: the tram stop
 * and bus route were confirmed against PTV and Yarra Trams in December 2026.
 * Route 604 took over from the 220 along Orrong Road in 2019.
 */
const gettingHere = [
  {
    title: 'By car',
    text: 'From St Kilda and Windsor, follow Dandenong Road east. From Malvern and Carnegie, follow it west. From Toorak and Armadale, come south down Orrong Road, and from Elsternwick, come north up it. All four routes meet at our corner.',
  },
  {
    title: 'Parking',
    text: 'There is free off-street parking behind the clinic, off Orrong Road.',
  },
  {
    title: 'By tram',
    text: 'Routes 5 and 64 run along Dandenong Road from the city. Get off at stop 38, Orrong Road, which is at our corner.',
  },
  {
    title: 'By bus',
    text: 'Route 604 runs along Orrong Road between Elsternwick Station and Anzac Station.',
  },
  {
    title: 'By train',
    text: 'Armadale is our nearest station, a 10 to 15 minute walk away.',
  },
  {
    title: 'Access',
    text: `The clinic is wheelchair accessible. If you use a wheelchair or walker, or find steps hard, call ${business.telephoneDisplay} before you come and we'll explain the easiest way in from the car park or the tram.`,
  },
]

export default function ContactPage() {
  return (
    <main>
      <JsonLd data={pageSchema(metadata, '/contact', {
        type: 'ContactPage',
        mainEntity: SCHEMA_ID.practice,
      })} />
      <BreadcrumbBar trail={pageTrail('Contact')} id={breadcrumbId('/contact')} />

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="hero-v2">
        <div className="container hero-v2-grid">
          <div className="reveal">
            <div className="eyebrow">Get in touch</div>
            <h1>We&apos;d love to <em>see you</em></h1>
            <p className="lead">Call us, book online, or leave your details and we&apos;ll call you back. Whatever&apos;s easiest, we&apos;ll make it simple.</p>
            <div className="hero-cta">
              <Link href="/online-booking" className="btn">Book online</Link>
              <a href={telHref} className="btn btn-ghost">Call {business.telephoneDisplay}</a>
            </div>
          </div>
          <Photo
            tall
            className="reveal"
            src="/assets/contact/contact.webp"
            alt="Dentist taking a selfie with a smiling patient in the clinic"
            hint="Warm, real photo of reception or the team welcoming a patient."
            sizes="(max-width: 860px) 100vw, 48vw"
            priority
          />
        </div>
      </section>

      {/* ── CONTACT DETAILS ──────────────────────────────── */}
      <section className="sec sage-bg">
        <div className="container">
          <div className="contact-detail-grid reveal">
            <div className="svc">
              <h4>Call us</h4>
              <p>
                <a href={telHref} style={{ color: 'var(--clay-soft)', fontWeight: 600 }}>
                  {business.telephoneDisplay}
                </a>
              </p>
              <p>The fastest way to reach reception.</p>
            </div>
            <div className="svc">
              <h4>Visit us</h4>
              <p>
                {streetAddress},<br />
                {localityLine}<br />
                (corner of Orrong Road)
              </p>
            </div>
            <div className="svc">
              <h4>Opening hours</h4>
              <p>
                Mon: 8.30am&ndash;5.00pm<br />
                Tue&ndash;Wed: 8.30am&ndash;6.00pm<br />
                Thu&ndash;Fri: 8.30am&ndash;5.00pm<br />
                Sat: 9.00am&ndash;4.00pm<br />
                Sun: Closed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FIND US ──────────────────────────────────────── */}
      <section className="sec">
        <div className="container">
          <div className="sec-head center reveal">
            <div className="eyebrow">Find us</div>
            <h2>On the corner of <em>Dandenong and Orrong Roads</em></h2>
          </div>
          <MapEmbed
            src={GOOGLE_MAP_EMBED_URL}
            title={`Map to ${business.name}, ${fullAddress}`}
            style={{ height: '380px', borderRadius: '18px' }}
          />
        </div>
      </section>

      {/* ── WHAT TO LOOK FOR ─────────────────────────────── */}
      <section className="sec alt">
        <div className="container">
          <div className="band reveal">
            <Photo
              src="/assets/about/our-story-clinic-corner.webp"
              alt="The clinic from the street: a white building with a terracotta roof and a blue East St Kilda Clinic sign, beside the Dandenong Rd street sign"
              hint="The clinic from the street, with the sign visible. Never stock."
              sizes="(max-width: 860px) 100vw, 48vw"
              style={{ minHeight: '320px' }}
            />
            <div className="bandtext">
              <div className="eyebrow">What to look for</div>
              <h2>A white building with a blue sign</h2>
              <p>
                We&apos;re at {fullAddress}, right on the corner at the Orrong Road traffic lights. Look for the white building with the terracotta roof. The sign out front says &ldquo;East St Kilda Clinic&rdquo;, with our name and phone number underneath.
              </p>
              <p>
                If you can&apos;t spot us, call <a href={telHref}>{business.telephoneDisplay}</a> and we&apos;ll guide you in.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── GETTING HERE ─────────────────────────────────── */}
      <section className="sec">
        <div className="container">
          <div className="sec-head center reveal">
            <div className="eyebrow">Getting here</div>
            <h2>By car, tram, bus or train</h2>
          </div>
          <div className="svc-grid reveal">
            {gettingHere.map(({ title, text }) => (
              <div className="svc" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="reveal" style={{ marginTop: '28px', textAlign: 'center' }}>
            <p style={{ maxWidth: '44em', margin: '0 auto 16px' }}>
              Coming from further out? Each of our suburb pages has the route and the usual drive time.
            </p>
            <Link href="/areas-we-serve" className="btn btn-ghost">See areas we serve</Link>
          </div>
        </div>
      </section>

      {/* ── CALL ME BACK ─────────────────────────────────── */}
      <section className="sec alt">
        <div className="container">
          <div className="sec-head center reveal">
            <div className="eyebrow">Prefer we call you?</div>
            <h2>Leave your details</h2>
          </div>
          <div className="reveal">
            <CallbackForm
              showBestTime
              showMessage
              submitLabel="Request a callback"
              note={
                <p style={{ fontSize: '13px', color: 'var(--ink-faint)', textAlign: 'center', margin: 0 }}>
                  We&apos;ll call during opening hours. For a dental emergency, please{' '}
                  <a href={telHref} style={{ color: 'var(--sage-deep)' }}>call us straight away</a>.
                </p>
              }
            />
          </div>
        </div>
      </section>
    </main>
  )
}
