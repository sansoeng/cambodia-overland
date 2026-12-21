import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { PageHero } from './Hero'
import SiteNav from './SiteNav'
import { Reveal, useFloatingLabel, usePinRefresh, useSquircles } from './motion'
import { contact } from './ContactPage'
import { apiUrl } from './apiBase'
import { images } from './siteImages'
import { homeCopy } from './siteDefaults'
import { lockScroll, scrollToTarget } from './smooth'
import {
  CUSTOM_TRIP_STOPS,
  SAMPLE_DAYS,
  SAMPLE_HIGHLIGHTS,
  SAMPLE_NIGHTS,
  SAMPLE_PRICE_PER_PERSON,
  STOP_LIBRARY,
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
type RequestStatus =
  | { kind: 'form' }
  | { kind: 'sending' }
  | { kind: 'sent'; name: string; email: string; viaEmail: boolean }
  | { kind: 'error' }
type TripDialog = 'none' | 'customise' | 'request'

const MAX_TRAVELLERS = 16
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
const MIN_LOADING_MS = 1200
const money = (n: number) => `$${n.toLocaleString('en-US')}`
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

const formatMonth = (value: string) => {
  if (!/^\d{4}-\d{2}$/.test(value)) return value
  const [year, month] = value.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const headingLines = () => {
  const lines = (homeCopy.customHeading || 'Cambodia Discovery,\nmade yours.').split('\n')
  return [lines[0] || 'Cambodia Discovery,', lines[1] || 'made yours.'] as const
}

/* Four season filters, styled like the Tour Packages listing filters. */
type TripPeriod = { id: string; label: string; period: string; months: number[] }
const TRIP_PERIODS: TripPeriod[] = [
  { id: 'jan-mar', label: 'Jan – Mar', period: 'January – March', months: [1, 2, 3] },
  { id: 'apr-jul', label: 'Apr – Jul', period: 'April – July', months: [4, 5, 6, 7] },
  { id: 'aug-oct', label: 'Aug – Oct', period: 'August – October', months: [8, 9, 10] },
  { id: 'nov-dec', label: 'Nov – Dec', period: 'November – December', months: [11, 12] },
]
const PERIOD_KEY = 'cambodia_customize_period'
const readPeriodIndex = () => {
  try {
    const i = Number(sessionStorage.getItem(PERIOD_KEY))
    return Number.isInteger(i) && i >= 0 && i < TRIP_PERIODS.length ? i : 0
  } catch {
    return 0
  }
}
const rememberPeriodIndex = (index: number) => {
  try {
    sessionStorage.setItem(PERIOD_KEY, String(index))
  } catch {}
}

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

/** Short Contact Us block under the customiser (replaces the full scrolling site footer on this page). */
function CustomTripContact() {
  return (
    <footer className="ctrip-contact" id="contact" aria-labelledby="ctrip-contact-title">
      <div className="ctrip-contact__inner">
        <div className="ctrip-contact__intro">
          <p className="eyebrow">Questions about your trip?</p>
          <h2 id="ctrip-contact-title">Contact Us</h2>
          <p>Tell us your dates and we’ll help shape the route. We usually reply within one working day.</p>
        </div>
        <dl className="ctrip-contact__details">
          <div><dt>Email</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
          <div><dt>Phone</dt><dd><a href={contact.phoneHref}>{contact.phone}</a></dd></div>
          <div><dt>WhatsApp</dt><dd><a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{contact.whatsappDisplay}</a></dd></div>
        </dl>
      </div>
      <div className="ctrip-contact__bar">
        <p>© 2026 Cambodia Overland · All rights reserved.</p>
        <nav className="ctrip-contact__links" aria-label="Contact and legal">
          <a href="#/contact">Contact page</a>
          <a href="#/privacy">Privacy Policy</a>
          <a href="#/terms">Terms &amp; Conditions</a>
        </nav>
        <button type="button" className="ctrip-contact__top" onClick={() => scrollToTarget(0)}>Back to top</button>
      </div>
    </footer>
  )
}

/** #/customize and #/customize/<suggestion-id> — pick travel dates, choose a suggested journey, edit and send it. */
export default function CustomTripPage({ slug }: { slug?: string }) {
  const root = useRef<HTMLDivElement>(null)
  useSquircles(root)
  usePinRefresh()
  const lines = headingLines()
  const [periodIndex, setPeriodIndexState] = useState(readPeriodIndex)
  const setPeriodIndex = (index: number) => {
    setPeriodIndexState(index)
    rememberPeriodIndex(index)
  }

  const period = TRIP_PERIODS[periodIndex] ?? TRIP_PERIODS[0]
  const suggestions = TRIP_SUGGESTIONS.filter((s) => s.months.some((m) => period.months.includes(m)))
  const selected = slug ? TRIP_SUGGESTIONS.find((s) => s.id === slug) ?? null : null

  // Real hash routes: the app's page transition (and browser Back) handles the planner ↔ journey detail switch.
  const openSuggestion = (id: string) => {
    window.location.hash = `#/customize/${encodeURIComponent(id)}`
  }
  const closeSuggestion = () => {
    window.location.hash = '#/customize'
  }

  return (
    <div className={`listing ctrip-page${selected ? ' ctrip-detail-page' : ''}`} ref={root} data-bg-root>
      {selected ? (
        <SiteNav tone="dark" />
      ) : (
        <PageHero
          img={images.about.hero}
          alt="Monks in saffron robes at Angkor"
          lines={[lines[0], lines[1]]}
          intro={homeCopy.customIntro}
        />
      )}
      <main>
        {selected ? (
          <TripDetail key={selected.id} suggestion={selected} periodLabel={period.period} onBack={closeSuggestion} />
        ) : (
          <section className="ctrip ctrip--page" id="ctrip-workspace" aria-label="Customise your Cambodia journey">
            <MonthPlanner
              periodIndex={periodIndex}
              periodLabel={period.period}
              suggestions={suggestions}
              onPeriodChange={setPeriodIndex}
              onSelect={openSuggestion}
            />
          </section>
        )}
      </main>
      <CustomTripContact />
    </div>
  )
}

/* ------------------------------------------------------------------ Step 1: month filter + suggestions */

/** Suggested-journey banner: its pill label tracks the cursor over the photo on fine pointers. */
function SuggestionCard({ suggestion, onSelect }: { suggestion: TripSuggestion; onSelect: (id: string) => void }) {
  const card = useRef<HTMLButtonElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)
  useFloatingLabel(card, label, media)
  return (
    <button
      ref={card}
      type="button"
      className="ctrip-sug"
      onClick={() => onSelect(suggestion.id)}
      aria-label={`View details and customise ${suggestion.title}`}
    >
      <div className="ctrip-sug__img" ref={media}>
        <img src={suggestion.img} alt={suggestion.alt} loading="lazy" />
        <div className="ctrip-sug__overlay" aria-hidden="true">
          <div className="ctrip-sug__label" ref={label}>
            <span className="pill">View &amp; customise</span>
            <span className="pill pill--icon">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </span>
          </div>
        </div>
      </div>
      <h3>{suggestion.title}</h3>
    </button>
  )
}

function MonthPlanner({
  periodIndex,
  periodLabel,
  suggestions,
  onPeriodChange,
  onSelect,
}: {
  periodIndex: number
  periodLabel: string
  suggestions: TripSuggestion[]
  onPeriodChange: (index: number) => void
  onSelect: (id: string) => void
}) {
  return (
    <>
      <div className="ctrip__pagehead">
        <div>
          <p className="eyebrow">Step 1 · Choose your months</p>
          <h2>When would you like to travel?</h2>
        </div>
        <div className="ctrip__filterbar" role="group" aria-label="Preferred travel period">
          {TRIP_PERIODS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="ctrip__filter"
              aria-pressed={periodIndex === i}
              aria-label={p.period}
              onClick={() => onPeriodChange(i)}
            >{p.label}</button>
          ))}
        </div>
      </div>

      <div className="ctrip__suggest-head">
        <p className="ctrip__suggest-title" aria-live="polite">
          {suggestions.length} suggested {suggestions.length === 1 ? 'journey' : 'journeys'} for {periodLabel}
        </p>
      </div>

      {suggestions.length ? (
        <div className="ctrip__suggestions">
          {suggestions.map((s, i) => (
            <Reveal key={`${s.id}-${periodLabel}`} delay={(i % 3) * 80}>
              <SuggestionCard suggestion={s} onSelect={onSelect} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="ctrip__nosug">
          <p>No sample journeys match this period yet.</p>
          <button type="button" onClick={() => onPeriodChange(0)}>View January – March</button>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ Step 2: details + dialogs */

type JourneyState = { plan: Record<string, PlanEntry>; style: TripStyleId; interests: TripInterestId[] }

const deriveJourney = (suggestion: TripSuggestion, stops: ReturnType<typeof stopsForSuggestion>, state: JourneyState) => {
  const ranges: Record<string, { start: number; end: number } | null> = {}
  let cursor = 1
  for (const stop of stops) {
    const entry = state.plan[stop.id] ?? { included: true, nights: stop.nights }
    if (!entry.included) {
      ranges[stop.id] = null
      continue
    }
    ranges[stop.id] = { start: cursor, end: cursor + entry.nights - 1 }
    cursor += entry.nights
  }
  const included = stops.filter((s) => state.plan[s.id]?.included)
  const totalNights = cursor - 1
  const totalDays = included.length ? totalNights + 1 : 0
  const estimate = estimateForNights(suggestion.price, suggestion.nights, totalNights)
  const styleLabel = TRIP_STYLES.find((s) => s.id === state.style)?.label ?? ''
  const interestLabels = TRIP_INTERESTS.filter((i) => state.interests.includes(i.id)).map((i) => i.label)
  return { ranges, included, totalNights, totalDays, estimate, styleLabel, interestLabels }
}

const dayRangeLabel = (range: { start: number; end: number } | null | undefined) =>
  range ? (range.start === range.end ? `Day ${range.start}` : `Days ${range.start}–${range.end}`) : ''

/** Shared dialog behaviour: lock page scroll, focus the close button and close on Esc. */
function useDialogOpen(open: boolean, onClose: () => void, closeRef: RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const raf = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }))
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey, true)
      lockScroll(false)
    }
  }, [open, onClose, closeRef])
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
}

function ArrowIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function TripDetail({
  suggestion,
  periodLabel,
  onBack,
}: {
  suggestion: TripSuggestion
  periodLabel: string
  onBack: () => void
}) {
  const stops = useMemo(() => stopsForSuggestion(suggestion), [suggestion])
  const [plan, setPlan] = useState<Record<string, PlanEntry>>(() =>
    Object.fromEntries(stops.map((s) => [s.id, { included: true, nights: s.nights }])),
  )
  const [style, setStyle] = useState<TripStyleId>(suggestion.styleId)
  const [interests, setInterests] = useState<TripInterestId[]>([...suggestion.interests])
  const [openDays, setOpenDays] = useState<Set<number>>(() => new Set(suggestion.itinerary[0] ? [suggestion.itinerary[0].day] : []))
  const [dialog, setDialog] = useState<TripDialog>('none')
  const dayUid = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)

  const openCustomise = useCallback(() => setDialog('customise'), [])
  const closeDialog = useCallback(() => {
    setDialog('none')
    window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 80)
  }, [])
  const sendRequest = useCallback(() => setDialog('request'), [])
  const backToCustomise = useCallback(() => setDialog('customise'), [])

  const toggleStop = (id: string) => {
    setPlan((prev) => ({ ...prev, [id]: { ...prev[id], included: !prev[id].included } }))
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
    setPlan(Object.fromEntries(stops.map((s) => [s.id, { included: true, nights: s.nights }])))
    setStyle(suggestion.styleId)
    setInterests([...suggestion.interests])
  }
  const toggleDay = (day: number) => {
    setOpenDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  const gallery = [
    { src: suggestion.img, alt: suggestion.alt },
    ...suggestion.stops.map((st) => {
      const stop = STOP_LIBRARY[st.id]
      return { src: stop.img, alt: stop.alt }
    }),
  ].filter((g, i, list) => g.src && list.findIndex((x) => x.src === g.src) === i).slice(0, 3)

  // One photo per itinerary day, following the same stop order as the journey (the last day stays at the final stop).
  const dayPhotos = useMemo(() => {
    const srcs: string[] = []
    suggestion.stops.forEach((st) => {
      const stop = STOP_LIBRARY[st.id]
      if (stop) for (let n = 0; n < st.nights; n += 1) srcs.push(stop.img)
    })
    const lastStop = suggestion.stops.length ? STOP_LIBRARY[suggestion.stops[suggestion.stops.length - 1].id] : null
    while (srcs.length < suggestion.days) srcs.push(lastStop?.img || suggestion.img)
    return srcs
  }, [suggestion])

  return (
    <>
      <header className="pd__head ctrip-pd__head">
        <button type="button" className="ctrip__back ctrip-pd__back" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M14 8H3M7 4 3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          All suggestions
        </button>
        <p className="eyebrow">Suggested journey · Planning for {periodLabel}</p>
        <h1>{suggestion.title}</h1>
      </header>

      <div className="pd__gwrap">
        <div className="pd__gallery ctrip-pd__gallery" aria-hidden="true">
          {gallery.map((g, i) => (
            <div className={`pd__gbtn is-${i + 1}`} key={`${g.src}-${i}`}>
              <img src={g.src} alt={g.alt} />
            </div>
          ))}
        </div>
      </div>

      <div className="pd__body ctrip-pd__body">
        <div className="pd__main ctrip-pd__main">
          <p className="pd__label">Journey Overview</p>
          <p className="pd__lead">{suggestion.summary}</p>
          <hr />
          <h2 className="pd__h3">Suggested itinerary</h2>
          <div className="ctrip-days ctrip-days--pd">
            {suggestion.itinerary.map((d, index) => {
              const isOpen = openDays.has(d.day)
              const btnId = `${dayUid}-day-${d.day}`
              const panelId = `${dayUid}-day-panel-${d.day}`
              return (
                <article className={`ctrip-day${isOpen ? ' is-open' : ''}`} key={d.day}>
                  <button
                    type="button"
                    id={btnId}
                    className="ctrip-day__summary"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleDay(d.day)}
                  >
                    <span className="ctrip-day__img" aria-hidden="true">
                      <img src={dayPhotos[index] || suggestion.img} alt="" loading="lazy" />
                    </span>
                    <span className="ctrip-day__title">
                      <span className="ctrip-day__eyebrow">Day {String(d.day).padStart(2, '0')} · {d.label}</span>
                      <strong>{d.title}</strong>
                      {d.meta && <span className="ctrip-day__peek">{d.meta}</span>}
                    </span>
                    <span className="ctrip-day__plus" aria-hidden="true">
                      <svg viewBox="0 0 20 20" width="18" height="18" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                    </span>
                  </button>
                  <div className={`ctrip-day__panel${isOpen ? ' is-open' : ''}`} id={panelId} role="region" aria-labelledby={btnId} inert={!isOpen}>
                    <div className="ctrip-day__panel-inner">
                      <div className="ctrip-day__body">
                        <p>{d.text}</p>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <hr />
          <h2 className="pd__h3">What’s included</h2>
          <Reveal>
            <ul className="pd__list">
              {suggestion.included.map((item, i) => (
                <li key={item} style={{ '--i': i } as CSSProperties}>
                  <svg className="pd__check" viewBox="0 0 28 28" width={28} height={28} aria-hidden="true">
                    <circle cx="14" cy="14" r="13" pathLength={1} />
                    <path d="M9 14.5l3.2 3.2L19 11" pathLength={1} />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <aside className="pd__book ctrip-pd__book" aria-label="Plan summary">
          <div className="pd__price">
            <div>
              <strong>from USD {suggestion.price.toLocaleString('en-US')}</strong>
              <span>per person</span>
            </div>
            <em>{suggestion.days} days</em>
          </div>
          <div className="pd__date">
            <svg className="pd__date-svg" viewBox="0 0 24 24" width={40} height={40} fill="none" aria-hidden="true">
              <path d="M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM4 10h16M8 3.5v4M16 3.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <span>Best months</span>
              <strong>{suggestion.bestMonths}</strong>
            </div>
          </div>
          <button ref={triggerRef} type="button" className="btn-split ctrip-pd__cta" onClick={openCustomise}>
            <span className="btn-split__label">Customise this trip</span>
            <span className="btn-split__icon" aria-hidden="true"><ArrowIcon /></span>
          </button>
          <small>Change stops, nights and style in the customiser. No payment now.</small>
        </aside>
      </div>

      <CustomiseDialog
        open={dialog === 'customise'}
        onClose={closeDialog}
        onSend={sendRequest}
        suggestion={suggestion}
        periodLabel={periodLabel}
        stops={stops}
        plan={plan}
        style={style}
        interests={interests}
        onToggleStop={toggleStop}
        onChangeNights={changeNights}
        onStyle={setStyle}
        onToggleInterest={toggleInterest}
        onReset={resetPlan}
      />
      <RequestDialog
        open={dialog === 'request'}
        onClose={closeDialog}
        onBack={backToCustomise}
        suggestion={suggestion}
        periodLabel={periodLabel}
        stops={stops}
        plan={plan}
        style={style}
        interests={interests}
      />
    </>
  )
}

function CustomiseDialog({
  open,
  onClose,
  onSend,
  suggestion,
  periodLabel,
  stops,
  plan,
  style,
  interests,
  onToggleStop,
  onChangeNights,
  onStyle,
  onToggleInterest,
  onReset,
}: {
  open: boolean
  onClose: () => void
  onSend: () => void
  suggestion: TripSuggestion
  periodLabel: string
  stops: ReturnType<typeof stopsForSuggestion>
  plan: Record<string, PlanEntry>
  style: TripStyleId
  interests: TripInterestId[]
  onToggleStop: (id: string) => void
  onChangeNights: (id: string, delta: number) => void
  onStyle: (style: TripStyleId) => void
  onToggleInterest: (id: TripInterestId) => void
  onReset: () => void
}) {
  const uid = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useSquircles(rootRef)
  useDialogOpen(open, onClose, closeRef)
  const journey = deriveJourney(suggestion, stops, { plan, style, interests })

  return createPortal(
    <div ref={rootRef} className={`pd-dlg ctrip-dlg-modal${open ? ' is-open' : ''}`} inert={!open} onClick={onClose}>
      <div className="pd-dlg__panel ctrip-dlg__panel" role="dialog" aria-modal="true" aria-labelledby={`${uid}-title`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="pd-dlg__close" type="button" aria-label="Close" onClick={onClose}><CloseIcon /></button>
        <div className="pd-dlg__sheet" data-squircle="36">
          <div className="bk__body" data-lenis-prevent>
            <div className="ctrip ctrip-dlg">
              <div className="ctrip-dlg__head">
                <p className="bk__eyebrow">Customise your journey · {periodLabel}</p>
                <h2 id={`${uid}-title`}>{suggestion.title}</h2>
              </div>

              <div className="ctrip__builder">
                <div className="ctrip__left">
                  <div className="ctrip__stops">
                    {stops.map((stop, index) => {
                      const entry = plan[stop.id]
                      const daysLabel = dayRangeLabel(journey.ranges[stop.id])
                      return (
                        <article className={`ctrip-stop${entry.included ? '' : ' is-off'}`} key={stop.id} style={{ '--i': index } as CSSProperties}>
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
                              onClick={() => onToggleStop(stop.id)}
                            >
                              <span className="ctrip-toggle__track" aria-hidden="true"><span /></span>
                              <span>{entry.included ? 'Included' : 'Add stop'}</span>
                            </button>
                            <div className="bk__stepper ctrip-stop__stepper" role="group" aria-label={`Nights in ${stop.name}`}>
                              <button
                                type="button"
                                aria-label={`One night fewer in ${stop.name}`}
                                disabled={!entry.included || entry.nights <= 1}
                                onClick={() => onChangeNights(stop.id, -1)}
                              >−</button>
                              <output key={entry.nights}>{entry.nights} {entry.nights === 1 ? 'night' : 'nights'}</output>
                              <button
                                type="button"
                                aria-label={`One more night in ${stop.name}`}
                                disabled={!entry.included || entry.nights >= stop.maxNights}
                                onClick={() => onChangeNights(stop.id, 1)}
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
                              onChange={() => onStyle(s.id)}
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
                              onClick={() => onToggleInterest(it.id)}
                            >{it.label}</button>
                          )
                        })}
                      </div>
                    </fieldset>
                  </div>
                </div>

                <aside className="ctrip__panel ctrip__summary ctrip-dlg__summary" aria-label="Your customised journey">
                  <div className="ctrip__summary-head">
                    <p className="eyebrow">Your customised journey</p>
                    <button type="button" className="ctrip__reset" onClick={onReset}>Reset to sample</button>
                  </div>
                  <h3>Your journey</h3>
                  <p className="ctrip__stats" aria-live="polite">
                    <strong key={`days-${journey.totalDays}`}>{journey.totalDays} days</strong> · <strong key={`nights-${journey.totalNights}`}>{journey.totalNights} nights</strong> · <span key={`stops-${journey.included.length}`} className="ctrip__stats-stops">{journey.included.length} of {stops.length} stops</span>
                  </p>

                  {journey.included.length ? (
                    <ol className="ctrip__route" aria-label="Stops in your customised journey">
                      {journey.included.map((stop, index) => {
                        const nights = plan[stop.id].nights
                        return (
                          <li key={stop.id} style={{ '--i': index } as CSSProperties}>
                            <span className="ctrip__route-dot" aria-hidden="true" />
                            <div>
                              <strong>{stop.name}</strong>
                              <span>{dayRangeLabel(journey.ranges[stop.id])} · {nights} {nights === 1 ? 'night' : 'nights'}</span>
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
                    <div><dt>Travel style</dt><dd>{journey.styleLabel}</dd></div>
                    <div><dt>Interests</dt><dd>{journey.interestLabels.length ? journey.interestLabels.join(', ') : 'Open to suggestions'}</dd></div>
                  </dl>
                </aside>
              </div>

              <div className="bk__foot ctrip-dlg__foot">
                <div className="bk__total">
                  <span>{journey.totalDays} days · {journey.totalNights} nights · {journey.included.length} of {stops.length} stops</span>
                  <strong key={journey.included.length ? `price-${journey.estimate}` : 'price-empty'}>{journey.included.length ? `from ${money(journey.estimate)} pp` : '—'}</strong>
                  <small>Rough guide price. No payment now — we confirm a firm quote for your dates.</small>
                </div>
                <button type="button" className="btn-split is-light bk__submit" disabled={!journey.included.length || !open} onClick={onSend}>
                  <span className="btn-split__label">Send the request</span>
                  <span className="btn-split__icon" aria-hidden="true"><ArrowIcon /></span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function RequestDialog({
  open,
  onClose,
  onBack,
  suggestion,
  periodLabel,
  stops,
  plan,
  style,
  interests,
}: {
  open: boolean
  onClose: () => void
  onBack: () => void
  suggestion: TripSuggestion
  periodLabel: string
  stops: ReturnType<typeof stopsForSuggestion>
  plan: Record<string, PlanEntry>
  style: TripStyleId
  interests: TripInterestId[]
}) {
  const uid = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  useSquircles(rootRef)
  useDialogOpen(open, onClose, closeRef)
  const journey = deriveJourney(suggestion, stops, { plan, style, interests })
  const [travellers, setTravellers] = useState(2)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<RequestStatus>({ kind: 'form' })

  // A finished request resets to a fresh form the next time the dialog opens.
  useEffect(() => {
    if (open) return
    const t = window.setTimeout(() => {
      setStatus((s) => (s.kind === 'sent' || s.kind === 'error' ? { kind: 'form' } : s))
      setErrors({})
    }, 400)
    return () => window.clearTimeout(t)
  }, [open])

  const sending = status.kind === 'sending'

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending || !journey.included.length) return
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

    const monthValue = v('month')
    const monthLabel = monthValue ? formatMonth(monthValue) : ''
    const routeSummary = journey.included
      .map((s) => `${s.name} (${plan[s.id].nights} ${plan[s.id].nights === 1 ? 'night' : 'nights'})`)
      .join(' → ')
    const duration = `${journey.totalDays} days / ${journey.totalNights} nights`
    const guidePrice = `from ${money(journey.estimate)} per person (indicative)`
    const interestsValue = journey.interestLabels.length ? journey.interestLabels.join(', ') : 'Open to suggestions'
    const summary = [
      'Customised private journey request',
      `Suggested journey: ${suggestion.title}`,
      `Preferred period: ${periodLabel}`,
      v('month') ? `Preferred travel month: ${monthLabel}` : '',
      `Duration: ${duration}`,
      `Route: ${routeSummary}`,
      `Travel style: ${journey.styleLabel}`,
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
      'Travel style': journey.styleLabel,
      Interests: interestsValue,
      Travellers: String(travellers),
      'Guide price': guidePrice,
      Name: v('name'),
      Email: v('email'),
      Phone: v('phone') || '—',
      Notes: v('message') || '—',
    }
    const subject = `Customised trip request: ${suggestion.title} — ${v('name')}`
    const started = performance.now()
    const settle = () => wait(Math.max(0, MIN_LOADING_MS - (performance.now() - started)))
    setStatus({ kind: 'sending' })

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
          travelStyle: journey.styleLabel,
          interests: interestsValue,
          guidePrice,
          message: summary,
          source: window.location.href,
        }),
      })
      if (apiRes.ok) {
        await settle()
        form.reset()
        setTravellers(2)
        setStatus({ kind: 'sent', name: v('name'), email: v('email'), viaEmail: false })
        return
      }
    } catch {
      /* API offline locally or unreachable: fall through to Web3Forms / mailto */
    }

    if (!ACCESS_KEY) {
      const body = Object.entries(details).map(([k, val]) => `${k}: ${val}`).join('\n')
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      await settle()
      form.reset()
      setTravellers(2)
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
      await settle()
      form.reset()
      setTravellers(2)
      setStatus({ kind: 'sent', name: v('name'), email: v('email'), viaEmail: false })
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

  return createPortal(
    <div ref={rootRef} className={`pd-dlg bk${open ? ' is-open' : ''}`} inert={!open} onClick={onClose}>
      <div className="pd-dlg__panel bk__panel" role="dialog" aria-modal="true" aria-labelledby={`${uid}-title`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="pd-dlg__close" type="button" aria-label="Close" onClick={onClose}><CloseIcon /></button>
        <div className="pd-dlg__sheet" data-squircle="36">
          <div className="bk__body" data-lenis-prevent>
            {status.kind === 'sent' ? (
              <div className="bk__state bk__done" role="status">
                <svg className="bk__check" viewBox="0 0 88 88" aria-hidden="true">
                  <circle className="bk__check-ring" cx="44" cy="44" r="40" />
                  <path className="bk__check-tick" d="M28 45.5 38.5 56 61 33.5" />
                </svg>
                <h2 id={`${uid}-title`}>{status.viaEmail ? 'Almost done' : 'Request sent'}</h2>
                <p className="bk__lead">We’ll get back to you as soon as possible, usually within one working day.</p>
                {status.viaEmail ? (
                  <p>Thank you, {status.name}. Your email app should have opened with your request filled in. Just press send.</p>
                ) : (
                  <p>Thank you, {status.name}. We’ll reply to <strong>{status.email}</strong> with a tailored plan and quote for {periodLabel}. No payment is taken until you confirm.</p>
                )}
                <p className="bk__small">Questions in the meantime? Email <a href={`mailto:${contact.email}`}>{contact.email}</a> or call us on <a href={contact.phoneHref}>{contact.phone}</a>.</p>
                <button type="button" className="ct__again" onClick={onClose}>Back to the journey</button>
              </div>
            ) : (
              <>
                {sending && (
                  <div className="bk__state bk__loading" role="status">
                    <svg className="bk__spinner" viewBox="0 0 56 56" aria-hidden="true">
                      <circle className="bk__spinner-track" cx="28" cy="28" r="24" />
                      <circle className="bk__spinner-arc" cx="28" cy="28" r="24" />
                    </svg>
                    <p>Sending your request…</p>
                  </div>
                )}
                <form ref={formRef} className="bk__form" onSubmit={onSubmit} noValidate hidden={sending}>
                  <button type="button" className="ctrip__back ctrip-req__back" onClick={onBack}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M14 8H3M7 4 3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    Customise again
                  </button>
                  <p className="bk__eyebrow">Customise trip request</p>
                  <h2 id={`${uid}-title`}>Send your request</h2>
                  <div className="bk__trip">
                    <img src={suggestion.img} alt="" />
                    <div>
                      <strong>{suggestion.title}</strong>
                      <span>{journey.totalDays} days · {journey.totalNights} nights · {periodLabel}</span>
                    </div>
                  </div>
                  {journey.included.length > 0 && (
                    <p className="ctrip-req__route">
                      {journey.included.map((s) => `${s.name} (${plan[s.id].nights} ${plan[s.id].nights === 1 ? 'night' : 'nights'})`).join(' · ')}
                    </p>
                  )}

                  <div className="ct__grid bk__grid">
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
                      <span>Phone number <em>(optional)</em></span>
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
                      <textarea id={`${uid}-message`} name="message" rows={4} placeholder="Dietary needs, celebrations, must-see places…" />
                    </label>
                    {/* Honeypot for spam bots: hidden from people and screen readers. */}
                    <input type="checkbox" name="botcheck" className="bk__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                  </div>

                  {status.kind === 'error' && (
                    <p className="bk__error" role="alert">Sorry, we couldn’t send your request. Please try again, or email us at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
                  )}

                  <div className="bk__foot">
                    <div className="bk__total">
                      <span>Rough guide price</span>
                      <strong>{journey.included.length ? `from ${money(journey.estimate)} pp` : '—'}</strong>
                      <small>No payment now. We confirm availability and the final price first.</small>
                    </div>
                    <button type="submit" className="btn-split is-light bk__submit" disabled={sending || !journey.included.length}>
                      <span className="btn-split__label">{sending ? 'Sending…' : 'Send request'}</span>
                      <span className="btn-split__icon" aria-hidden="true"><ArrowIcon /></span>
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
