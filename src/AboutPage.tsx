import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PageHero } from './Hero'
import { Footer, PillButton, PlanTrip } from './sections'
import { Reveal, ScrollRevealText, StickyFeatures, usePinRefresh, useSquircles, type Feature } from './motion'
import { images } from './siteImages'
import { DEFAULT_ABOUT } from './siteDefaults'
import { mergeDefaults, registerContentType } from './contentStore'

type TeamMember = { name: string; role: string; intro: string; img: string }
type Founder = { eyebrow: string; name: string; fullName: string; role: string; bio: string; image: string }
type FounderMessage = { title: string; text: string; signature: string }
type NewsItem = { source: string; title: string; url: string }

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const stats = clone(DEFAULT_ABOUT.stats)
const values: Feature[] = clone(DEFAULT_ABOUT.values)
const team: TeamMember[] = clone(DEFAULT_ABOUT.team)

/** Counts from 0 to `to` the first time it scrolls into view (instant with reduced motion). */
function CountUp({ to, suffix = '', delay = 0 }: { to: number; suffix?: string; delay?: number }) {
  const ref = useRef<HTMLElement>(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return }
    let raf = 0, timer = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      timer = window.setTimeout(() => {
        const start = performance.now(), dur = 1800
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / dur)
          setN(Math.round(to * (1 - Math.pow(1 - t, 4)))) // ease-out quart
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      }, delay)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf) }
  }, [to, delay])
  return (
    <strong ref={ref} aria-label={`${to}${suffix}`}>
      <span aria-hidden="true">{n}{suffix}</span>
    </strong>
  )
}

let aboutHero = images.about.hero
let aboutStatement = DEFAULT_ABOUT.statement
let founder: Founder = clone(DEFAULT_ABOUT.founder)
let founderMessage: FounderMessage = clone(DEFAULT_ABOUT.founderMessage)
const featuredNews: NewsItem[] = clone(DEFAULT_ABOUT.featuredNews)

/* Team: Seyha has a real portrait (siteImages.ts → about.team[0]); everyone else is shown as words only. */
const driverMember = team.find((m) => /driver/i.test(m.role))

/** Older saved About content still lists Lao as a team member and uses placeholder portraits for everyone. */
const migrateLegacyTeam = (incoming: TeamMember[]): TeamMember[] => {
  const legacy = incoming.some((m) => /founder/i.test(m.role) || /^lao$/i.test(m.name.trim()))
  if (!legacy) return incoming.map((m) => ({ ...m, img: m.img ?? '' }))
  const migrated = incoming
    .filter((m) => !/founder/i.test(m.role) && !/^lao$/i.test(m.name.trim()))
    .map((m) => ({
      ...m,
      img: /^seyha$/i.test(m.name.trim()) ? images.about.team[0] : '',
    }))
  if (driverMember && !migrated.some((m) => /driver/i.test(m.role))) migrated.push({ ...driverMember })
  return migrated
}

registerContentType('about', (items) => {
  const doc = items[0] as Record<string, unknown> | undefined
  if (!doc) return
  if (typeof doc.heroImage === 'string' && doc.heroImage) aboutHero = doc.heroImage
  if (typeof doc.statement === 'string' && doc.statement) aboutStatement = doc.statement
  if (doc.founder && typeof doc.founder === 'object' && !Array.isArray(doc.founder)) {
    founder = mergeDefaults(founder as unknown as Record<string, unknown>, doc.founder) as unknown as Founder
  }
  if (doc.founderMessage && typeof doc.founderMessage === 'object' && !Array.isArray(doc.founderMessage)) {
    founderMessage = mergeDefaults(
      founderMessage as unknown as Record<string, unknown>,
      doc.founderMessage,
    ) as unknown as FounderMessage
  }
  if (Array.isArray(doc.featuredNews) && doc.featuredNews.length) {
    featuredNews.splice(0, featuredNews.length, ...(doc.featuredNews as NewsItem[]))
  }
  if (Array.isArray(doc.stats) && doc.stats.length) stats.splice(0, stats.length, ...(doc.stats as typeof stats))
  if (Array.isArray(doc.values) && doc.values.length) values.splice(0, values.length, ...(doc.values as typeof values))
  if (Array.isArray(doc.team) && doc.team.length) {
    const nextTeam = migrateLegacyTeam(doc.team as TeamMember[])
    team.splice(0, team.length, ...nextTeam)
  }
})

