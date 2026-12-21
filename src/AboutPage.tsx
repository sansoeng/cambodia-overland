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
type Founder = { eyebrow: string; name: string; fullName: string; role: string; bio: string; image: string; facts: string[] }
type FounderMessage = { eyebrow: string; title: string; text: string; signature: string }
type NewsItem = { source: string; date: string; title: string; excerpt: string; url: string }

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
 * #/about — built from the home page's language: scroll-reveal story, numbers, meet the team, pinned values,
 * travel-with-integrity highlight and plan-a-trip.
 */
export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null)
  useSquircles(root)
  usePinRefresh()

  return (
    <div className="ab" ref={root} data-bg-root>
      <PageHero img={aboutHero} alt="Monks in saffron robes at Angkor" lines={['Meet about the', 'Cambodia Overland']} intro={aboutStatement} />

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

        <section className="ab__founder" aria-labelledby="ab-founder-title">
          <p className="eyebrow">{founder.eyebrow}</p>
          <div className="ab__founder-body">
            {founder.image ? (
              <Reveal className="ab__founder-media">
                <img src={founder.image} alt={`${founder.fullName || founder.name}, ${founder.role}`} loading="lazy" />
              </Reveal>
            ) : null}
            <Reveal className="ab__founder-copy" delay={100}>
              <h2 id="ab-founder-title">{founder.name}</h2>
              <p className="ab__founder-role">{founder.fullName ? `${founder.fullName} · ${founder.role}` : founder.role}</p>
              <p className="ab__founder-bio">{founder.bio}</p>
              {founder.facts?.length ? (
                <ul className="ab__founder-facts">
                  {founder.facts.map((fact, i) => <li key={i}>{fact}</li>)}
                </ul>
              ) : null}
            </Reveal>
          </div>
        </section>

        <section className="ab__message" aria-labelledby="ab-message-title">
          <div className="ab__message-box">
            <div className="ab__message-head">
              <Reveal><p className="eyebrow">{founderMessage.eyebrow}</p></Reveal>
              <Reveal delay={80}><h2 id="ab-message-title">{founderMessage.title}</h2></Reveal>
            </div>
            <Reveal className="ab__message-body" delay={140}>
              {founderMessage.text.split(/\n\s*\n/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
              {founderMessage.signature ? <p className="ab__message-sign">{founderMessage.signature}</p> : null}
            </Reveal>
          </div>
        </section>

        <section className="ab__news" aria-labelledby="ab-news-title">
          <div className="ab__news-head">
            <div>
              <p className="eyebrow">In the news</p>
              <Reveal><h2 id="ab-news-title">Featured stories</h2></Reveal>
            </div>
          </div>
          <div className="ab__news-grid">
            {featuredNews.map((item, i) => (
              <Reveal key={item.url || i} delay={i * 90}>
                <a className="ab__news-card" href={item.url} target="_blank" rel="noopener noreferrer">
                  <span className="ab__news-meta">
                    <span>{item.source}</span>
                    {item.date ? <span>{item.date}</span> : null}
                  </span>
                  <h3>{item.title}</h3>
                  {item.excerpt ? <p>{item.excerpt}</p> : null}
                  <span className="ab__news-more">Read the story <span aria-hidden="true">↗</span></span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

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
