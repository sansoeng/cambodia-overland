import { useId, useRef, useState, type FormEvent } from 'react'
import { PageHero } from './Hero'
import { Footer } from './sections'
import { Reveal, usePinRefresh, useSquircles } from './motion'
import { contact } from './ContactPage'
import { apiUrl } from './apiBase'
import { images } from './siteImages'
import { homeCopy } from './siteDefaults'
import {
  CUSTOM_TRIP_STOPS,
  DEFAULT_INTERESTS,
  SAMPLE_DAYS,
  SAMPLE_HIGHLIGHTS,
  SAMPLE_NIGHTS,
  SAMPLE_PRICE_PER_PERSON,
  TRIP_INTERESTS,
  TRIP_STYLES,
  estimatePerPerson,
  type TripInterestId,
  type TripStyleId,
} from './customTripData'

/*
 * "Cambodia Discovery, made yours" — the sample 13-day private journey from
 * Cambodia_Discovery_13_Day_Final.pdf. The homepage shows a highlights card
 * that links to #/customize, where the itinerary can be tailored stop by stop
 * and sent to us (/api/leads as kind "custom trip", with Web3Forms / mailto fallback).
 */

type PlanEntry = { included: boolean; nights: number }
type Field = 'name' | 'email'
type Status = { kind: 'form' } | { kind: 'sent'; name: string; email: string; viaEmail: boolean } | { kind: 'error' }

const MAX_TRAVELLERS = 16
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
const money = (n: number) => `$${n.toLocaleString('en-US')}`
const initialPlan = (): Record<string, PlanEntry> =>
  Object.fromEntries(CUSTOM_TRIP_STOPS.map((s) => [s.id, { included: true, nights: s.nights }]))

