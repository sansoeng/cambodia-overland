import { useId, useRef, useState, type FormEvent } from 'react'
import { PageHero } from './Hero'
import { Footer } from './sections'
import { Reveal, usePinRefresh, useSquircles } from './motion'
import { contact } from './ContactPage'
import { apiUrl } from './apiBase'
import { images } from './siteImages'
import { homeCopy } from './siteDefaults'
import { scrollToTarget } from './smooth'
import {
  CUSTOM_TRIP_STOPS,
  MONTHS,
  SAMPLE_DAYS,
  SAMPLE_HIGHLIGHTS,
  SAMPLE_NIGHTS,
  SAMPLE_PRICE_PER_PERSON,
  TRIP_INTERESTS,
  TRIP_STYLES,
  TRIP_SUGGESTIONS,
  estimateForNights,
  stopsForSuggestion,
  type TripInterestId,
  type TripStyleId,
  type TripSuggestion,
} from './customTripData'

/*
 * "Cambodia Discovery, made yours" — month-based sample journeys based on
 * Travel Itinerary.pdf and Cambodia_Discovery_13_Day_Final.pdf.
 * The homepage shows a highlights card linking to #/customize, where visitors
 * pick their travel months, open a suggested journey to see its day-by-day
 * details, then edit stops/nights/style and send the request to us
 * (/api/leads as kind "custom trip", with Web3Forms / mailto fallback).
 */

type PlanEntry = { included: boolean; nights: number }
type Field = 'name' | 'email'
type Status = { kind: 'form' } | { kind: 'sent'; name: string; email: string; viaEmail: boolean } | { kind: 'error' }

const MAX_TRAVELLERS = 16
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
const money = (n: number) => `$${n.toLocaleString('en-US')}`