/**
 * Telha Clarke "Meet the team": a column of large names beside a portrait. The section pins while you scroll and
 * steps through the team — the active name turns dark and the portrait, role and short intro crossfade to that
 * person (hovering a name on desktop also selects it).
 */
function TeamList() {
  const [active, setActive] = useState(0)
  const section = useRef<HTMLElement>(null)
  // Layout effect + refreshPriority: the pin must be measured before every trigger further down the page
  // (statement reveal, What we believe pin, Plan a trip, footer); otherwise they all fire one pin-length early.
  useLayoutEffect(() => {
    const el = section.current
    if (!el) return
    const n = team.length
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: () => `+=${window.innerHeight * 0.6 * (n - 1)}`,
        pin: true,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (st) => setActive(Math.min(n - 1, Math.floor(st.progress * n))),
      })
    }, el)
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [])
  const activeIndex = Math.min(active, Math.max(0, team.length - 1))
  return (
    <section className="ab__team" ref={section} aria-labelledby="ab-team-title">
      <h2 className="ab__team-label" id="ab-team-title">Meet the team</h2>
      <Reveal className="ab__team-names">
        <ul>
          {team.map((m, i) => (
            <li key={`${m.name}-${i}`} className={i === activeIndex ? 'is-active' : undefined} onMouseEnter={() => setActive(i)}>
              {m.name}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal className="ab__team-media" delay={120}>
        <div className="ab__team-photo" data-squircle="34" aria-hidden="true">
          {/* Loaded up front (not lazy): the hidden, stacked crossfade images inside the clipped, pinned frame made
              lazy-loading thrash and freeze the page; preloading also keeps the swap instant. Members without a
              portrait show a words-only card instead of a photo. */}
          {team.map((m, i) =>
            m.img ? (
              <img key={`${m.name}-${i}`} src={m.img} alt="" decoding="async" className={i === activeIndex ? 'is-active' : undefined} />
            ) : (
              <div key={`${m.name}-${i}`} className={`ab__team-words${i === activeIndex ? ' is-active' : ''}`}>
                <small>{m.name}</small>
                <strong>{m.role}</strong>
              </div>
            ),
          )}
        </div>
        <div className="ab__team-roles" aria-live="polite">
          {team.map((m, i) => <span key={`${m.name}-${i}`} className={i === activeIndex ? 'is-active' : undefined} aria-hidden={i !== activeIndex}>{m.role}</span>)}
        </div>
      </Reveal>
      <div className="ab__team-intro">
        {team.map((m, i) => <p key={`${m.name}-${i}`} className={i === activeIndex ? 'is-active' : undefined} aria-hidden={i !== activeIndex}>{m.intro}</p>)}
      </div>
    </section>
  )
}

/**
 * Casa Momo-style founder section: right-column 4:5 portrait that smoothly zooms in (scale 0.88 → 1.0),
 * gently un-rounds its corners and parallaxes inside its frame as you scroll, followed by a calm
 * two-column bio row aligned to the same 44% / 1fr grid as "Our story" above it.
 */
function FounderSection() {
  const section = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const el = section.current
    const box = frame.current
    const photo = img.current
    if (!el || !box || !photo) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Zoom-in & corner un-rounding as the portrait scrolls into focus.
      gsap.fromTo(
        box,
        { scale: 0.88, borderRadius: 48, transformOrigin: '50% 45%' },
        {
          scale: 1,
          borderRadius: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: box,
            start: 'top 95%',
            end: 'center 42%',
            scrub: true,
          },
        },
      )
      // Gentle exit dim once the portrait scrolls past the middle of the viewport.
      gsap.fromTo(
        box,
        { opacity: 1 },
        {
          opacity: 0.72,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: box,
            start: 'center 32%',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
      // Continuous vertical inner parallax across the full scroll pass.
      gsap.fromTo(
        photo,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: box,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="ab__founder" ref={section} aria-labelledby="ab-founder-title">
      {founder.image ? (
        <div className="ab__founder-media-wrap">
          <div className="ab__founder-media" ref={frame}>
            <img ref={img} src={founder.image} alt={`${founder.fullName || founder.name}, ${founder.role}`} loading="lazy" />
          </div>
        </div>
      ) : null}

      <Reveal className="ab__founder-intro">
        <p className="eyebrow">{founder.eyebrow}</p>
        <h2 id="ab-founder-title">{founder.name}</h2>
        {founderMessage.title ? (
          <blockquote className="ab__founder-quote">
            <p>{founderMessage.title}</p>
          </blockquote>
        ) : null}
      </Reveal>

      <Reveal className="ab__founder-copy" delay={100}>
        <p className="ab__founder-bio">{founder.bio}</p>
        {featuredNews.length ? (
          <div className="ab__founder-press">
            <p className="eyebrow">Featured in</p>
            <ul>
              {featuredNews.map((item, i) => (
                <li key={item.url || i}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    <span className="ab__founder-press-src">{item.source}</span>
                    <strong>{item.title}</strong>
                    <span className="ab__founder-press-arrow" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Reveal>
    </section>
  )
}

/**
 * #/about — built from the home page's language: scroll-reveal story, numbers, meet the team, pinned values,
 * travel-with-integrity highlight and plan-a-trip.
 */
export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null)
  useSquircles(root)
  usePinRefresh()

  return (
    <div className="ab" ref={root} data-bg-root>
      <PageHero img={aboutHero} alt="Misty morning view over Angkor Wat and jungle canopy" lines={['Meet the team behind', 'Cambodia Overland']} intro={aboutStatement} />

      <main>
        <section className="about" aria-label="Our story">
          <p className="eyebrow">Our story</p>
          <div>
            <ScrollRevealText text="It started with a guide, a tuk-tuk and a simple idea: the best way to see Cambodia is with the people who call it home." />
            <div className="ab__cols">
              <Reveal><p>Our founder grew up in a farming village in Banteay Meanchey and began guiding at the temples of Angkor after moving to Siem Reap. Travellers kept asking to see more: the countryside, the markets, the families behind the food. So he started showing them.</p></Reveal>
              <Reveal delay={100}><p>Today we are a close team of guides, drivers and trip specialists, still based in Siem Reap. We plan every trip ourselves, travel every route we sell, and stay with you from the first message to the ride back to the airport.</p></Reveal>
            </div>
            <PillButton href="#/tours" className="about__btn">Explore our tours</PillButton>
          </div>
        </section>

        <FounderSection />

        <Reveal className="ab__stats">
          {stats.map((s, i) => (
            <div className="ab__stat" key={s.label} style={{ '--i': i } as CSSProperties}>
              <CountUp to={s.value} suffix={s.suffix} delay={i * 150} />
              <span>{s.label}</span>
            </div>
          ))}
        </Reveal>

        <TeamList />

        {/* Tengile MalaMala "reveal text" statement: very large type, words filling in as you scroll. */}
        <section className="ab__purpose" aria-label="Our purpose">
          <ScrollRevealText className="ab__purpose-text" text="Our purpose extends beyond the temples, it’s about people, and the living heritage of the warm-hearted Khmer." />
        </section>

        <StickyFeatures features={values} />

        <section className="ab__integrity" aria-labelledby="ab-integrity-title">
          <div className="ab__integrity-box">
            <Reveal className="ab__integrity-img">
              <img src={images.about.responsible} alt="Farmers planting rice in a green Cambodian paddy field" loading="lazy" />
            </Reveal>
            <div className="ab__integrity-copy">
              <Reveal delay={120}><h2 id="ab-integrity-title">Travel integrity</h2></Reveal>
              <Reveal delay={200}><p>We are guests in Cambodia&apos;s temples, forests and villages. Fair pay for local teams, no animal or orphanage tourism, and a lighter footprint on every trip. Here is how we travel, and how you can too.</p></Reveal>
              <Reveal delay={280}><PillButton href="#/ethical-tourism">See more</PillButton></Reveal>
            </div>
          </div>
        </section>

        <PlanTrip />
      </main>
      <Footer />
    </div>
  )
}