const formatMonth = (value: string) => {
  if (!/^\d{4}-\d{2}$/.test(value)) return value
  const [year, month] = value.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const headingLines = () => {
  const lines = (homeCopy.customHeading || 'Cambodia Discovery,\nmade yours.').split('\n')
  return [lines[0] || 'Cambodia Discovery,', lines[1] || 'made yours.'] as const
}

const sampleMeta = (
  <ul className="ctrip__meta" aria-label="Sample journey at a glance">
    <li>{SAMPLE_DAYS} days · {SAMPLE_NIGHTS} nights</li>
    <li>Private guide &amp; driver</li>
    <li>Sample from USD {SAMPLE_PRICE_PER_PERSON.toLocaleString('en-US')} pp</li>
  </ul>
)

/* ------------------------------------------------------------------ Homepage highlights */

/** Compact homepage showcase of the sample journey; the whole card links to the #/customize page. */
export function CustomTripHighlights() {
  const lines = headingLines()
  return (
    <section className="ctrip-hl" id="custom-trip" aria-labelledby="ctrip-hl-title">
      <div className="ctrip-hl__head">
        <div>
          <Reveal><p className="eyebrow">{homeCopy.customEyebrow}</p></Reveal>
          <Reveal delay={120}>
            <h2 id="ctrip-hl-title">
              {lines.map((line, i) => (
                <span key={i}>{i > 0 && <br />}{line}</span>
              ))}
            </h2>
          </Reveal>
        </div>
        <Reveal delay={200}>
          <p>{homeCopy.customIntro}</p>
          {sampleMeta}
        </Reveal>
      </div>

      <Reveal className="ctrip-hl__card-wrap" delay={120}>
        <a className="ctrip-hl__card" href="#/customize" aria-label="Customise the Cambodia Discovery sample journey">
          <div className="ctrip-hl__media" aria-hidden="true">
            {CUSTOM_TRIP_STOPS.map((stop) => (
              <div className="ctrip-hl__photo" key={stop.id}>
                <img src={stop.img} alt="" loading="lazy" />
              </div>
            ))}
          </div>
          <div className="ctrip-hl__body">
            <div>
              <p className="eyebrow">Sample itinerary · {SAMPLE_DAYS} days / {SAMPLE_NIGHTS} nights</p>
              <h3>Cambodia Discovery</h3>
              <p className="ctrip-hl__route">Phnom Penh · Kampot · Phum Teuk Sre · Tatai River · Battambang · Siem Reap</p>
            </div>

            <ol className="ctrip-hl__stops" aria-label="Route at a glance">
              {CUSTOM_TRIP_STOPS.map((stop, i) => (
                <li key={stop.id}>
                  <span className="ctrip-hl__num">{String(i + 1).padStart(2, '0')}</span>
                  <strong>{stop.name}</strong>
                  <span>{stop.nights} {stop.nights === 1 ? 'night' : 'nights'}</span>
                </li>
              ))}
            </ol>

            <ul className="ctrip-hl__tags" aria-label="Journey highlights">
              {SAMPLE_HIGHLIGHTS.map((h) => <li key={h}>{h}</li>)}
            </ul>

            <div className="ctrip-hl__foot">
              <p className="ctrip-hl__price">
                <strong>From USD {SAMPLE_PRICE_PER_PERSON.toLocaleString('en-US')} pp</strong>
                <span>Private journey, tailored to you</span>
              </p>
              <span className="btn-split ctrip-hl__cta" aria-hidden="true">
                <span className="btn-split__label">Customise this trip</span>
                <span className="btn-split__icon">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </span>
            </div>
          </div>
        </a>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------ Customise page */

/** #/customize — tailor the sample Cambodia Discovery itinerary and send the request. */
export default function CustomTripPage() {
  const root = useRef<HTMLDivElement>(null)
  useSquircles(root)
  usePinRefresh()
  const lines = headingLines()

  return (
    <div className="listing ctrip-page" ref={root} data-bg-root>
      <PageHero
        img={images.about.hero}
        alt="Monks in saffron robes at Angkor"
        lines={[lines[0], lines[1]]}
        intro={homeCopy.customIntro}
      />
      <main>
        <section className="ctrip ctrip--page" aria-label="Customise your Cambodia Discovery journey">
          <CustomTripBuilder />
        </section>
      </main>
      <Footer />
    </div>
  )
}

function CustomTripBuilder() {
  const uid = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [plan, setPlan] = useState<Record<string, PlanEntry>>(initialPlan)
  const [style, setStyle] = useState<TripStyleId>('comfort')
  const [interests, setInterests] = useState<TripInterestId[]>([...DEFAULT_INTERESTS])
  const [travellers, setTravellers] = useState(2)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'form' })
  const [sending, setSending] = useState(false)

  /* Walk the stops in route order to work out each one's day range and the running totals. */
  const ranges: Record<string, { start: number; end: number } | null> = {}
  let cursor = 1
  for (const stop of CUSTOM_TRIP_STOPS) {
    const entry = plan[stop.id]
    if (!entry.included) {
      ranges[stop.id] = null
      continue
    }
    ranges[stop.id] = { start: cursor, end: cursor + entry.nights - 1 }
    cursor += entry.nights
  }
  const included = CUSTOM_TRIP_STOPS.filter((s) => plan[s.id].included)
  const totalNights = cursor - 1
  const totalDays = included.length ? totalNights + 1 : 0
  const estimate = estimatePerPerson(totalNights)
  const styleLabel = TRIP_STYLES.find((s) => s.id === style)?.label ?? ''
  const interestLabels = TRIP_INTERESTS.filter((i) => interests.includes(i.id)).map((i) => i.label)

  const toggleStop = (id: string) => {
    setPlan((prev) => ({ ...prev, [id]: { ...prev[id], included: !prev[id].included } }))
    if (status.kind === 'error') setStatus({ kind: 'form' })
  }

  const changeNights = (id: string, delta: number) => {
    const stop = CUSTOM_TRIP_STOPS.find((s) => s.id === id)
    if (!stop) return
    setPlan((prev) => ({
      ...prev,
      [id]: { ...prev[id], nights: Math.min(stop.maxNights, Math.max(1, prev[id].nights + delta)) },
    }))
  }

  const toggleInterest = (id: TripInterestId) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const resetPlan = () => {
    setPlan(initialPlan())
    setStyle('comfort')
    setInterests([...DEFAULT_INTERESTS])
  }

  const resetForm = () => {
    formRef.current?.reset()
    setTravellers(2)
    setErrors({})
    setStatus({ kind: 'form' })
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending) return
    const form = e.currentTarget
    const f = new FormData(form)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const next: Partial<Record<Field, string>> = {}
    if (!v('name')) next.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) next.email = 'Please enter a valid email address.'
    setErrors(next)
    const first = (['name', 'email'] as const).find((k) => next[k])
    if (first) {
      ;(form.elements.namedItem(first) as HTMLElement | null)?.focus()
      return
    }
    if (f.get('botcheck')) return // honeypot ticked: a bot, drop silently
    if (!included.length) return

    const monthValue = v('month')
    const monthLabel = monthValue ? formatMonth(monthValue) : ''
    const routeSummary = included
      .map((s) => `${s.name} (${plan[s.id].nights} ${plan[s.id].nights === 1 ? 'night' : 'nights'})`)
      .join(' → ')
    const duration = `${totalDays} days / ${totalNights} nights`
    const guidePrice = `from ${money(estimate)} per person (indicative)`
    const summary = [
      'Customised Cambodia Discovery private journey request',
      `Duration: ${duration}`,
      `Route: ${routeSummary}`,
      `Travel style: ${styleLabel}`,
      `Interests: ${interestLabels.length ? interestLabels.join(', ') : 'Open to suggestions'}`,
      `Preferred travel: ${monthLabel || 'Flexible'}`,
      `Travellers: ${travellers}`,
      `Guide price: ${guidePrice}`,
      v('message') ? `Notes: ${v('message')}` : '',
    ].filter(Boolean).join('\n')

    const details = {
      Trip: 'Cambodia Discovery — customised private journey',
      Duration: duration,
      Route: routeSummary,
      'Travel style': styleLabel,
      Interests: interestLabels.length ? interestLabels.join(', ') : 'Open to suggestions',
      'Preferred travel': monthLabel || 'Flexible',
      Travellers: String(travellers),
      'Guide price': guidePrice,
      Name: v('name'),
      Email: v('email'),
      Phone: v('phone') || '—',
      Notes: v('message') || '—',
    }
    const subject = `Customised trip request: Cambodia Discovery — ${v('name')}`
    setSending(true)
    setStatus({ kind: 'form' })

    try {
      const apiRes = await fetch(apiUrl('/api/leads'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind: 'custom trip',
          name: v('name'),
          email: v('email'),
          phone: v('phone') || undefined,
          trip: 'Cambodia Discovery — customised private journey',
          departure: monthLabel || undefined,
          travellers,
          duration,
          route: routeSummary,
          travelStyle: styleLabel,
          interests: interestLabels.length ? interestLabels.join(', ') : 'Open to suggestions',
          guidePrice,
          message: summary,
          source: window.location.href,
        }),
      })
      if (apiRes.ok) {
        formRef.current?.reset()
        setTravellers(2)
        setSending(false)
        setStatus({ kind: 'sent', name: v('name'), email: v('email'), viaEmail: false })
        return
      }
    } catch {
      /* API offline locally or unreachable: fall through to Web3Forms / mailto */
    }

    if (!ACCESS_KEY) {
      const body = Object.entries(details).map(([k, val]) => `${k}: ${val}`).join('\n')
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      formRef.current?.reset()
      setTravellers(2)
      setSending(false)
      setStatus({ kind: 'sent', name: v('name'), email: v('email'), viaEmail: true })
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
      formRef.current?.reset()
      setTravellers(2)
      setSending(false)
      setStatus({ kind: 'sent', name: v('name'), email: v('email'), viaEmail: false })
    } catch {
      setSending(false)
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

  return (
    <>
      <div className="ctrip__pagehead">
        <div>
          <p className="eyebrow">Build your journey</p>
          <h2>Shape the 13-day route.</h2>
        </div>
        {sampleMeta}
      </div>

      <div className="ctrip__builder">
        <Reveal className="ctrip__left">
          <div className="ctrip__col-head">
            <h3>Start from the sample route</h3>
            <p>Switch stops on or off and add nights to shape your own pace.</p>
          </div>

          <div className="ctrip__stops">
            {CUSTOM_TRIP_STOPS.map((stop) => {
              const entry = plan[stop.id]
              const range = ranges[stop.id]
              const daysLabel = range
                ? range.start === range.end ? `Day ${range.start}` : `Days ${range.start}–${range.end}`
                : ''
              return (
                <article className={`ctrip-stop${entry.included ? '' : ' is-off'}`} key={stop.id}>
                  <div className="ctrip-stop__img">
                    <img src={stop.img} alt={stop.alt} loading="lazy" />
                  </div>
                  <div className="ctrip-stop__body">
                    <p className="ctrip-stop__meta">
                      {entry.included
                        ? `${daysLabel} · ${entry.nights} ${entry.nights === 1 ? 'night' : 'nights'}`
                        : 'Skipped in your plan'}
                    </p>
                    <h4>{stop.name}</h4>
                    <p className="ctrip-stop__text">{stop.blurb}</p>
                    <ul className="ctrip-stop__tags" aria-label={`${stop.name} highlights`}>
                      {stop.highlights.map((h) => <li key={h}>{h}</li>)}
                    </ul>
                    <p className="ctrip-stop__stay"><span>Stay</span> {stop.stay}</p>
                  </div>
                  <div className="ctrip-stop__controls">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={entry.included}
                      className="ctrip-toggle"
                      onClick={() => toggleStop(stop.id)}
                    >
                      <span className="ctrip-toggle__track" aria-hidden="true"><span /></span>
                      <span>{entry.included ? 'Included' : 'Add stop'}</span>
                    </button>
                    <div className="bk__stepper ctrip-stop__stepper" role="group" aria-label={`Nights in ${stop.name}`}>
                      <button
                        type="button"
                        aria-label={`One night fewer in ${stop.name}`}
                        disabled={!entry.included || entry.nights <= 1}
                        onClick={() => changeNights(stop.id, -1)}
                      >−</button>
                      <output>{entry.nights} {entry.nights === 1 ? 'night' : 'nights'}</output>
                      <button
                        type="button"
                        aria-label={`One more night in ${stop.name}`}
                        disabled={!entry.included || entry.nights >= stop.maxNights}
                        onClick={() => changeNights(stop.id, 1)}
                      >+</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="ctrip__options">
            <fieldset className="ctrip__fieldset">
              <legend>Travel style</legend>
              <div className="ctrip__styles">
                {TRIP_STYLES.map((s) => (
                  <label key={s.id} className={`ctrip-style${style === s.id ? ' is-active' : ''}`}>
                    <input
                      type="radio"
                      name={`${uid}-style`}
                      value={s.id}
                      checked={style === s.id}
                      onChange={() => setStyle(s.id)}
                    />
                    <span className="ctrip-style__title">{s.label}</span>
                    <span className="ctrip-style__text">{s.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="ctrip__fieldset">
              <legend>What matters most? <span>Choose any</span></legend>
              <div className="ctrip__chips">
                {TRIP_INTERESTS.map((it) => {
                  const active = interests.includes(it.id)
                  return (
                    <button
                      type="button"
                      key={it.id}
                      className={`ctrip-chip${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => toggleInterest(it.id)}
                    >{it.label}</button>
                  )
                })}
              </div>
            </fieldset>
          </div>
        </Reveal>

        <Reveal className="ctrip__panel" delay={120}>
          {status.kind === 'sent' ? (
            <div className="ctrip__done bk__done" role="status">
              <svg className="bk__check" viewBox="0 0 88 88" aria-hidden="true">
                <circle className="bk__check-ring" cx="44" cy="44" r="40" />
                <path className="bk__check-tick" d="M28 45.5 38.5 56 61 33.5" />
              </svg>
              <h3>{status.viaEmail ? 'Almost done' : 'Your journey request is on its way'}</h3>
              <p className="bk__lead">
                {status.viaEmail
                  ? `Thank you, ${status.name}. Your email app should have opened with your customised journey filled in — just press send.`
                  : `Thank you, ${status.name}. Our Siem Reap team has received your customised journey and will reply with a tailored plan and quote, usually within one working day.`}
              </p>
              <p>
                Questions in the meantime? Email <a href={`mailto:${contact.email}`}>{contact.email}</a> or call us on <a href={contact.phoneHref}>{contact.phone}</a>.
              </p>
              <button type="button" className="ct__again" onClick={resetForm}>Plan another journey</button>
            </div>
          ) : (
            <>
              <div className="ctrip__summary">
                <div className="ctrip__summary-head">
                  <p className="eyebrow">Your customised journey</p>
                  <button type="button" className="ctrip__reset" onClick={resetPlan}>Reset to sample</button>
                </div>
                <h3>Cambodia Discovery</h3>
                <p className="ctrip__stats" aria-live="polite">
                  <strong>{totalDays} days</strong> · <strong>{totalNights} nights</strong> · {included.length} of {CUSTOM_TRIP_STOPS.length} stops
                </p>

                {included.length ? (
                  <ol className="ctrip__route" aria-label="Stops in your customised journey">
                    {included.map((stop) => {
                      const range = ranges[stop.id]
                      const nights = plan[stop.id].nights
                      const daysLabel = range && (range.start === range.end ? `Day ${range.start}` : `Days ${range.start}–${range.end}`)
                      return (
                        <li key={stop.id}>
                          <span className="ctrip__route-dot" aria-hidden="true" />
                          <div>
                            <strong>{stop.name}</strong>
                            <span>{daysLabel} · {nights} {nights === 1 ? 'night' : 'nights'}</span>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                ) : (
                  <p className="ctrip__empty">Add at least one stop to send us your journey.</p>
                )}

                <dl className="ctrip__choices">
                  <div><dt>Travel style</dt><dd>{styleLabel}</dd></div>
                  <div><dt>Interests</dt><dd>{interestLabels.length ? interestLabels.join(', ') : 'Open to suggestions'}</dd></div>
                </dl>

                <div className="ctrip__estimate">
                  <span>Rough guide price</span>
                  <strong>{included.length ? `from ${money(estimate)} pp` : '—'}</strong>
                  <small>Based on the sample’s USD {SAMPLE_PRICE_PER_PERSON.toLocaleString('en-US')} per person for {SAMPLE_NIGHTS} nights. We confirm a final quote for your dates, rooms and group size.</small>
                </div>
              </div>

              <form ref={formRef} className="ctrip__form" onSubmit={onSubmit} noValidate aria-busy={sending ? true : undefined}>
                <h4>Send your plan to our Siem Reap team</h4>
                <p className="ctrip__form-intro">Tell us who’s travelling and when. We’ll reply with a tailored itinerary and quote, usually within one working day.</p>
                <div className="ct__grid ctrip__grid">
                  <label className="ct__field" htmlFor={`${uid}-name`}>
                    <span>Full name</span>
                    <input {...field('name')} type="text" autoComplete="name" placeholder="Your name" />
                    {err('name')}
                  </label>
                  <label className="ct__field" htmlFor={`${uid}-email`}>
                    <span>Email</span>
                    <input {...field('email')} type="email" autoComplete="email" placeholder="you@example.com" />
                    {err('email')}
                  </label>
                  <label className="ct__field" htmlFor={`${uid}-phone`}>
                    <span>Phone or WhatsApp <em>(optional)</em></span>
                    <input id={`${uid}-phone`} name="phone" type="tel" autoComplete="tel" placeholder="+1 555 000 000" />
                  </label>
                  <div className="ct__field" role="group" aria-labelledby={`${uid}-trav`}>
                    <span id={`${uid}-trav`}>Travellers</span>
                    <div className="bk__stepper">
                      <button type="button" aria-label="Remove a traveller" disabled={travellers <= 1} onClick={() => setTravellers((n) => Math.max(1, n - 1))}>−</button>
                      <output aria-live="polite">{travellers} {travellers === 1 ? 'traveller' : 'travellers'}</output>
                      <button type="button" aria-label="Add a traveller" disabled={travellers >= MAX_TRAVELLERS} onClick={() => setTravellers((n) => Math.min(MAX_TRAVELLERS, n + 1))}>+</button>
                    </div>
                  </div>
                  <label className="ct__field" htmlFor={`${uid}-month`}>
                    <span>Preferred travel month <em>(optional)</em></span>
                    <input id={`${uid}-month`} name="month" type="month" />
                  </label>
                  <label className="ct__field ct__field--full" htmlFor={`${uid}-message`}>
                    <span>Anything we should know? <em>(optional)</em></span>
                    <textarea id={`${uid}-message`} name="message" rows={4} placeholder="Celebrations, dietary needs, hotel wishes, must-see places…" />
                  </label>
                  {/* Honeypot for spam bots: hidden from people and screen readers. */}
                  <input type="checkbox" name="botcheck" className="bk__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                </div>

                {status.kind === 'error' && (
                  <p className="bk__error" role="alert">Sorry, we couldn’t send your journey. Please try again, or email us at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
                )}

                <button type="submit" className="btn-split ctrip__submit" disabled={sending || included.length === 0}>
                  <span className="btn-split__label">{sending ? 'Sending your journey…' : 'Send my customised trip'}</span>
                  <span className="btn-split__icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </button>
                <p className="ctrip__note">No payment now. We’ll check availability and send a tailored plan and firm quote for your dates.</p>
              </form>
            </>
          )}
        </Reveal>
      </div>
    </>
  )
}
