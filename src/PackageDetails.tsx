import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { getSvgPath } from 'figma-squircle'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Reveal, StickyFeatures, usePinRefresh, useSquircles } from './motion'
import SiteNav from './SiteNav'
import { CarouselArrows, Footer, PillButton } from './sections'
import { images } from './siteImages'
import { lockScroll, scrollToTarget } from './smooth'
import Reviews from './Reviews'
import RouteMap from './RouteMap'
import Faq from './Faq'
import AskStrip from './AskStrip'
import { BookButton, BookingProvider, useBooking } from './BookingDialog'
import { tourRecordsBySlug } from './content'
import {
  GOOD_TO_KNOW_ICONS,
  mergePackageDetails,
  type GroupDeparture,
  type ItineraryDay,
  type PackageHighlightVideo,
  type PackageLeader,
  type PackageStay,
} from './packageDefaults'

type PhotoEntry = { src: string; alt: string }

/** Stay Wild–style Travel dates selector for fixed-date group tours (WeTravel + Waitlist ready). */
function GroupDepartureCard({ departures }: { departures: GroupDeparture[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const selected = departures[Math.min(selectedIdx, departures.length - 1)]
  const statusLabel = (status: GroupDeparture['status']) =>
    status === 'sold_out' ? ' · Sold out' : status === 'limited' ? ' · Limited spots' : ''

  return (
    <>
      <label className="pd__date pd__dep" htmlFor="pd-group-departure">
        <DateIcon className="pd__date-svg" />
        <div className="pd__date-copy">
          <span>Travel dates</span>
          <select
            id="pd-group-departure"
            className="pd__dep-select"
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
          >
            {departures.map((d, i) => (
              <option key={`${d.label}-${i}`} value={i}>
                {d.label}{statusLabel(d.status)}
              </option>
            ))}
          </select>
        </div>
        <svg className="pd__date-chev" viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </label>
      {selected?.status === 'sold_out' ? (
        <BookButton className="pd__cta" label="Join waitlist" departure={`Waitlist: ${selected.label}`} />
      ) : selected?.wetravelUrl ? (
        <a
          href={selected.wetravelUrl}
          className="btn-split is-light pd__cta"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="btn-split__label">Book on WeTravel</span>
          <span className="btn-split__icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
      ) : (
        <BookButton className="pd__cta" departure={selected ? `${selected.label} (group departure)` : undefined} />
      )}
    </>
  )
}

/** Smart, tour-type-aware date card that opens the booking dialog on click. */
function DateCard({ dates, days, slug }: { dates: string; days: number; slug: string }) {
  const openBooking = useBooking()
  const isDay = days === 1
  const isOnRequest = /^on request/i.test(dates.trim())
  const isRecurring = /^every\b/i.test(dates.trim())
  const isSeasonal = /^[a-z]{3}\s+\d{4}\s*[–-]\s*[a-z]{3}\s+\d{4}/i.test(dates.trim())
  const label = isDay || isOnRequest ? 'Availability' : isRecurring ? 'Departures' : isSeasonal ? 'Best season' : 'Next departure'
  const value =
    isDay && slug === 'angkor-sunrise'
      ? 'Daily · 5:00 – 11:00 AM'
      : isOnRequest
        ? 'Private dates on request'
        : isRecurring
          ? dates
          : isSeasonal
            ? `Flexible · ${dates}`
            : dates

  return (
    <button type="button" className="pd__date" onClick={() => openBooking()} aria-label={`${label}: ${value}. Click to request dates`}>
      <DateIcon className="pd__date-svg" />
      <div className="pd__date-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <svg className="pd__date-chev" viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
        <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function PriceTag({ price, className }: { price: string; className?: string }) {
  const trimmed = price.trim()
  if (!trimmed.startsWith('$')) return <span className={`pd-price-line${className ? ` ${className}` : ''}`}><strong>{trimmed}</strong></span>
  return (
    <span className={`pd-price-line${className ? ` ${className}` : ''}`}>
      <span className="pd-price-line__from">From </span>
      <strong>{trimmed}</strong>
      <span className="pd-price-line__unit"> / guest</span>
    </span>
  )
}

/* Airbnb-style "What you'll do" dialog: every stop as thumbnail, title and full description. */
function DetailsDialog({
  open,
  onClose,
  onOpenDay,
  days,
  price,
  daysCount,
}: {
  open: boolean
  onClose: () => void
  onOpenDay: (day: number) => void
  days: ItineraryDay[]
  price: string
  daysCount: number
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  useSquircles(rootRef)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const footRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const bars = [
      [titleRef.current, 'top'],
      [footRef.current, 'bottom'],
    ] as const
    const ro = new ResizeObserver(() => {
      for (const [el, edge] of bars) {
        if (!el) continue
        const { offsetWidth: width, offsetHeight: height } = el
        if (!width || !height) continue
        const r = Math.min(36, width / 2, height)
        const t = edge === 'top' ? r : 0
        const btm = edge === 'bottom' ? r : 0
        el.style.clipPath = `path('${getSvgPath({
          width,
          height,
          topLeftCornerRadius: t,
          topRightCornerRadius: t,
          bottomLeftCornerRadius: btm,
          bottomRightCornerRadius: btm,
          cornerSmoothing: 0.6,
          preserveSmoothing: true,
        })}')`
      }
    })
    bars.forEach(([el]) => el && ro.observe(el))
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.pd-tour.is-open, .pd-day.is-open')) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      prev?.focus({ preventScroll: true })
    }
  }, [open, onClose])

  return createPortal(
    <div ref={rootRef} className={`pd-dlg${open ? ' is-open' : ''}`} inert={!open} onClick={onClose}>
      <div className="pd-dlg__panel" role="dialog" aria-modal="true" aria-labelledby="pd-dlg-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="pd-dlg__close" type="button" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
        <div className="pd-dlg__sheet" data-squircle="36">
          <div className="pd-dlg__body" data-lenis-prevent>
            <h2 id="pd-dlg-title" ref={titleRef}>What you’ll do</h2>
            <ol className="pd-dlg__list">
              {days.map((d, i) => (
                <li key={`${d.place}-${i}`}>
                  <div
                    className="pd-dlg__thumb is-viewable"
                    {...viewable(() => onOpenDay(i), `View ${daysCount === 1 ? 'Stop' : 'Day'} ${String(i + 1).padStart(2, '0')} photos`)}
                  >
                    <img src={d.img} alt="" />
                  </div>
                  <div>
                    <p className="pd-dlg__day">{daysCount === 1 ? 'Stop' : 'Day'} {String(i + 1).padStart(2, '0')}</p>
                    <h3>{d.place}</h3>
                    <p>{d.details}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="pd-dlg__foot" ref={footRef}>
              <div className="pd-dlg__price">
                <PriceTag price={price} />
                <span>{daysCount} {daysCount === 1 ? 'day' : 'days'} trip</span>
              </div>
              <BookButton className="pd-dlg__cta" onBefore={onClose} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

const viewable = (onOpen: () => void, label: string) => ({
  role: 'button' as const,
  tabIndex: 0,
  'aria-label': label,
  onClick: onOpen,
  onKeyDown: (e: ReactKeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen()
    }
  },
})

function Media({ src, alt, className, onOpen }: { src: string; alt: string; className: string; onOpen: (src: string) => void }) {
  return (
    <div
      className={`pd__do-media reveal is-viewable ${className}`}
      data-squircle={className === 'is-small' ? 28 : 44}
      {...viewable(() => onOpen(src), `View ${alt || 'photo'} larger`)}
    >
      <img src={src} alt={alt} />
      <div className="pd__do-mask" />
    </div>
  )
}

function DayInfo({ d, i, onExplore, isDayTour }: { d: ItineraryDay; i: number; onExplore: () => void; isDayTour?: boolean }) {
  const unit = isDayTour ? 'Stop' : 'Day'
  return (
    <div className="pd__do-info">
      <div className="pd__do-time">
        <span>{unit} {String(i + 1).padStart(2, '0')}</span>
        <i />
        <span>{d.place}</span>
      </div>
      <h3>{d.text}</h3>
      <button type="button" className="pd__do-explore" onClick={onExplore}>
        Explore {isDayTour ? 'stop' : 'day'} <span aria-hidden="true">→</span>
      </button>
    </div>
  )
}

function DayDialog({ day, days, onClose, isDayTour }: { day: number | null; days: ItineraryDay[]; onClose: () => void; isDayTour?: boolean }) {
  const [shown, setShown] = useState(0)
  const [photo, setPhoto] = useState(0)
  const [last, setLast] = useState<number | null>(null)
  if (day !== last) {
    setLast(day)
    if (day !== null) {
      setShown(Math.min(day, Math.max(0, days.length - 1)))
      setPhoto(0)
    }
  }
  const d = days[shown] ?? days[0]
  if (!d) return null
  const label = `${isDayTour ? 'Stop' : 'Day'} ${String(shown + 1).padStart(2, '0')}`
  const fallbackGallery = [d.img, d.img2].filter((s): s is string => Boolean(s))
  const daySources =
    d.img === images.itineraryDays[shown]?.main && images.itineraryGallery[shown]?.length
      ? images.itineraryGallery[shown]
      : fallbackGallery
  const photos = daySources.map((src, i) => ({ src, label: `${label} photo ${i + 1}` }))
  return (
    <ShowcaseDialog
      open={day !== null}
      className="pd-day"
      active={photo}
      onSelect={setPhoto}
      onClose={onClose}
      photos={photos}
      eyebrow={label}
      title={d.place}
      text={d.details}
      alt={`${d.place}, photo ${photo + 1}`}
      textKey={label}
      nav={{
        edge: { start: shown === 0, end: shown === days.length - 1 },
        step: (dir) => {
          setShown((n) => Math.max(0, Math.min(days.length - 1, n + dir)))
          setPhoto(0)
        },
        label: isDayTour ? 'stop' : 'day',
        count: `${String(shown + 1).padStart(2, '0')} / ${days.length}`,
      }}
    />
  )
}

function Itinerary({
  days,
  introImg,
  tourPhotos,
  title,
  price,
  daysCount,
}: {
  days: ItineraryDay[]
  introImg: string
  tourPhotos: PhotoEntry[]
  title: string
  price: string
  daysCount: number
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLDivElement>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const closeDetails = useCallback(() => setDetailsOpen(false), [])
  const openDetails = (e: { preventDefault: () => void }) => {
    e.preventDefault()
    setDetailsOpen(true)
  }
  const [photo, setPhoto] = useState<number | null>(null)
  const openPhoto = (src: string) => setPhoto(Math.max(0, tourPhotos.findIndex((p) => p.src === src)))
  const closePhoto = useCallback(() => setPhoto(null), [])
  const [dayView, setDayView] = useState<number | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [swipe, setSwipe] = useState(0)
  const [edge, setEdge] = useState({ start: true, end: false })
  const cardStep = (el: HTMLElement) => {
    const first = el.querySelector<HTMLElement>('.pd__step')
    return first ? first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0') : el.clientWidth
  }
  const onSwipe = () => {
    const el = contentRef.current
    if (!el || window.innerWidth >= 768) return
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    setEdge({ start: el.scrollLeft <= 4, end: atEnd })
    setSwipe(atEnd ? days.length - 1 : Math.max(0, Math.min(days.length - 1, Math.round(el.scrollLeft / cardStep(el)))))
  }
  const stepDays = (dir: number) => {
    const el = contentRef.current
    if (el) el.scrollBy({ left: dir * cardStep(el), behavior: 'smooth' })
  }
  const openMedia = (i: number) => (src: string) => (window.innerWidth < 768 ? openDay(i) : openPhoto(src))
  const openDay = useCallback((i: number) => setDayView(i), [])
  const closeDay = useCallback(() => setDayView(null), [])
  const skipToReviews = useCallback(() => {
    const target = document.getElementById('reviews')
    if (target) scrollToTarget(target)
  }, [])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    const btn = btnRef.current
    if (!section || !track || !btn) return
    const q = gsap.utils.selector(section)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const showBtn = () => gsap.to(btn, { autoAlpha: 1, duration: 0.5, overwrite: 'auto' })
    const hideBtn = () => gsap.to(btn, { autoAlpha: 0, duration: 0.5, overwrite: 'auto' })
    const mm = gsap.matchMedia(section)

    mm.add('(min-width: 768px)', () => {
      const distance = () => {
        const end = track.querySelector<HTMLElement>('.pd__do-end')
        const right = end ? end.getBoundingClientRect().right - track.getBoundingClientRect().left : track.scrollWidth
        return Math.max(0, Math.max(right, track.scrollWidth) - window.innerWidth)
      }
      const scrollTween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: track,
          pin: true,
          scrub: true,
          start: 'center center',
          end: () => `+=${distance() * 0.76}`,
          invalidateOnRefresh: true,
          onEnter: showBtn,
          onLeave: hideBtn,
          onEnterBack: showBtn,
          onLeaveBack: hideBtn,
        },
      })
      const pin = scrollTween.scrollTrigger!

      gsap.to(q('.pd__do-img'), {
        width: '40em',
        height: '63.188em',
        ease: 'none',
        scrollTrigger: { start: () => pin.start, end: () => pin.start + window.innerHeight * 0.4, scrub: true, invalidateOnRefresh: true },
      })
      gsap.to(q('.pd__do-title'), {
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { start: () => pin.start - window.innerHeight * 0.15, end: () => pin.start + window.innerHeight * 0.1, scrub: true, invalidateOnRefresh: true },
      })

      const content = q('.pd__do-content')[0]
      gsap.set(content, { opacity: 0 })
      gsap.to(content, {
        opacity: 1,
        scrollTrigger: { trigger: content, containerAnimation: scrollTween, start: 'left center', end: '10% center', scrub: true },
      })

      if (!reduce) {
        q('.pd__do-mask').forEach((mask) => {
          gsap.set(mask, { opacity: 1 })
          gsap.to(mask, {
            x: '100%',
            duration: 1,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: mask.closest('.reveal'), containerAnimation: scrollTween, start: 'left center' },
          })
        })
      }
    })

    mm.add('(max-width: 767px)', () => {
      if (reduce) return
      q('.pd__do-mask').forEach((mask) => {
        gsap.set(mask, { opacity: 1 })
        gsap.to(mask, { x: '100%', duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: mask.closest('.reveal'), start: 'top 75%' } })
      })
    })

    return () => mm.revert()
  }, [days.length])

  return (
    <section className="pd__do" ref={sectionRef} aria-label="What you’ll do">
      <div className="pd__do-track" ref={trackRef}>
        <div className="pd__do-intro">
          <div className="pd__do-img is-viewable" data-squircle="44" {...viewable(() => openPhoto(introImg), 'View itinerary intro photo larger')}>
            <img src={introImg} alt="Itinerary highlight" />
          </div>
          <h2 className="pd__do-title is-dark">What you’ll <span className="pd__do-bottom">do</span></h2>
          <div className="pd__do-tmask" aria-hidden="true">
            <p className="pd__do-title">What you’ll <span className="pd__do-bottom">do</span></p>
          </div>
        </div>

        <div className="pd__do-content" ref={contentRef} onScroll={onSwipe}>
          {days.map((d, i) =>
            d.layout === 'v' && d.img2 ? (
              <article className={`pd__step is-v${i === 3 ? ' is-bottom' : ''}`} key={`${d.place}-${i}`}>
                <Media src={d.img} alt={d.place} className="is-tall" onOpen={openMedia(i)} />
                <div className="pd__step-col">
                  <Media src={d.img2} alt={d.place} className="is-small" onOpen={openMedia(i)} />
                  <DayInfo d={d} i={i} onExplore={() => openDay(i)} isDayTour={daysCount === 1} />
                </div>
              </article>
            ) : (
              <article className={`pd__step is-${d.layout === 'w' ? 'w' : 'h'}${i === days.length - 1 ? ' is-last' : ''}`} key={`${d.place}-${i}`}>
                <Media
                  src={d.img}
                  alt={d.place}
                  className={i === days.length - 1 ? 'is-tall' : d.layout === 'w' ? 'is-wide' : 'is-sq'}
                  onOpen={openMedia(i)}
                />
                <DayInfo d={d} i={i} onExplore={() => openDay(i)} isDayTour={daysCount === 1} />
              </article>
            ),
          )}
        </div>
        <div className="pd__do-progress">
          <span aria-live="polite">{String(swipe + 1).padStart(2, '0')} / {days.length}</span>
          <i aria-hidden="true"><b style={{ transform: `scaleX(${(swipe + 1) / Math.max(1, days.length)})` }} /></i>
          <CarouselArrows edge={edge} step={stepDays} label={daysCount === 1 ? 'stop' : 'day'} />
        </div>
        <div className="pd__do-end" aria-hidden="true" />
      </div>
      <div className="pd__do-fixed" ref={btnRef}>
        <PillButton href="#what-youll-do" onClick={openDetails}>See full details</PillButton>
        <button
          type="button"
          className="pd__do-skip"
          onClick={skipToReviews}
          aria-label="Skip to What travellers are saying"
        >
          <span>Skip</span>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              d="M12 5v14m-6-6 6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <DetailsDialog open={detailsOpen} onClose={closeDetails} onOpenDay={openDay} days={days} price={price} daysCount={daysCount} />
      <DayDialog day={dayView} days={days} onClose={closeDay} isDayTour={daysCount === 1} />
      <PhotoTour open={photo !== null} start={photo} onClose={closePhoto} photos={tourPhotos} title={title} />
    </section>
  )
}

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d={dir === 'left' ? 'M20 12H4m6-6-6 6 6 6' : 'M4 12h16m-6-6 6 6-6 6'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)
const StackIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <rect x="4" y="8" width="12" height="12" rx="2.5" />
    <path d="M8 8V6.5A2.5 2.5 0 0 1 10.5 4h7A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H16" />
  </svg>
)

