import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { PageHero } from './Hero'
import SiteNav, { socials } from './SiteNav'
import { Footer } from './sections'
import { Reveal, useFloatingLabel, usePinRefresh, useSquircles } from './motion'
import { contact } from './ContactPage'
import {
  cambodiaPath,
  lakePath,
  mekongPath,
  project,
  provincesPath,
  tonleSapRiverPath,
} from './cambodiaGeo'
import { apiUrl } from './apiBase'
import { images } from './siteImages'
import { homeCopy } from './siteDefaults'
import { lockScroll } from './smooth'
import {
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
 * Visitors pick their travel months on #/customize, open a suggested journey
 * to see its day-by-day details, then edit stops/nights/style and send the
 * request to us (/api/leads as kind "custom trip", with Web3Forms / mailto fallback).
 */

type PlanEntry = { included: boolean; nights: number }
type Field = 'name' | 'email'
type RequestStatus =
  | { kind: 'form' }
  | { kind: 'sending' }
  | { kind: 'sent'; name: string; email: string; viaEmail: boolean }
  | { kind: 'error' }
type TripDialog = 'none' | 'request'

const MAX_TRAVELLERS = 16
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
const MIN_LOADING_MS = 1200
const money = (n: number) => `USD ${n.toLocaleString('en-US')}`
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

const PACE_OPTIONS = [
  { id: 'as-is', label: 'As suggested' },
  { id: 'longer', label: '+1–2 days' },
  { id: 'shorter', label: 'Shorter' },
] as const
type PaceId = (typeof PACE_OPTIONS)[number]['id']

const STAY_OPTIONS = [
  { id: 'suggested', label: 'Suggested stays' },
  { id: 'boutique', label: 'Boutique' },
  { id: 'simple', label: 'Simple & local' },
] as const
type StayId = (typeof STAY_OPTIONS)[number]['id']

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

/* ------------------------------------------------------------------ Customise page */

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
      <Footer />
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

function smoothRoutePath(pts: [number, number][]) {
  const f = (v: number) => v.toFixed(1)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] ?? c
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return d
}

