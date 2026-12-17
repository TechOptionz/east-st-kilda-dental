'use client'

import { useEffect, useRef, useState } from 'react'
import { track, trackBookingStart } from '@/lib/analytics'
import { BOOKING_URL, business, telHref } from '@/lib/business'

/** How long after its load event the widget is given to stop moving. */
const SETTLE_MS = 2000

/** Show the widget regardless if its load event has not arrived by now. */
const REVEAL_TIMEOUT_MS = 20000

/** The first sign that someone is using the page, whichever comes first. */
const ENGAGED_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'] as const

/**
 * The embedded booking system on /online-booking and the new-patient page.
 *
 * LOADING
 *
 * The widget is the practice software's own page in a cross-origin iframe:
 * about 2.5 MB over thirty requests, and it rearranges itself twice while it
 * builds. Layout shifts inside a visible iframe count towards the page that
 * embeds it, so those two moves were this page's whole CLS (0.13) — nothing in
 * our own markup moved at all. Reserving the frame's height does not help,
 * because the height was never the thing changing.
 *
 * So the frame is handled in three steps:
 *
 *   1. The server renders only a placeholder — a button to show the times, and
 *      the phone number — in a stage of the widget's final height. Nothing
 *      third-party is in the HTML, so nothing third-party is on the critical
 *      path or holds up the window's load event.
 *
 *   2. Once the visitor has done anything at all — moved the mouse, touched,
 *      scrolled, pressed a key — and the stage is near the viewport, the iframe
 *      is given its src. Someone who came from another page of the site has
 *      already clicked, so for them it is at once; only a visitor landing here
 *      directly waits, and then only until they first move. The widget's
 *      scripts, and the analytics and maps it brings with it, kept a mid-range
 *      phone busy for over a second while the page was still arriving
 *      (PageSpeed Insights, December 2026: 1,450 ms blocked, score 67).
 *
 *      It loads inside a clip one pixel high, behind
 *      the placeholder: full size as far as the widget can tell, but with next
 *      to no visible area, so the moves it makes while building are not seen
 *      and count for next to nothing.
 *
 *      The one pixel matters. With none at all the browser does not draw a
 *      cross-origin frame, so the widget did its building, and its moving,
 *      after it was revealed.
 *
 *   3. Two seconds after the frame reports loaded, the clip opens and the
 *      placeholder goes. The wait is for the same two moves, which come after
 *      the load event: 0.03 to 2.2 s after it over 14 loads, from a fast
 *      desktop to slow 4G (December 2026). The slowest can still miss the cut,
 *      but only with its second move, and one alone is under the 0.1 limit.
 *      The stage is the same height throughout, so the swap moves nothing on
 *      our side either.
 *
 * MEASURING
 *
 * The booking runs on the practice software's own domain inside this iframe, so
 * a completed booking is invisible to us — the browser will not let a parent
 * page see anything that happens inside a cross-origin frame, and no amount of
 * tagging changes that. Completed bookings are counted in the practice software.
 *
 * Two things can honestly be measured from out here:
 *
 *   booking_widget_view — the widget's place on the page was scrolled into
 *     view. Fires once, not on page load, which would count everyone who
 *     bounced off the hero.
 *
 *   booking_start — the visitor began using it. A click, tap or keystroke that
 *     lands inside a cross-origin frame moves the browser's focus into it, and
 *     that the parent can see: the window loses focus and the frame becomes
 *     document.activeElement. It is the deepest point of the booking this page
 *     can observe, and it takes a deliberate act — loading or scrolling past
 *     the widget never fires it.
 *
 * If booking_widget_view is high and booking_start is low, the widget is the
 * problem, not the page.
 */
export default function BookingFrame() {
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  /** The visitor has done something on the page. */
  const [engaged, setEngaged] = useState(false)
  /** The stage is in, or close to, the viewport. */
  const [near, setNear] = useState(false)
  /** The widget has reported loaded, but may still be moving. */
  const [loaded, setLoaded] = useState(false)
  /** The widget has settled and is on show. */
  const [ready, setReady] = useState(false)
  /** The iframe is given its src. */
  const requested = engaged && near

  // Step 2, first half: wait for the visitor. A click on the link that brought
  // them here counts, as does one made before this ran. A browser that cannot
  // say whether there has been one gets the widget straight away.
  useEffect(() => {
    if (navigator.userActivation?.hasBeenActive ?? true) {
      setEngaged(true)
      return
    }
    function stop() {
      for (const type of ENGAGED_EVENTS) window.removeEventListener(type, onEngaged)
    }
    function onEngaged() {
      setEngaged(true)
      stop()
    }
    for (const type of ENGAGED_EVENTS) window.addEventListener(type, onEngaged, { passive: true })
    return stop
  }, [])

  // Step 2, second half: the stage is within reach of the viewport. On
  // /online-booking that is from the start; on the new-patient page, where it
  // sits a long way down, it is when the reader gets near it.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  // Step 3, and its safety net: a frame that never reports loaded still gets
  // shown, so nobody is left looking at the placeholder.
  useEffect(() => {
    if (!requested) return
    const timer = window.setTimeout(() => setReady(true), loaded ? SETTLE_MS : REVEAL_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [requested, loaded])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    let poll: number | undefined

    function check() {
      const frame = frameRef.current
      if (!frame || document.activeElement !== frame) return
      trackBookingStart('widget')
      stop()
    }

    // The frame takes focus just after the window reports losing it.
    function onBlur() {
      window.setTimeout(check, 0)
    }

    function stop() {
      window.removeEventListener('blur', onBlur)
      window.clearInterval(poll)
    }

    window.addEventListener('blur', onBlur)
    /* Some mobile browsers move focus into the frame without telling the
       window it blurred, so the same check also runs on a slow timer. */
    poll = window.setInterval(check, 1000)

    // Watches the stage rather than the iframe: the stage holds the widget's
    // place from first paint, where the frame has no visible area until it
    // has loaded.
    let observer: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            track('booking_widget_view')
            observer?.disconnect() // Once per page view, not once per scroll past.
          }
        },
        { threshold: 0.3 },
      )
      observer.observe(stage)
    }

    return () => {
      stop()
      observer?.disconnect()
    }
  }, [])

  return (
    <div ref={stageRef} className="embed-stage" data-ready={ready ? 'true' : 'false'}>
      <div className="embed-placeholder" aria-hidden={ready}>
        {requested && <span className="embed-spinner" aria-hidden="true" />}
        <p className="embed-placeholder-title" role="status">
          {requested ? <>Loading live appointment times&hellip;</> : 'See live appointment times'}
        </p>
        {!requested && (
          <button type="button" className="btn" onClick={() => setEngaged(true)}>Show available times</button>
        )}
        <p className="embed-placeholder-sub">
          Rather talk to someone? Call{' '}
          <a href={telHref} tabIndex={ready ? -1 : undefined}>{business.telephoneDisplay}</a>
        </p>
        <noscript>
          <p className="embed-placeholder-sub">
            Online booking needs JavaScript.{' '}
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Open the booking page directly</a>.
          </p>
        </noscript>
      </div>
      <div className="embed-clip">
        {requested && (
          <iframe
            ref={frameRef}
            className="embed-frame"
            src={BOOKING_URL}
            title="Book an appointment at East St Kilda Dental"
            onLoad={() => setLoaded(true)}
          />
        )}
      </div>
    </div>
  )
}