function PhotoTour({
  open,
  start,
  onClose,
  photos,
  title,
}: {
  open: boolean
  start: number | null
  onClose: () => void
  photos: PhotoEntry[]
  title: string
}) {
  const [view, setView] = useState<'slide' | 'grid'>('slide')
  const [index, setIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const touch = useRef(0)
  const closing = useRef(false)
  const n = photos.length
  const go = useCallback((d: number) => setIndex((i) => Math.min(n - 1, Math.max(0, i + d))), [n])

  const requestClose = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const root = rootRef.current
    const img = imgRef.current
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      closing.current = false
      onClose()
      return
    }
    const tl = gsap.timeline({
      onComplete: () => {
        closing.current = false
        onClose()
      },
    })
    tl.to(root, { opacity: 0, duration: 0.22, ease: 'power2.inOut' }, 0)
    if (img) {
      tl.to(img, { scale: 0.96, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0)
    }
  }, [onClose])

  useLayoutEffect(() => {
    if (!open) return
    const s = Math.min(n - 1, Math.max(0, start ?? 0))
    setIndex(s)
    setView('slide')
    closing.current = false
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    if (rootRef.current) {
      gsap.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' })
    }
    return () => {
      lockScroll(false)
      prev?.focus({ preventScroll: true })
    }
  }, [open, start, n])

  useLayoutEffect(() => {
    const img = imgRef.current
    if (!open || view !== 'slide' || !img) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(img, { opacity: 1, scale: 1 })
      return
    }
    gsap.fromTo(
      img,
      { opacity: 0, scale: 0.96 },
      { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform' },
    )
  }, [open, view, index])

  useLayoutEffect(() => {
    if (!open || view !== 'grid') return
    scrollRef.current?.querySelectorAll('.pd-tour__tile')[index]?.scrollIntoView({ block: 'nearest' })
  }, [open, view, index])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose()
      if (view === 'slide' && e.key === 'ArrowRight') go(1)
      if (view === 'slide' && e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, view, go, requestClose])

  const openTile = (i: number) => {
    setIndex(i)
    setView('slide')
  }

  const photo = photos[index] ?? photos[0]
  if (!photo) return null
  return createPortal(
    <div ref={rootRef} className={`pd-tour${open ? ' is-open' : ''}`} inert={!open} role="dialog" aria-modal="true" aria-label="My gallery">
      <div className="pd-tour__bar">
        {view === 'slide' && (
          <button type="button" className="pd-tour__icon is-left" aria-label="Change to grid view" onClick={() => setView('grid')}>
            <StackIcon />
          </button>
        )}
        <p aria-live="polite">{view === 'slide' ? `${index + 1} of ${n}` : title.replace(/\n/g, ' ')}</p>
        <button ref={closeRef} type="button" className="pd-tour__icon is-right" aria-label="Close" onClick={requestClose}>
          <CloseIcon />
        </button>
      </div>

      {view === 'slide' ? (
        <div
          className="pd-tour__stage"
          onClick={(e) => {
            if (e.target === e.currentTarget) requestClose()
          }}
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          }}
        >
          <button type="button" className="pd-tour__icon pd-tour__nav is-prev" aria-label="Previous" disabled={index === 0} onClick={() => go(-1)}>
            <Arrow dir="left" />
          </button>
          <img ref={imgRef} key={photo.src} className="pd-tour__photo" src={photo.src} alt={photo.alt} />
          <button type="button" className="pd-tour__icon pd-tour__nav is-next" aria-label="Next" disabled={index === n - 1} onClick={() => go(1)}>
            <Arrow dir="right" />
          </button>
        </div>
      ) : (
        <div className="pd-tour__scroll" ref={scrollRef} data-lenis-prevent>
          <div className="pd-tour__grid">
            {photos.map((p, i) => (
              <button
                key={`${p.src}-${i}`}
                type="button"
                className="pd-tour__tile"
                style={{ '--i': i } as CSSProperties}
                onClick={() => openTile(i)}
                aria-label={`Photo ${i + 1} of ${n}, opens gallery`}
              >
                <img src={p.src} alt={p.alt} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}

function Gallery({
  gallery,
  tourPhotos,
  title,
}: {
  gallery: PhotoEntry[]
  tourPhotos: PhotoEntry[]
  title: string
}) {
  const [tour, setTour] = useState<number | null>(null)
  const closeTour = useCallback(() => setTour(null), [])
  const imgs = gallery.slice(0, 3)
  const indexOf = (src: string) => Math.max(0, tourPhotos.findIndex((p) => p.src === src))
  return (
    <div className="pd__gwrap">
      <div className="pd__gallery">
        {imgs.map((img, i) => (
          <button
            key={`${img.src}-${i}`}
            type="button"
            className={`pd__gbtn is-${i + 1}`}
            onClick={() => setTour(indexOf(img.src))}
            aria-label={`Photo ${i + 1} of ${tourPhotos.length}, opens gallery`}
          >
            <img src={img.src} alt={img.alt} draggable={false} />
          </button>
        ))}
        <button type="button" className="pd__allphotos" onClick={() => setTour(0)} aria-label={`Open all ${tourPhotos.length} photos`}>
          <StackIcon />
          <span>All photos</span>
        </button>
      </div>
      <PhotoTour open={tour !== null} start={tour} onClose={closeTour} photos={tourPhotos} title={title} />
    </div>
  )
}

function DateIcon({ className = 'pd__fact-icon' }: { className?: string }) {
  const dots = [
    [8, 13.5],
    [12, 13.5],
    [16, 13.5],
    [8, 17],
    [12, 17],
  ]
  return (
    <svg className={`${className} pd__date-icon`} viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path className="pd__date-frame" pathLength={1} d="M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 9.5h16" />
      <path className="pd__date-ring" d="M8.5 3v4" />
      <path className="pd__date-ring" d="M15.5 3v4" />
      {dots.map(([cx, cy], i) => (
        <circle key={i} className="pd__date-day" cx={cx} cy={cy} r={0.9} fill="currentColor" stroke="none" style={{ animationDelay: `${0.55 + i * 0.07}s` }} />
      ))}
      <rect className="pd__date-pick" x={14.4} y={15.4} width={3.2} height={3.2} rx={0.9} fill="currentColor" stroke="none" />
    </svg>
  )
}

type ShowcaseProps = {
  open: boolean
  photos: { src: string; label: string }[]
  active: number
  onSelect: (i: number) => void
  onClose: () => void
  eyebrow?: string
  title: string
  meta?: ReactNode
  text: string
  alt: string
  className?: string
  textKey?: string
  nav?: { edge: { start: boolean; end: boolean }; step: (dir: number) => void; label: string; count: string }
}

function ShowcaseDialog({ open, photos, active, onSelect, onClose, eyebrow, title, meta, text, alt, className = '', textKey, nav }: ShowcaseProps) {
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: ReactTouchEvent) => {
    const t = e.touches[0]
    touch.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchEnd = (e: ReactTouchEvent) => {
    const start = touch.current
    touch.current = null
    if (!nav || !start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return
    if (dx < 0 && !nav.edge.end) nav.step(1)
    if (dx > 0 && !nav.edge.start) nav.step(-1)
  }
  const closeRef = useRef<HTMLButtonElement>(null)
  const n = photos.length
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      lockScroll(false)
      prev?.focus({ preventScroll: true })
    }
  }, [open])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (n > 1 && (e.key === 'ArrowDown' || e.key === 'ArrowRight')) onSelect((active + 1) % n)
      if (n > 1 && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) onSelect((active - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, active, n, onClose, onSelect])
  const photo = photos[active] ?? photos[0]

  return createPortal(
    <div className={`pd-dlg pd-stay ${className}${open ? ' is-open' : ''}`} inert={!open} onClick={onClose}>
      <div className="pd-stay__rail" role="tablist" aria-label="Photos" onClick={(e) => e.stopPropagation()}>
        {photos.map((p, i) => (
          <button
            key={p.src + i}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={p.label}
            className={i === active ? 'is-active' : ''}
            onClick={() => onSelect(i)}
          >
            <img src={p.src} alt="" />
          </button>
        ))}
      </div>
      <div className="pd-stay__panel" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="pd-stay__media">{photo && <img key={photo.src} src={photo.src} alt={alt} />}</div>
        <div className="pd-stay__body" key={textKey ?? title}>
          {eyebrow && <p className="pd-stay__eyebrow">{eyebrow}</p>}
          <h2>{title}</h2>
          {meta && <p className="pd-stay__meta">{meta}</p>}
          <p className="pd-stay__text">{text}</p>
          {nav && (
            <div className="pd-stay__nav">
              <CarouselArrows edge={nav.edge} step={nav.step} label={nav.label} />
              <span aria-live="polite">{nav.count}</span>
            </div>
          )}
          <BookButton className="pd-stay__cta" onBefore={onClose} />
        </div>
        <button ref={closeRef} type="button" className="pd-stay__close" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>,
    document.body,
  )
}

function StayDialog({
  index,
  stays,
  onSelect,
  onClose,
}: {
  index: number | null
  stays: PackageStay[]
  onSelect: (i: number) => void
  onClose: () => void
}) {
  const [shown, setShown] = useState(0)
  if (index !== null && index !== shown) setShown(Math.min(index, Math.max(0, stays.length - 1)))
  const st = stays[shown] ?? stays[0]
  if (!st) return null
  return (
    <ShowcaseDialog
      open={index !== null}
      active={shown}
      onSelect={onSelect}
      onClose={onClose}
      photos={stays.map((t) => ({ src: t.img, label: `${t.name}, ${t.place}` }))}
      title={st.name}
      meta={
        <>
          <strong>{st.place}</strong> · {st.nights}
        </>
      }
      text={st.details}
      alt={`${st.name} in ${st.place}`}
    />
  )
}

/** Airbnb-style "Meet your hosts": a circular photo switcher above a profile card and bio. */
function TourLeaders({ leaders }: { leaders: PackageLeader[] }) {
  const [active, setActive] = useState(0)
  const list = leaders.filter((leader) => leader.name)
  const signature = list.map((leader) => leader.name).join('|')
  useEffect(() => setActive(0), [signature])
  if (!list.length) return null
  const index = Math.min(active, list.length - 1)
  const leader = list[index]
  return (
    <section className="pd-leaders" aria-labelledby="pd-guide-title">
      <div className="pd__guide-head">
        <h2 className="pd__h3 pd__guide-title" id="pd-guide-title">
          Meet your guide{list.length > 1 ? 's' : ''}
        </h2>
        {list.length > 1 && (
          <div className="pd__guide-switcher" role="tablist" aria-label="Tour leaders">
            {list.map((item, i) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${item.name}, ${item.role}`}
                className={`pd__guide-pick${i === index ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
              >
                <img src={item.img} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pd__guide">
        <div className="pd__guide-media" key={`media-${leader.name}`}>
          <img src={leader.img} alt={leader.name} />
        </div>
        <div className="pd__guide-bio" aria-live="polite">
          <div className="pd__guide-copy" key={leader.name}>
            <div className="pd__guide-meta">
              <h3>{leader.name}</h3>
              <p className="pd__guide-role">{leader.role}</p>
            </div>
            <p className="pd__guide-text">{leader.bio}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Inline looping highlight video card for dirt bike tours, expanding into a full-screen player with controls. */
function RideHighlightVideo({ video }: { video: PackageHighlightVideo }) {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      prev?.focus({ preventScroll: true })
    }
  }, [open, close])

  return (
    <section className="pd-video" aria-label={video.title || 'Ride highlight video'}>
      <button type="button" className="pd-video__card" onClick={() => setOpen(true)} aria-label={`Play ${video.title || 'ride highlight video'}`}>
        <video src={video.src} poster={video.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
        <div className="pd-video__overlay">
          <span className="pd-video__pill">
            <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5Z" fill="currentColor" /></svg>
            Watch highlight
          </span>
          {(video.title || video.caption) && (
            <div className="pd-video__copy">
              {video.title && <strong>{video.title}</strong>}
              {video.caption && <span>{video.caption}</span>}
            </div>
          )}
        </div>
      </button>
      {open && createPortal(
        <div className="hero-player" role="dialog" aria-modal="true" aria-label={video.title || 'Ride highlight video'} onClick={close}>
          <video src={video.src} poster={video.poster} autoPlay controls playsInline onClick={(e) => e.stopPropagation()} />
          <button type="button" className="hero-player__close" ref={closeRef} onClick={close}>Close</button>
        </div>,
        document.body,
      )}
    </section>
  )
}

/** Floating booking dock revealed once the user reaches the "Your route" section. */
function BookingDock({
  price,
  days,
  deal,
}: {
  price: string
  days: number
  deal?: string
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const route = document.querySelector('.rm')
      const bookCard = document.querySelector('.pd__book')
      const reachedRoute = route ? route.getBoundingClientRect().top <= window.innerHeight * 0.85 : false
      const pastBookCard = bookCard ? bookCard.getBoundingClientRect().bottom <= 100 : false
      const shouldShow = reachedRoute || pastBookCard
      const footer = document.querySelector('footer, .ft')
      const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 40 : false
      const doFixed = document.querySelector('.pd__do-fixed')
      const detailsPillVisible = doFixed
        ? window.getComputedStyle(doFixed).position === 'fixed' &&
          window.getComputedStyle(doFixed).visibility === 'visible' &&
          parseFloat(window.getComputedStyle(doFixed).opacity) > 0.2
        : false
      const dialogOpen = Boolean(document.querySelector('.pd-dlg.is-open, .pd-tour.is-open, .pd-day.is-open, .pd-stay.is-open'))
      setVisible(shouldShow && !nearFooter && !detailsPillVisible && !dialogOpen)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const tripLabel = `${days} ${days === 1 ? 'day' : 'days'} trip`

  return createPortal(
    <div className={`pd-dock${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <div className="pd-dock__info">
        <p className="pd-dock__price-row">
          <PriceTag price={price} className="is-sm" />
          {deal && <span className="pd-dock__deal">{deal}</span>}
        </p>
        <p className="pd-dock__meta">{tripLabel}</p>
      </div>
      <BookButton className="pd-dock__cta" />
    </div>,
    document.body,
  )
}

export default function PackageDetails({ slug = 'discovery' }: { slug?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  useSquircles(rootRef)
  usePinRefresh()
  const [stay, setStay] = useState<number | null>(null)
  const closeStay = useCallback(() => setStay(null), [])
  const [detailTab, setDetailTab] = useState<'know' | 'included' | 'excluded'>('know')

  const raw = tourRecordsBySlug[slug] ?? tourRecordsBySlug.discovery ?? Object.values(tourRecordsBySlug)[0]
  const pkg = mergePackageDetails(raw, slug)

  const tourPhotos = useMemo(() => {
    const list: PhotoEntry[] = []
    const add = (src: string | undefined, alt: string) => {
      if (src && !list.some((p) => p.src === src)) list.push({ src, alt })
    }
    pkg.gallery.forEach((p, i) => add(p.src, p.alt || `${pkg.title.replace(/\n/g, ' ')} photo ${i + 1}`))
    add(pkg.itineraryIntroImg, 'Itinerary highlight')
    pkg.itineraryDays.forEach((d) => {
      add(d.img, d.place)
      add(d.img2, d.place)
    })
    return list
  }, [pkg.gallery, pkg.itineraryIntroImg, pkg.itineraryDays, pkg.title])

  const tripFacts = [
    ['Dates', pkg.dates, 'M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM4 10h16M8 3.5v4M16 3.5v4'],
    ['Duration', pkg.durationLabel, 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM12 7.5V12l3 2'],
    ['Group size', pkg.groupSize, 'M9 4.5a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5ZM3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5a3 3 0 0 1 0 5.8M18 14.4c1.8.6 3 2.4 3 5.1'],
    ['Activity level', pkg.activityLevel, 'M3 19.5 9.5 8l3.5 6 2-3.5 6 9H3ZM8 11l1.5 1.5L11 11'],
  ] as const

  const detailTabs = [
    { id: 'know' as const, label: 'Good to know' },
    { id: 'included' as const, label: 'What’s included' },
    { id: 'excluded' as const, label: 'Not included' },
  ]

  const onDetailTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = detailTabs.findIndex((t) => t.id === detailTab)
    let next = -1
    if (e.key === 'ArrowRight') next = (idx + 1) % detailTabs.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + detailTabs.length) % detailTabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = detailTabs.length - 1
    if (next >= 0) {
      e.preventDefault()
      const id = detailTabs[next].id
      setDetailTab(id)
      const btn = document.getElementById(`pd-tab-${id}`)
      btn?.focus()
    }
  }

  const titleLines = pkg.title.split('\n')
  const flatTitle = pkg.title.replace(/\s*\n\s*/g, ' ').trim()

  useEffect(() => {
    const prev = document.title
    document.title = `${flatTitle} — Cambodia Overland`
    return () => {
      document.title = prev
    }
  }, [flatTitle])

  return (
    <BookingProvider
      trip={{
        id: slug,
        name: pkg.title.replace(/\n/g, ' '),
        dates: pkg.dates,
        length: `${pkg.days} ${pkg.days === 1 ? 'day' : 'days'}`,
        price: pkg.priceNumber,
        img: pkg.image,
        isDayTour: pkg.days === 1,
      }}
      departures={pkg.bookingDepartures}
      rooms={pkg.bookingRooms}
    >
      <div className="pd" ref={rootRef} data-bg-root>
        <SiteNav tone="dark" />

        <header className="pd__head">
          <h1>
            {titleLines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </h1>
          <dl className="pd__facts">
            {tripFacts.map(([label, value, icon]) => (
              <div className="pd__fact" key={label}>
                {label === 'Dates' ? (
                  <DateIcon />
                ) : (
                  <svg className="pd__fact-icon" viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
                    <path d={icon} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <div>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </header>

        <Gallery gallery={pkg.gallery.map((g, i) => ({ src: g.src, alt: g.alt || `Photo ${i + 1}` }))} tourPhotos={tourPhotos} title={pkg.title} />

        <div className="pd__body">
          <div className="pd__main">
            <p className="pd__label">Journey Overview</p>
            {pkg.overview.split(/\n\s*\n/).map((para, i) => (
              <p className="pd__lead" key={i}>{para.trim()}</p>
            ))}

            {pkg.highlightVideo && <RideHighlightVideo video={pkg.highlightVideo} />}

            <hr />
            <section className="pd-tabs" aria-label="Trip details">
              <div className="pd-tabs__list" role="tablist" aria-label="Trip details" onKeyDown={onDetailTabKeyDown}>
                {detailTabs.map((tab) => {
                  const active = detailTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      id={`pd-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`pd-panel-${tab.id}`}
                      tabIndex={active ? 0 : -1}
                      className={`pd-tabs__tab${active ? ' is-active' : ''}`}
                      onClick={() => setDetailTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <div
                id={`pd-panel-${detailTab}`}
                role="tabpanel"
                aria-labelledby={`pd-tab-${detailTab}`}
                className="pd-tabs__panel"
                key={detailTab}
              >
                {detailTab === 'know' ? (
                  <ul className="pd-know__grid">
                    {pkg.goodToKnow.map((g, i) => (
                      <li key={`${g.title}-${i}`} style={{ '--i': i } as CSSProperties}>
                        <svg viewBox="0 0 24 24" width={28} height={28} aria-hidden="true">
                          <path
                            d={GOOD_TO_KNOW_ICONS[g.iconKey] ?? GOOD_TO_KNOW_ICONS.group}
                            pathLength={1}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <h3>{g.title}</h3>
                        <p>{g.text}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className={`pd__list${detailTab === 'excluded' ? ' is-no' : ''}`}>
                    {(detailTab === 'included' ? pkg.included : pkg.notIncluded).map((t, i) => (
                      <li key={`${t}-${i}`} style={{ '--i': i } as CSSProperties}>
                        <svg className="pd__check" viewBox="0 0 28 28" width={28} height={28} aria-hidden="true">
                          <circle cx="14" cy="14" r="13" pathLength={1} />
                          <path
                            d={detailTab === 'excluded' ? 'M10.5 10.5l7 7M17.5 10.5l-7 7' : 'M9 14.5l3.2 3.2L19 11'}
                            pathLength={1}
                          />
                        </svg>
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
            <hr />

            {pkg.days > 1 && pkg.stays.length > 0 && (
              <>
                <section className="pd-stays" aria-labelledby="pd-stays-title">
                  <h2 className="pd__h3" id="pd-stays-title">Where you’ll stay</h2>
                  <Reveal>
                    <ul className="pd-stays__list">
                      {pkg.stays.map((st, i) => (
                        <li key={`${st.name}-${i}`} style={{ '--i': i } as CSSProperties}>
                          <button type="button" className="pd-stays__card" onClick={() => setStay(i)} aria-haspopup="dialog">
                            <img src={st.img} alt="" loading="lazy" />
                            <span className="pd-stays__info">
                              <strong>{st.name}</strong>
                              <span className="pd-stays__note">{st.note}</span>
                              <span className="pd-stays__meta">
                                <b>{st.place}</b> · {st.nights}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                  <StayDialog index={stay} stays={pkg.stays} onSelect={setStay} onClose={closeStay} />
                </section>
                <hr />
              </>
            )}

            <TourLeaders leaders={pkg.leaders} />
          </div>

          <div className="pd__aside">
            <aside className="pd__book">
              {slug === 'angkor-sunrise' && (
                <p className="pd__deal">Save 30–50% for groups of 3+</p>
              )}
              <div className="pd__price">
                <PriceTag price={pkg.price} className="is-lg" />
                <em>{pkg.days} {pkg.days === 1 ? 'day' : 'days'} trip</em>
              </div>
              {pkg.groupDepartures && pkg.groupDepartures.length > 0 ? (
                <GroupDepartureCard departures={pkg.groupDepartures} />
              ) : (
                <>
                  <DateCard dates={pkg.dates} days={pkg.days} slug={slug} />
                  <BookButton className="pd__cta" />
                </>
              )}
              <small>{pkg.bookingNote}</small>
            </aside>
            <AskStrip className="ctrip-ask--compact" />
          </div>
        </div>

        <RouteMap title={pkg.routeTitle} stops={pkg.routeStops} map={pkg.routeMap} />

        <StickyFeatures features={pkg.highlights} />

        <Itinerary
          days={pkg.itineraryDays}
          introImg={pkg.itineraryIntroImg}
          tourPhotos={tourPhotos}
          title={pkg.title}
          price={pkg.price}
          daysCount={pkg.days}
        />

        <Reviews tourSlug={slug} items={pkg.reviews} />

        <Faq />

        <BookingDock
          price={pkg.price}
          days={pkg.days}
          deal={slug === 'angkor-sunrise' ? 'Save 30–50%' : undefined}
        />

        <Footer />

        <div className="pd-bar">
          <div className="pd-bar__price">
            <PriceTag price={pkg.price} className="is-sm" />
            <span className="pd-bar__date">{pkg.dates}</span>
          </div>
          <BookButton className="pd-bar__cta" />
        </div>
      </div>
    </BookingProvider>
  )
}
