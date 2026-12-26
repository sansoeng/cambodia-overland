import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useSquircles } from './motion'
import { PillButton } from './sections'
import { contact } from './ContactPage'
import { images } from './siteImages'
import { lockScroll } from './smooth'
import { apiUrl } from './apiBase'

/*
 * "Request to book" form for the package page. Every "Book our tour now" button opens it.
 * Requests are sent with Web3Forms (https://web3forms.com) straight to the inbox linked to the access key in
 * VITE_WEB3FORMS_ACCESS_KEY. Until that key is set, the request opens in the visitor's email app instead.
 */

export type BookingTripInfo = {
  id?: string
  name: string
  dates: string
  length: string
  price: number
  img: string
  isDayTour?: boolean
}

const sunriseDiscountRate = (travellers: number) => {
  if (travellers >= 7) return 0.5
  if (travellers === 6) return 0.45
  if (travellers >= 4) return 0.35
  if (travellers >= 3) return 0.3
  return 0
}

const defaultTrip: BookingTripInfo = {
  name: 'Cambodia Discovery: Temples to Rainforests',
  dates: '29 Nov – 8 Dec 2026',
  length: '10 days',
  price: 1350,
  img: images.tours.discovery,
}
const defaultDepartures = [`${defaultTrip.dates} (group departure)`, 'Other dates in 2026–27', 'A private trip on my own dates']
const defaultRooms = ['Twin or double share', 'Single room (supplement applies)', 'Not sure yet']
const MAX_TRAVELLERS = 16
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
const money = (n: number) => {
  const rounded = Math.round(n * 100) / 100
  return `$${rounded.toLocaleString('en-US', Number.isInteger(rounded) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
/* The loading animation shows for at least this long, so the hand-off to the check mark never flickers. */
const MIN_LOADING_MS = 1200

const BookingContext = createContext<(preselectedDeparture?: string) => void>(() => {})

/** Provides `useBooking()` to the page and renders the booking dialog once. */
export function BookingProvider({
  children,
  trip = defaultTrip,
  departures = defaultDepartures,
  rooms = defaultRooms,
}: {
  children: ReactNode
  trip?: BookingTripInfo
  departures?: string[]
  rooms?: string[]
}) {
  const [open, setOpen] = useState(false)
  const [preselected, setPreselected] = useState<string | undefined>(undefined)
  const show = useCallback((dep?: string) => {
    setPreselected(typeof dep === 'string' && dep.trim() ? dep.trim() : undefined)
    setOpen(true)
  }, [])
  const close = useCallback(() => setOpen(false), [])
  return (
    <BookingContext.Provider value={show}>
      {children}
      <BookingDialog open={open} onClose={close} trip={trip} departures={departures} rooms={rooms} preselected={preselected} />
    </BookingContext.Provider>
  )
}

export const useBooking = () => useContext(BookingContext)

/** "Book our tour now" pill that opens the form. `onBefore` closes the dialog it sits in, if any. */
export function BookButton({
  className = '',
  onBefore,
  label = 'Book our tour now',
  departure,
}: {
  className?: string
  onBefore?: () => void
  label?: string
  departure?: string
}) {
  const open = useBooking()
  const onClick = (e: MouseEvent) => {
    e.preventDefault()
    onBefore?.()
    open(departure)
  }
  return <PillButton href="/package" className={className} onClick={onClick}>{label}</PillButton>
}

type Field = 'name' | 'email' | 'phone'
type Status =
  | { kind: 'form' }
  | { kind: 'sending' }
  | { kind: 'sent'; name: string; email: string; phone: string; departure: string; guests: number; viaEmail: boolean }
  | { kind: 'error' }

function BookingDialog({
  open,
  onClose,
  trip,
  departures,
  rooms,
  preselected,
}: {
  open: boolean
  onClose: () => void
  trip: BookingTripInfo
  departures: string[]
  rooms: string[]
  preselected?: string
}) {
  const uid = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  useSquircles(rootRef)
  const [travellers, setTravellers] = useState(2)
  const [departureChoice, setDepartureChoice] = useState(preselected || departures[0] || '')
  const [roomChoice, setRoomChoice] = useState(rooms[0] || '')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'form' })

  useEffect(() => {
    if (open) {
      setDepartureChoice(preselected || departures[0] || '')
      setRoomChoice(rooms[0] || '')
    }
  }, [open, preselected, departures, rooms])

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    // Capture phase + stopPropagation: Esc closes this form only, not a photo or day dialog underneath it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      lockScroll(false)
      prev?.focus({ preventScroll: true })
    }
  }, [open, onClose])

  // A finished request resets to a fresh form the next time the dialog opens.
  useEffect(() => {
    if (open) return
    const t = window.setTimeout(() => {
      setStatus((s) => (s.kind === 'sent' || s.kind === 'error' ? { kind: 'form' } : s))
      setErrors({})
    }, 400)
    return () => clearTimeout(t)
  }, [open])

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const next: Partial<Record<Field, string>> = {}
    if (!v('name')) next.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) next.email = 'Please enter a valid email address.'
    if (v('phone').replace(/\D/g, '').length < 7) next.phone = 'Please enter your phone or WhatsApp number.'
    setErrors(next)
    const first = (['name', 'email', 'phone'] as const).find((k) => next[k])
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus()
      return
    }
    if (f.get('botcheck')) return // honeypot ticked: a bot, drop silently

    const isDayTour = Boolean(trip.isDayTour || (rooms.length === 1 && /no room/i.test(rooms[0])))
    const isBikeSelect = rooms.some((r) => /honda|ktm|husqvarna|xr250/i.test(r))
    const preferredDate = v('preferredDate')
    const baseDeparture = v('departure') || trip.dates
    const departureValue = !isDayTour && preferredDate ? `${baseDeparture} (preferred: ${preferredDate})` : baseDeparture
    const roomValue = isDayTour ? 'No room needed (day tour)' : v('room')
    const hasPrice = trip.price > 0
    const upgradePerDayMatch = roomValue.match(/\+\s*\$(\d+(?:\.\d+)?)\s*\/\s*day/i)
    const tripDaysCount = Math.max(1, Number(trip.length.match(/\d+/)?.[0] ?? 1))
    const upgradePerGuest = upgradePerDayMatch ? Number(upgradePerDayMatch[1]) * tripDaysCount : 0
    const discountRate = trip.id === 'angkor-sunrise' ? sunriseDiscountRate(travellers) : 0
    const unitBase = trip.price + upgradePerGuest
    const rawTotal = travellers * unitBase
    const finalTotal = rawTotal * (1 - discountRate)
    const unitFinal = unitBase * (1 - discountRate)
    const totalLabel = hasPrice
      ? discountRate > 0
        ? `from ${money(finalTotal)} (${Math.round(discountRate * 100)}% group discount: ${travellers} × ${money(unitFinal)}, was ${money(rawTotal)})`
        : `from ${money(rawTotal)} (${travellers} × ${money(unitBase)})`
      : 'Price on request'
    const details = {
      Trip: trip.name,
      [isDayTour ? 'Preferred date' : 'Departure']: departureValue,
      Guests: String(travellers),
      ...(isDayTour ? {} : { [isBikeSelect ? 'Bike' : 'Room']: roomValue }),
      'Estimated total': totalLabel,
      Name: v('name'),
      Email: v('email'),
      'Phone / WhatsApp': v('phone'),
      Message: v('message') || '—',
    }
    const subject = `Booking request: ${trip.name} — ${v('name')}`
    const started = performance.now()
    const settle = () => wait(Math.max(0, MIN_LOADING_MS - (performance.now() - started)))
    setStatus({ kind: 'sending' })

    try {
      const apiRes = await fetch(apiUrl('/api/leads'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind: 'booking',
          name: v('name'),
          email: v('email'),
          phone: v('phone') || undefined,
          trip: trip.name,
          departure: departureValue,
          room: roomValue,
          travellers,
          estimatedTotal: hasPrice ? `from ${money(finalTotal)}` : 'Price on request',
          message: v('message') || undefined,
          source: window.location.href,
        }),
      })
      if (apiRes.ok) {
        await settle()
        setStatus({ kind: 'sent', name: v('name'), email: v('email'), phone: v('phone'), departure: departureValue, guests: travellers, viaEmail: false })
        form.reset()
        setTravellers(2)
        return
      }
    } catch {
      /* API offline locally or unreachable: fall through to Web3Forms / mailto */
    }

    if (!ACCESS_KEY) {
      // Not connected yet: hand the request to the visitor's email app, ready to send.
      const body = Object.entries(details).map(([k, val]) => `${k}: ${val}`).join('\n')
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      await settle()
      setStatus({ kind: 'sent', name: v('name'), email: v('email'), phone: v('phone'), departure: departureValue, guests: travellers, viaEmail: true })
      return
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: ACCESS_KEY, subject, from_name: 'Cambodia Overland website', replyto: v('email'), ...details }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`)
      await settle()
      setStatus({ kind: 'sent', name: v('name'), email: v('email'), phone: v('phone'), departure: departureValue, guests: travellers, viaEmail: false })
      form.reset()
      setTravellers(2)
    } catch {
      await settle()
      setStatus({ kind: 'error' })
    }
  }

  const field = (name: Field) => ({
    id: `${uid}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-err` : undefined,
  })
  const err = (name: Field) => errors[name] && <span className="ct__err" id={`${uid}-${name}-err`}>{errors[name]}</span>
  const sending = status.kind === 'sending'
  const isSunrise = trip.id === 'angkor-sunrise'
  const isDayTour = Boolean(trip.isDayTour || (rooms.length === 1 && /no room/i.test(rooms[0])))
  const isBikeSelect = rooms.some((r) => /honda|ktm|husqvarna|xr250/i.test(r))
  const upgradePerDayMatch = roomChoice.match(/\+\s*\$(\d+(?:\.\d+)?)\s*\/\s*day/i)
  const tripDaysCount = Math.max(1, Number(trip.length.match(/\d+/)?.[0] ?? 1))
  const upgradePerGuest = upgradePerDayMatch ? Number(upgradePerDayMatch[1]) * tripDaysCount : 0
  const discountRate = isSunrise ? sunriseDiscountRate(travellers) : 0
  const rawTotal = travellers * (trip.price + upgradePerGuest)
  const finalTotal = rawTotal * (1 - discountRate)
  const unitFinal = (trip.price + upgradePerGuest) * (1 - discountRate)

  const formatDepartureOption = (d: string) =>
    d.replace(/price based on \d+ adults?/i, `price based on ${travellers} ${travellers === 1 ? 'guest' : 'guests'}`)
  const baseDepartureOptions = departures.map(formatDepartureOption)
  const formattedPreselected = preselected ? formatDepartureOption(preselected) : ''
  const departureOptions =
    formattedPreselected && !baseDepartureOptions.includes(formattedPreselected)
      ? [formattedPreselected, ...baseDepartureOptions]
      : baseDepartureOptions
  const activeDeparture = departureChoice
    ? formatDepartureOption(departureChoice)
    : departureOptions[0] ?? ''
  const isWaitlist = /^waitlist:/i.test(activeDeparture)
  const needsCustomDate = /other dates|private|own date|any date/i.test(activeDeparture)

  return createPortal(
    <div ref={rootRef} className={`pd-dlg bk${open ? ' is-open' : ''}`} inert={!open} onClick={onClose}>
      <div className="pd-dlg__panel bk__panel" role="dialog" aria-modal="true" aria-labelledby={`${uid}-title`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="pd-dlg__close" type="button" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        </button>
        <div className="pd-dlg__sheet" data-squircle="36">
          <div className="bk__body" data-lenis-prevent>
            {status.kind === 'sent' ? (
              <div className="bk__state bk__done" role="status">
                {/* Animated check: the ring draws, fills, then the tick draws in. */}
                <svg className="bk__check" viewBox="0 0 88 88" aria-hidden="true">
                  <circle className="bk__check-ring" cx="44" cy="44" r="40" />
                  <path className="bk__check-tick" d="M28 45.5 38.5 56 61 33.5" />
                </svg>
                <h2 id={`${uid}-title`}>{status.viaEmail ? 'Almost done' : 'Request sent'}</h2>
                <p className="bk__lead">
                  {status.departure} · {status.guests} {status.guests === 1 ? 'guest' : 'guests'}
                </p>
                {status.viaEmail ? (
                  <p>Press send in your email app to finish your request.</p>
                ) : (
                  <p>
                    Thanks, {status.name}. We’ll reply to <strong>{status.email}</strong> or WhatsApp (<strong>{status.phone}</strong>) within 1 working day.
                  </p>
                )}
                <button type="button" className="ct__again" onClick={onClose}>Back to the trip</button>
              </div>
            ) : (
              <>
              {sending && (
                <div className="bk__state bk__loading" role="status">
                  <svg className="bk__spinner" viewBox="0 0 56 56" aria-hidden="true">
                    <circle className="bk__spinner-track" cx="28" cy="28" r="24" />
                    <circle className="bk__spinner-arc" cx="28" cy="28" r="24" />
                  </svg>
                  <p>Sending your booking request…</p>
                </div>
              )}
              {/* Kept mounted (just hidden) while sending, so nothing typed is lost if the request fails. */}
              <form ref={formRef} className="bk__form" onSubmit={onSubmit} noValidate hidden={sending}>
                <p className="bk__eyebrow">{isWaitlist ? 'Join waitlist' : 'Request to book'}</p>
                <h2 id={`${uid}-title`}>{trip.name}</h2>
                <div className="bk__trip">
                  <img src={trip.img} alt="" />
                  <div>
                    <strong>{trip.dates}</strong>
                    <span>{trip.length} · {trip.price > 0 ? `from ${money(trip.price)} / guest` : 'price on request'}</span>
                  </div>
                </div>

                <div className="ct__grid bk__grid">
                  <label className="ct__field" htmlFor={`${uid}-name`}>
                    <span>Full name</span>
                    <input {...field('name')} type="text" autoComplete="name" placeholder="Your name" />
                    {err('name')}
                  </label>
                  <label className="ct__field" htmlFor={`${uid}-email`}>
                    <span>Email</span>
                    <input {...field('email')} type="email" autoComplete="email" placeholder="you@example.com" required />
                    {err('email')}
                  </label>
                  <label className="ct__field" htmlFor={`${uid}-phone`}>
                    <span>Phone / WhatsApp</span>
                    <input {...field('phone')} type="tel" autoComplete="tel" placeholder="+855 12 345 678" required />
                    {err('phone')}
                  </label>
                  <div className="ct__field" role="group" aria-labelledby={`${uid}-trav`}>
                    <span id={`${uid}-trav`}>Guests</span>
                    <div className="bk__stepper">
                      <button type="button" aria-label="Remove a guest" disabled={travellers <= 1} onClick={() => setTravellers((n) => Math.max(1, n - 1))}>−</button>
                      <output aria-live="polite">{travellers} {travellers === 1 ? 'guest' : 'guests'}</output>
                      <button type="button" aria-label="Add a guest" disabled={travellers >= MAX_TRAVELLERS} onClick={() => setTravellers((n) => Math.min(MAX_TRAVELLERS, n + 1))}>+</button>
                    </div>
                    {isSunrise && (
                      <span className={`bk__discount-hint${discountRate > 0 ? ' is-active' : ''}`} aria-live="polite">
                        {discountRate > 0
                          ? `${Math.round(discountRate * 100)}% group discount applied (${money(unitFinal)} / guest)`
                          : '3+ guests save 30–50%'}
                      </span>
                    )}
                  </div>
                  {isDayTour ? (
                    <label className="ct__field ct__field--full" htmlFor={`${uid}-departure`}>
                      <span>Preferred date <em>(optional)</em></span>
                      <input id={`${uid}-departure`} name="departure" type="date" />
                    </label>
                  ) : (
                    <>
                      <label className="ct__field ct__field--full" htmlFor={`${uid}-departure`}>
                        <span>Departure</span>
                        <select
                          id={`${uid}-departure`}
                          name="departure"
                          value={activeDeparture}
                          onChange={(e) => setDepartureChoice(e.target.value)}
                        >
                          {departureOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </label>
                      {needsCustomDate && (
                        <label className="ct__field ct__field--full" htmlFor={`${uid}-preferred-date`}>
                          <span>Preferred start date <em>(optional)</em></span>
                          <input id={`${uid}-preferred-date`} name="preferredDate" type="date" />
                        </label>
                      )}
                      <label className="ct__field ct__field--full" htmlFor={`${uid}-room`}>
                        <span>{isBikeSelect ? 'Bike' : 'Room'}</span>
                        <select id={`${uid}-room`} name="room" value={roomChoice || rooms[0]} onChange={(e) => setRoomChoice(e.target.value)}>
                          {rooms.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </label>
                    </>
                  )}
                  <label className="ct__field ct__field--full" htmlFor={`${uid}-message`}>
                    <span>Anything we should know? <em>(optional)</em></span>
                    <textarea id={`${uid}-message`} name="message" rows={2} placeholder="Dietary needs, celebrations, questions about the trip…" />
                  </label>
                  {/* Honeypot for spam bots: hidden from people and screen readers. */}
                  <input type="checkbox" name="botcheck" className="bk__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                </div>

                {status.kind === 'error' && (
                  <p className="bk__error" role="alert">Sorry, we couldn’t send your request. Please try again, or email us at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
                )}

                <div className="bk__foot">
                  <div className="bk__total">
                    <span>
                      Estimated total
                      {discountRate > 0 && <em className="bk__discount-tag">−{Math.round(discountRate * 100)}%</em>}
                    </span>
                    <strong>
                      {trip.price > 0 ? (
                        <>
                          {discountRate > 0 && <s className="bk__total-was">{money(rawTotal)}</s>}
                          {`from ${money(finalTotal)}`}
                        </>
                      ) : 'Price on request'}
                    </strong>
                    <small>No payment now. We confirm availability and the final price first.</small>
                  </div>
                  <button type="submit" className="btn-split is-light bk__submit" disabled={sending}>
                    <span className="btn-split__label">{isWaitlist ? 'Join waitlist' : 'Send booking request'}</span>
                    <span className="btn-split__icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </button>
                </div>
              </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