/** Compact dark-green route card embedded in the sticky booking sidebar. */
function MiniRouteMap({ stops, routeNames }: { stops: ReturnType<typeof stopsForSuggestion>; routeNames: string[] }) {
  const pts = useMemo(() => stops.map((s) => project([s.lon, s.lat])), [stops])
  const route = useMemo(() => (pts.length >= 2 ? smoothRoutePath(pts) : ''), [pts])
  if (!pts.length) return null
  return (
    <div className="ctrip-minimap" aria-label={`Route map: ${routeNames.join(' to ')}`}>
      <svg viewBox="20 18 560 472" role="img" aria-hidden="true">
        <path className="ctrip-minimap__kh" d={cambodiaPath} />
        <path className="ctrip-minimap__prov" d={provincesPath} />
        <path className="ctrip-minimap__lake" d={lakePath} />
        <path className="ctrip-minimap__river" d={mekongPath} />
        <path className="ctrip-minimap__river ctrip-minimap__river--thin" d={tonleSapRiverPath} />
        {route && <path className="ctrip-minimap__route" d={route} />}
        {stops.map((s, i) => {
          const [x, y] = pts[i]
          const left = s.mapLabel === 'l'
          const shortName = routeNames[i] || s.name.split(' & ')[0]
          return (
            <g key={s.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <circle className="ctrip-minimap__dot" r={i === 0 || i === stops.length - 1 ? 6.5 : 4.5} />
              <text
                className="ctrip-minimap__label"
                x={left ? -10 : 10}
                y={4}
                textAnchor={left ? 'end' : 'start'}
              >
                {shortName}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function AskStrip() {
  const instagram = socials.find((s) => s.label === 'Instagram')?.href || 'https://www.instagram.com/cambodiaoverland.travel/'
  return (
    <section className="ctrip-ask" aria-label="Questions before you request">
      <p className="ctrip-ask__title">Got questions first?</p>
      <div className="ctrip-ask__btns">
        <a className="ctrip-ask__btn" href={`mailto:${contact.email}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
          Email
        </a>
        <a className="ctrip-ask__btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" /></svg>
          WhatsApp
        </a>
        <a className="ctrip-ask__btn" href={instagram} target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" /></svg>
          Instagram
        </a>
      </div>
    </section>
  )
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
  const [plan] = useState<Record<string, PlanEntry>>(() =>
    Object.fromEntries(stops.map((s) => [s.id, { included: true, nights: s.nights }])),
  )
  const [style] = useState<TripStyleId>(suggestion.styleId)
  const [interests] = useState<TripInterestId[]>([...suggestion.interests])
  const [openDays, setOpenDays] = useState<Set<number>>(() => new Set(suggestion.itinerary[0] ? [suggestion.itinerary[0].day] : []))
  const [dialog, setDialog] = useState<TripDialog>('none')
  const dayUid = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)

  const openCustomise = useCallback(() => setDialog('request'), [])
  const closeDialog = useCallback(() => {
    setDialog('none')
    window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 80)
  }, [])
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
        <p className="eyebrow">Past guest trip · {periodLabel}</p>
        <h1>{suggestion.title}</h1>
        <ul className="ctrip-pd__facts" aria-label="Trip facts">
          <li>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></svg>
            {suggestion.days} days
          </li>
          {suggestion.route.length >= 2 && (
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.2" /></svg>
              {suggestion.route[0]} → {suggestion.route[suggestion.route.length - 1]}
            </li>
          )}
          <li>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></svg>
            Private
          </li>
          {suggestion.activityLevel && (
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 17 5-5 4 4 6-8 3 4" /></svg>
              {suggestion.activityLevel}
            </li>
          )}
        </ul>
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
          {suggestion.pastTripNote && (
            <p className="ctrip-pd__proven">{suggestion.pastTripNote}</p>
          )}
          {suggestion.route.length > 0 && (
            <ol className="ctrip-pd__route" aria-label="Suggested route">
              {suggestion.route.map((stopName, i) => (
                <li key={stopName}>
                  <span>{stopName}</span>
                  {i < suggestion.route.length - 1 && (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  )}
                </li>
              ))}
            </ol>
          )}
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
                      <img src={d.img || dayPhotos[index] || suggestion.img} alt="" loading="lazy" />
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
          <ul className="pd__list ctrip-pd__list ctrip-pd__list--cols">
            {suggestion.included.map((item) => (
              <li key={item}>
                <svg className="pd__check" viewBox="0 0 28 28" width={24} height={24} aria-hidden="true">
                  <circle cx="14" cy="14" r="13" pathLength={1} />
                  <path d="M9 14.5l3.2 3.2L19 11" pathLength={1} />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {suggestion.exclusionsLine && (
            <p className="ctrip-pd__excl"><strong>Not included:</strong> {suggestion.exclusionsLine}</p>
          )}
          {suggestion.stayNote && (
            <p className="ctrip-pd__staynote">{suggestion.stayNote}</p>
          )}
        </div>

        <aside className="pd__book ctrip-pd__book" aria-label="Plan summary">
          <div className="pd__price">
            <span className="pd-price-line is-lg">
              <span className="pd-price-line__from">From</span>
              <strong>{money(suggestion.price)}</strong>
              <span className="pd-price-line__unit">per person</span>
            </span>
            <em>Free tailored quote · no payment now</em>
          </div>
          <div className="pd__date ctrip-pd__date">
            <svg className="pd__date-svg" viewBox="0 0 24 24" width={40} height={40} fill="none" aria-hidden="true">
              <path d="M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM4 10h16M8 3.5v4M16 3.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <span>Best season</span>
              <strong>{suggestion.bestMonths}</strong>
            </div>
          </div>
          <button ref={triggerRef} type="button" className="btn-split ctrip-pd__cta" onClick={openCustomise}>
            <span className="btn-split__label">Customise this trip</span>
            <span className="btn-split__icon" aria-hidden="true"><ArrowIcon /></span>
          </button>
          <MiniRouteMap stops={stops} routeNames={suggestion.route} />
        </aside>
      </div>

      <AskStrip />

      <RequestDialog
        open={dialog === 'request'}
        onClose={closeDialog}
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

function RequestDialog({
  open,
  onClose,
  suggestion,
  periodLabel,
  stops,
  plan,
  style,
  interests,
}: {
  open: boolean
  onClose: () => void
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
  const [pace, setPace] = useState<PaceId>('as-is')
  const [stayTier, setStayTier] = useState<StayId>('suggested')
  const [travelWindow, setTravelWindow] = useState(periodLabel)
  const [startDate, setStartDate] = useState('')
  const [selectedTweaks, setSelectedTweaks] = useState<string[]>([])
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<RequestStatus>({ kind: 'form' })

  useEffect(() => {
    setTravelWindow(periodLabel)
  }, [periodLabel])

  const toggleTweak = (tweak: string) => {
    setSelectedTweaks((prev) => (prev.includes(tweak) ? prev.filter((t) => t !== tweak) : [...prev, tweak]))
  }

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

  const resetCustomFields = () => {
    setTravellers(2)
    setPace('as-is')
    setStayTier('suggested')
    setTravelWindow(periodLabel)
    setStartDate('')
    setSelectedTweaks([])
  }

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

    const paceLabel = PACE_OPTIONS.find((p) => p.id === pace)?.label ?? 'Keep as suggested'
    const stayLabel = STAY_OPTIONS.find((s) => s.id === stayTier)?.label ?? 'Keep suggested stays'
    const tweaksLabel = selectedTweaks.length ? selectedTweaks.join('; ') : 'None selected'
    const dateLabel = startDate ? `${travelWindow} (around ${startDate})` : travelWindow

    const routeSummary = journey.included
      .map((s) => `${s.name} (${plan[s.id].nights} ${plan[s.id].nights === 1 ? 'night' : 'nights'})`)
      .join(' → ')
    const duration = `${journey.totalDays} days / ${journey.totalNights} nights`
    const guidePrice = `from ${money(journey.estimate)} per person (indicative)`
    const interestsValue = journey.interestLabels.length ? journey.interestLabels.join(', ') : 'Open to suggestions'
    const summary = [
      'Customised private journey request',
      `Suggested journey: ${suggestion.title}`,
      `Preferred dates: ${dateLabel}`,
      `Duration: ${duration} (${paceLabel})`,
      `Route: ${routeSummary}`,
      `Stays: ${stayLabel}`,
      `Small tweaks: ${tweaksLabel}`,
      `Travel style: ${journey.styleLabel}`,
      `Interests: ${interestsValue}`,
      `Travellers: ${travellers}`,
      `Guide price: ${guidePrice}`,
      v('message') ? `Notes: ${v('message')}` : '',
    ].filter(Boolean).join('\n')

    const details = {
      Trip: `${suggestion.title} — customised private journey`,
      'Preferred dates': dateLabel,
      Duration: `${duration} (${paceLabel})`,
      Route: routeSummary,
      Stays: stayLabel,
      'Small tweaks': tweaksLabel,
      'Travel style': journey.styleLabel,
      Interests: interestsValue,
      Travellers: String(travellers),
      'Guide price': guidePrice,
      Name: v('name'),
      Email: v('email'),
      'Phone / WhatsApp': v('phone') || '—',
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
          departure: dateLabel,
          preferredPeriod: dateLabel,
          travellers,
          duration: `${duration} (${paceLabel})`,
          route: routeSummary,
          travelStyle: `${stayLabel} · ${journey.styleLabel}`,
          interests: interestsValue,
          guidePrice,
          message: summary,
          source: window.location.href,
        }),
      })
      if (apiRes.ok) {
        await settle()
        form.reset()
        resetCustomFields()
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
      resetCustomFields()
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
      resetCustomFields()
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
                  <p className="bk__eyebrow">Customise request</p>
                  <h2 id={`${uid}-title`}>Make light tweaks</h2>
                  <div className="bk__trip">
                    <img src={suggestion.img} alt="" />
                    <div>
                      <strong>{suggestion.title}</strong>
                      <span>{journey.totalDays} days · {journey.totalNights} nights · Best season {suggestion.bestMonths}</span>
                    </div>
                  </div>
                  {journey.included.length > 0 && (
                    <p className="ctrip-req__route">
                      {journey.included.map((s) => `${s.name} (${plan[s.id].nights} ${plan[s.id].nights === 1 ? 'night' : 'nights'})`).join(' · ')}
                    </p>
                  )}

                  <div className="ctrip-req__custom">
                    <fieldset className="ctrip-req__group">
                      <legend>Length</legend>
                      <div className="ctrip-req__pills">
                        {PACE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className="ctrip-req__pill"
                            aria-pressed={pace === opt.id}
                            onClick={() => setPace(opt.id)}
                          >
                            {opt.id === 'as-is' ? `${opt.label} (${journey.totalDays}d)` : opt.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="ctrip-req__group">
                      <legend>Stays</legend>
                      <div className="ctrip-req__pills">
                        {STAY_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className="ctrip-req__pill"
                            aria-pressed={stayTier === opt.id}
                            onClick={() => setStayTier(opt.id)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {suggestion.customTweaks && suggestion.customTweaks.length > 0 && (
                      <fieldset className="ctrip-req__group">
                        <legend>Tweaks <em>(optional)</em></legend>
                        <div className="ctrip-req__pills">
                          {suggestion.customTweaks.map((tweak) => {
                            const active = selectedTweaks.includes(tweak)
                            return (
                              <button
                                key={tweak}
                                type="button"
                                className="ctrip-req__pill ctrip-req__pill--check"
                                aria-pressed={active}
                                onClick={() => toggleTweak(tweak)}
                              >
                                {active && (
                                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                )}
                                {tweak}
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>
                    )}
                  </div>

                  <div className="ct__grid bk__grid">
                    <label className="ct__field" htmlFor={`${uid}-window`}>
                      <span>Travel window</span>
                      <select id={`${uid}-window`} value={travelWindow} onChange={(e) => setTravelWindow(e.target.value)}>
                        {TRIP_PERIODS.map((p) => (
                          <option key={p.id} value={p.period}>{p.period}</option>
                        ))}
                        <option value="Flexible dates">Flexible dates</option>
                      </select>
                    </label>
                    <label className="ct__field" htmlFor={`${uid}-start`}>
                      <span>Target start date <em>(optional)</em></span>
                      <input id={`${uid}-start`} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                    </label>
                    <label className="ct__field" htmlFor={`${uid}-name`}>
                      <span>Full name <abbr className="ctrip-req__req" title="required">*</abbr></span>
                      <input {...field('name')} type="text" autoComplete="name" placeholder="Your name" required />
                      {err('name')}
                    </label>
                    <label className="ct__field" htmlFor={`${uid}-email`}>
                      <span>Email <abbr className="ctrip-req__req" title="required">*</abbr></span>
                      <input {...field('email')} type="email" autoComplete="email" placeholder="you@example.com" required />
                      {err('email')}
                    </label>
                    <label className="ct__field" htmlFor={`${uid}-phone`}>
                      <span>Phone / WhatsApp <em>(optional)</em></span>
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
                    <label className="ct__field ct__field--full" htmlFor={`${uid}-message`}>
                      <span>Other requests <em>(optional)</em></span>
                      <textarea id={`${uid}-message`} name="message" rows={2} placeholder="Dietary needs, flight times, or a must-see stop…" />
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
                      <strong>from {money(journey.estimate)} pp</strong>
                      <small>Guide price · no payment now</small>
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