const formatMonth = (value: string) => {
  if (!/^\d{4}-\d{2}$/.test(value)) return value
  const [year, month] = value.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const headingLines = () => {
  const lines = (homeCopy.customHeading || 'Cambodia Discovery,\nmade yours.').split('\n')
  return [lines[0] || 'Cambodia Discovery,', lines[1] || 'made yours.'] as const
}

const monthsInRange = (from: number, to: number) => {
  const out: number[] = []
  if (from <= to) {
    for (let m = from; m <= to; m += 1) out.push(m)
  } else {
    for (let m = from; m <= 12; m += 1) out.push(m)
    for (let m = 1; m <= to; m += 1) out.push(m)
  }
  return out
}

const periodLabelFor = (from: number, to: number) =>
  from === to ? MONTHS[from - 1] : `${MONTHS[from - 1]} – ${MONTHS[to - 1]}`

const sampleMeta = (
  <ul className="ctrip__meta" aria-label="Sample journey at a glance">
    <li>Any length you choose</li>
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
              <p className="eyebrow">Sample starting point · {SAMPLE_DAYS} days / {SAMPLE_NIGHTS} nights</p>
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

/** #/customize — pick travel months, choose a suggested journey, edit its details and send it. */
export default function CustomTripPage() {
  const root = useRef<HTMLDivElement>(null)
  useSquircles(root)
  usePinRefresh()
  const lines = headingLines()
  const [fromMonth, setFromMonth] = useState(1)
  const [toMonth, setToMonth] = useState(4)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const periodLabel = periodLabelFor(fromMonth, toMonth)
  const months = monthsInRange(fromMonth, toMonth)
  const suggestions = TRIP_SUGGESTIONS.filter((s) => s.months.some((m) => months.includes(m)))
  const selected = selectedId ? TRIP_SUGGESTIONS.find((s) => s.id === selectedId) ?? null : null

  const scrollToWorkspace = () => {
    window.setTimeout(() => {
      const el = document.getElementById('ctrip-workspace')
      if (el) scrollToTarget(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84))
    }, 60)
  }

  const openSuggestion = (id: string) => {
    setSelectedId(id)
    scrollToWorkspace()
  }

  const closeSuggestion = () => {
    setSelectedId(null)
    scrollToWorkspace()
  }

  return (
    <div className="listing ctrip-page" ref={root} data-bg-root>
      <PageHero
        img={images.about.hero}
        alt="Monks in saffron robes at Angkor"
        lines={[lines[0], lines[1]]}
        intro={homeCopy.customIntro}
      />
      <main>
        <section className="ctrip ctrip--page" id="ctrip-workspace" aria-label="Customise your Cambodia journey">
          {selected ? (
            <TripDetail key={selected.id} suggestion={selected} periodLabel={periodLabel} onBack={closeSuggestion} />
          ) : (
            <MonthPlanner
              fromMonth={fromMonth}
              toMonth={toMonth}
              periodLabel={periodLabel}
              suggestions={suggestions}
              onFromChange={setFromMonth}
              onToChange={setToMonth}
              onSelect={openSuggestion}
            />
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}

/* ------------------------------------------------------------------ Step 1: month filter + suggestions */

function MonthPlanner({
  fromMonth,
  toMonth,
  periodLabel,
  suggestions,
  onFromChange,
  onToChange,
  onSelect,
}: {
  fromMonth: number
  toMonth: number
  periodLabel: string
  suggestions: TripSuggestion[]
  onFromChange: (month: number) => void
  onToChange: (month: number) => void
  onSelect: (id: string) => void
}) {
  return (
    <>
      <div className="ctrip__pagehead">
        <div>
          <p className="eyebrow">Step 1 · Choose your months</p>
          <h2>When would you like to travel?</h2>
        </div>
        <div className="ctrip__months" role="group" aria-label="Preferred travel months">
          <label className="ctrip-month">
            <span>From</span>
            <select value={fromMonth} onChange={(e) => onFromChange(Number(e.target.value))}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </label>
          <span className="ctrip__months-sep" aria-hidden="true">–</span>
          <label className="ctrip-month">
            <span>To</span>
            <select value={toMonth} onChange={(e) => onToChange(Number(e.target.value))}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="ctrip__suggest-head">
        <p className="ctrip__suggest-title">
          {suggestions.length} suggested {suggestions.length === 1 ? 'journey' : 'journeys'} for {periodLabel}
        </p>
        <p className="ctrip__suggest-hint">Pick one to see the day-by-day plan, then make it yours.</p>
      </div>

      {suggestions.length ? (
        <div className="ctrip__suggestions">
          {suggestions.map((s, i) => (
            <Reveal key={s.id} delay={(i % 2) * 80}>
              <button
                type="button"
                className="ctrip-sug"
                onClick={() => onSelect(s.id)}
                aria-label={`View details and customise ${s.title}`}
              >
                <div className="ctrip-sug__img">
                  <img src={s.img} alt={s.alt} loading="lazy" />
                  <span className="ctrip-sug__badge">{s.days} days · {s.nights} nights</span>
                </div>
                <div className="ctrip-sug__body">
                  <p className="ctrip-sug__meta">From USD {s.price.toLocaleString('en-US')} pp · Best {s.bestMonths}</p>
                  <h3>{s.title}</h3>
                  <p className="ctrip-sug__route">{s.route.join(' · ')}</p>
                  <p className="ctrip-sug__text">{s.summary}</p>
                  <ul className="ctrip-sug__tags" aria-label="Journey highlights">
                    {s.highlights.slice(0, 3).map((h) => <li key={h}>{h}</li>)}
                  </ul>
                  <div className="ctrip-sug__foot">
                    <span className="ctrip-sug__style">{s.styleLabel}</span>
                    <span className="btn-split ctrip-sug__cta" aria-hidden="true">
                      <span className="btn-split__label">View &amp; customise</span>
                      <span className="btn-split__icon">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                    </span>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="ctrip__nosug">
          <p>No sample journeys match those months yet.</p>
          <button type="button" onClick={() => { onFromChange(1); onToChange(12) }}>Show all months</button>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ Step 2: details + editor */

function TripDetail({
  suggestion,
  periodLabel,
  onBack,
}: {
  suggestion: TripSuggestion
  periodLabel: string
  onBack: () => void
}) {
  return (
    <>
      <div className="ctrip__detailbar">
        <button type="button" className="ctrip__back" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M14 8H3M7 4 3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          All suggestions
        </button>
        <p className="ctrip__period">Planning for {periodLabel}</p>
      </div>

      <div className="ctrip__detailhead">
        <div>
          <p className="eyebrow">Suggested journey · {suggestion.days} days / {suggestion.nights} nights</p>
          <h2>{suggestion.title}</h2>
          <p className="ctrip__detailintro">{suggestion.summary}</p>
          <p className="ctrip__detailroute">{suggestion.route.join(' · ')}</p>
          <ul className="ctrip__meta">
            <li>From USD {suggestion.price.toLocaleString('en-US')} pp</li>
            <li>{suggestion.styleLabel}</li>
            <li>Best {suggestion.bestMonths}</li>
          </ul>
        </div>
        <div className="ctrip__detailimg">
          <img src={suggestion.img} alt={suggestion.alt} />
        </div>
      </div>

      <div className="ctrip__plangrid">
        <div className="ctrip__itinerary">
          <div className="ctrip__secthead">
            <h3>Suggested day-by-day plan</h3>
            <p>Open any day for the details. It’s a starting point — edit it below.</p>
          </div>
          <div className="ctrip__days">
            {suggestion.itinerary.map((d) => (
              <details className="ctrip-day" key={d.day} open={d.day === 1}>
                <summary>
                  <span className="ctrip-day__num">{String(d.day).padStart(2, '0')}</span>
                  <span className="ctrip-day__title">
                    <strong>{d.title}</strong>
                    <span>{d.label}</span>
                  </span>
                  <span className="ctrip-day__chev" aria-hidden="true" />
                </summary>
                <div className="ctrip-day__body">
                  <p>{d.text}</p>
                  {d.meta && <p className="ctrip-day__meta">{d.meta}</p>}
                </div>
              </details>
            ))}
          </div>
        </div>

        <aside className="ctrip__included" aria-label="What is included">
          <h3>What’s included</h3>
          <ul>
            {suggestion.included.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="ctrip__included-note">
            <span>Sample price</span>
            <strong>USD {suggestion.price.toLocaleString('en-US')} pp</strong>
            <small>Based on {suggestion.nights} nights. Your final quote depends on your dates, hotels and group size.</small>
          </div>
        </aside>
      </div>

      <div className="ctrip__editor">
        <div className="ctrip__editor-head">
          <div>
            <p className="eyebrow">Step 2 · Make it yours</p>
            <h3>Edit the details and send it to us</h3>
          </div>
          <p>Turn stops on or off, change nights, pick your style and interests — we’ll tailor the plan around you.</p>
        </div>
        <SuggestionBuilder suggestion={suggestion} periodLabel={periodLabel} />
      </div>
    </>
  )
}

function SuggestionBuilder({ suggestion, periodLabel }: { suggestion: TripSuggestion; periodLabel: string }) {
  const uid = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const stops = stopsForSuggestion(suggestion)
  const planTemplate = (): Record<string, PlanEntry> =>
    Object.fromEntries(stops.map((s) => [s.id, { included: true, nights: s.nights }]))
  const [plan, setPlan] = useState<Record<string, PlanEntry>>(planTemplate)
  const [style, setStyle] = useState<TripStyleId>(suggestion.styleId)
  const [interests, setInterests] = useState<TripInterestId[]>([...suggestion.interests])
  const [travellers, setTravellers] = useState(2)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'form' })
  const [sending, setSending] = useState(false)

  /* Walk the stops in route order to work out each one's day range and the running totals. */
  const ranges: Record<string, { start: number; end: number } | null> = {}
  let cursor = 1
  for (const stop of stops) {
    const entry = plan[stop.id]
    if (!entry.included) {
      ranges[stop.id] = null
      continue
    }
    ranges[stop.id] = { start: cursor, end: cursor + entry.nights - 1 }
    cursor += entry.nights
  }
  const included = stops.filter((s) => plan[s.id].included)
  const totalNights = cursor - 1
  const totalDays = included.length ? totalNights + 1 : 0
  const estimate = estimateForNights(suggestion.price, suggestion.nights, totalNights)
  const styleLabel = TRIP_STYLES.find((s) => s.id === style)?.label ?? ''
  const interestLabels = TRIP_INTERESTS.filter((i) => interests.includes(i.id)).map((i) => i.label)

  const toggleStop = (id: string) => {
    setPlan((prev) => ({ ...prev, [id]: { ...prev[id], included: !prev[id].included } }))
    if (status.kind === 'error') setStatus({ kind: 'form' })
  }

  const changeNights = (id: string, delta: number) => {
    const stop = stops.find((s) => s.id === id)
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
    setPlan(planTemplate())
    setStyle(suggestion.styleId)
    setInterests([...suggestion.interests])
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
    const interestsValue = interestLabels.length ? interestLabels.join(', ') : 'Open to suggestions'
    const summary = [
      'Customised private journey request',
      `Suggested journey: ${suggestion.title}`,
      `Preferred period: ${periodLabel}`,
      v('month') ? `Preferred travel month: ${monthLabel}` : '',
      `Duration: ${duration}`,
      `Route: ${routeSummary}`,
      `Travel style: ${styleLabel}`,
      `Interests: ${interestsValue}`,
      `Travellers: ${travellers}`,
      `Guide price: ${guidePrice}`,
      v('message') ? `Notes: ${v('message')}` : '',
    ].filter(Boolean).join('\n')

    const details = {
      Trip: `${suggestion.title} — customised private journey`,
      'Preferred period': periodLabel,
      Duration: duration,
      Route: routeSummary,
      'Travel style': styleLabel,
      Interests: interestsValue,
      Travellers: String(travellers),
      'Guide price': guidePrice,
      Name: v('name'),
      Email: v('email'),
      Phone: v('phone') || '—',
      Notes: v('message') || '—',
    }
    const subject = `Customised trip request: ${suggestion.title} — ${v('name')}`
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
          trip: `${suggestion.title} — customised private journey`,
          departure: periodLabel,
          preferredPeriod: periodLabel,
          travellers,
          duration,
          route: routeSummary,
          travelStyle: styleLabel,
          interests: interestsValue,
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
    <div className="ctrip__builder">
      <Reveal className="ctrip__left">
        <div className="ctrip__col-head">
          <h3>Your stops and nights</h3>
          <p>Turn stops on or off, and add as many nights as you like.</p>
        </div>

        <div className="ctrip__stops">
          {stops.map((stop) => {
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
                      : 'Skipped'}
                  </p>
                  <h4>{stop.name}</h4>
                  <p className="ctrip-stop__text">{stop.summary}</p>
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
            <button type="button" className="ct__again" onClick={resetForm}>Send another request</button>
          </div>
        ) : (
          <>
            <div className="ctrip__summary">
              <div className="ctrip__summary-head">
                <p className="eyebrow">Your customised journey</p>
                <button type="button" className="ctrip__reset" onClick={resetPlan}>Reset to sample</button>
              </div>
              <h3>{suggestion.title}</h3>
              <p className="ctrip__stats" aria-live="polite">
                <strong>{totalDays} days</strong> · <strong>{totalNights} nights</strong> · {included.length} of {stops.length} stops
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
                <div><dt>Period</dt><dd>{periodLabel}</dd></div>
                <div><dt>Travel style</dt><dd>{styleLabel}</dd></div>
                <div><dt>Interests</dt><dd>{interestLabels.length ? interestLabels.join(', ') : 'Open to suggestions'}</dd></div>
              </dl>

              <div className="ctrip__estimate">
                <span>Rough guide price</span>
                <strong>{included.length ? `from ${money(estimate)} pp` : '—'}</strong>
                <small>Based on the sample’s USD {suggestion.price.toLocaleString('en-US')} per person for {suggestion.nights} nights. We confirm a final quote for your dates, rooms and group size.</small>
              </div>
            </div>

            <form ref={formRef} className="ctrip__form" onSubmit={onSubmit} noValidate aria-busy={sending ? true : undefined}>
              <h4>Send your request</h4>
              <p className="ctrip__form-intro">Tell us who’s travelling and when. We’ll reply with a tailored plan and quote within one working day.</p>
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
  )
}
