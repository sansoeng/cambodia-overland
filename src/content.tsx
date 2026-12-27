import { Fragment, useRef, type ReactNode } from 'react'
import { useFloatingLabel } from './motion'
import { images } from './siteImages'
import { registerContentType } from './contentStore'
import { blogPosts, type BlogPost } from './blogPosts'

/* ------------------------------------------------------------------ Tour packages */

/** Tour style, used by the Tour Packages filter. */
export type TourStyle = 'group' | 'dirt-bike' | 'day'
export type Tour = { id: string; image: string; type: string; title: ReactNode; price: string; dates: string; days: number; style: TourStyle; featured?: boolean; badge?: string }

const renderLines = (value: unknown): ReactNode => {
  if (typeof value !== 'string') return value as ReactNode
  const parts = value.split('\n')
  if (parts.length === 1) return value
  return parts.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ))
}

export const defaultTours = [
  { id: 'angkor-sunrise', image: images.tours.angkorSunrise, type: 'Day Tour', title: 'Angkor Wat Sunrise\nTour by Tuk Tuk', price: '$45', dates: 'Daily departures', days: 1, style: 'day' as TourStyle, featured: true, badge: 'Best Seller Tour' },
  { id: 'discovery', image: images.tours.discovery, type: 'Adventure', title: 'Cambodia Discovery:\nTemples to Rainforests', price: '$1,350', dates: 'Nov 29 – Dec 8, 2026', days: 10, style: 'group' as TourStyle, featured: true },
  { id: 'kulen-mekong', image: images.tours.kulenMekong, type: 'Culture & Nature', title: 'Kulen & Mekong\nAdventure', price: '$485', dates: 'Nov 2026 – Mar 2027', days: 4, style: 'group' as TourStyle, featured: true },
  { id: 'phnom-kulen-jeep', image: images.tours.kulenJeep, type: 'Adventure', title: 'Phnom Kulen\nby Vintage Jeep', price: 'On request', dates: 'On request', days: 2, style: 'group' as TourStyle, featured: true },
  { id: 'phnom-kulen-dirt-bike', image: images.tours.kulenDirtBike, type: 'Dirt Bike', title: 'Phnom Kulen\nDirt Bike Adventure', price: '$245', dates: 'Every weekend', days: 2, style: 'dirt-bike' as TourStyle, featured: true },
  { id: 'siem-reap-close-up', image: images.tours.siemReapCloseUp, type: 'Motorcycle', title: 'Siem Reap,\nClose Up', price: 'On request', dates: 'On request', days: 1, style: 'dirt-bike' as TourStyle, featured: true },
  { id: 'a-night-on-kulen', image: images.tours.nightOnKulen, type: 'Motorcycle', title: 'A Night on\nKulen', price: 'On request', dates: 'On request', days: 2, style: 'dirt-bike' as TourStyle, featured: true },
  { id: 'stone-and-story', image: images.tours.stoneAndStory, type: 'Heritage Expedition', title: 'Stone &\nStory', price: 'On request', dates: 'On request', days: 6, style: 'dirt-bike' as TourStyle, featured: true },
  { id: 'the-cardamom-passage', image: images.tours.cardamomPassage, type: 'Signature Expedition', title: 'The Cardamom\nPassage', price: 'On request', dates: 'On request', days: 13, style: 'dirt-bike' as TourStyle, featured: true },
  { id: 'photography', image: images.tours.photography, type: 'Photography', title: 'Siem Reap – Photography\n& Cultural Tour', price: '$980', dates: 'Apr 18–24, 2027', days: 7, style: 'group' as TourStyle, featured: true },
  { id: 'secret-siem-reap', image: images.tours.secretSiemReap, type: 'Active', title: 'Secret Siem Reap: 3-Day Hidden\nTrails & Remote Ruins', price: '$620', dates: 'Jun 6–8, 2027', days: 3, style: 'group' as TourStyle, featured: true },
  { id: 'tonle-sap', image: images.tours.tonleSap, type: 'Community', title: 'Tonlé Sap: Floating\nVillages & Homestays', price: '$540', dates: 'Jul 11–13, 2027', days: 3, style: 'group' as TourStyle, featured: true },
  { id: 'phnom-penh', image: images.tours.phnomPenh, type: 'City & Culture', title: 'Phnom Penh & the\nMekong Riverside', price: '$760', dates: 'Aug 22–26, 2027', days: 5, style: 'group' as TourStyle, featured: true },
  { id: 'cardamom', image: images.tours.cardamom, type: 'Trekking', title: 'Cardamom Mountains:\nRainforest Trek', price: '$1,120', dates: 'Oct 3–9, 2027', days: 7, style: 'group' as TourStyle, featured: true },
  { id: 'northern-trails', image: images.tours.northernTrails, type: 'Dirt Bike', title: 'Northern Trails:\nDirt Bike Adventure', price: '$890', dates: 'Jan 10–14, 2027', days: 5, style: 'dirt-bike' as TourStyle, featured: false },
  { id: 'cardamom-enduro', image: images.tours.cardamomEnduro, type: 'Dirt Bike', title: 'Cardamom Enduro:\nJungle Dirt Bike Tour', price: '$760', dates: 'Feb 14–17, 2027', days: 4, style: 'dirt-bike' as TourStyle, featured: false },
  { id: 'banteay-srei', image: images.tours.banteaySrei, type: 'Day Tour', title: 'Banteay Srei &\nCountryside Day Tour', price: '$75', dates: 'Daily departures', days: 1, style: 'day' as TourStyle, featured: false },
]

export const tours: Tour[] = defaultTours.filter((t) => t.featured).map((t) => ({ ...t, title: renderLines(t.title) }))
export const moreTours: Tour[] = defaultTours.filter((t) => !t.featured).map((t) => ({ ...t, title: renderLines(t.title) }))
export const allTours: Tour[] = [...tours, ...moreTours]
export const tourRecordsBySlug: Record<string, Record<string, unknown>> = Object.fromEntries(
  defaultTours.map((t) => [t.id, { ...t, slug: t.id }]),
)

registerContentType('tours', (items) => {
  for (const key of Object.keys(tourRecordsBySlug)) delete tourRecordsBySlug[key]
  const mapped: Tour[] = (items as Record<string, unknown>[]).map((item) => {
    const id = String(item.slug ?? item.id ?? '')
    if (id) tourRecordsBySlug[id] = item
    return {
      id,
      image: String(item.image ?? ''),
      type: String(item.type ?? 'Adventure'),
      title: renderLines(String(item.title ?? '')),
      price: String(item.price ?? ''),
      dates: String(item.dates ?? ''),
      days: Number(item.days ?? 1),
      style: (item.style as TourStyle) || 'group',
      featured: Boolean(item.featured),
      badge: typeof item.badge === 'string' && item.badge.trim() ? item.badge.trim() : undefined,
    }
  })
  const nextFeatured = mapped.filter((t) => t.featured)
  const nextMore = mapped.filter((t) => !t.featured)
  tours.splice(0, tours.length, ...(nextFeatured.length ? nextFeatured : mapped.slice(0, 6)))
  moreTours.splice(0, moreTours.length, ...nextMore)
  allTours.splice(0, allTours.length, ...mapped)
})

/* Tengile MalaMala hover: a pill label follows the cursor over the image and slides up from a mask. */
export function TourCard({ tour, showLength = false, datePrefix = 'from ', spotlight = false }: { tour: Tour; showLength?: boolean; datePrefix?: string; spotlight?: boolean }) {
  const card = useRef<HTMLAnchorElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)
  useFloatingLabel(card, label, media)
  const hasFromPrice = tour.price.trim().startsWith('$')
  const showDatePrefix = !/^(On request|Daily|Every)/i.test(tour.dates)
  return (
    <a className={`pillar${spotlight ? ' pillar--spotlight' : ''}`} href={tour.id ? `#/package/${encodeURIComponent(tour.id)}` : '/package'} ref={card}>
      <div className="pillar__img" ref={media} data-squircle="44">
        <img src={tour.image} alt="" loading="lazy" />
        {(tour.badge || tour.id === 'angkor-sunrise') && (
          <div className="pillar__badges">
            {tour.badge && <span className="pillar__badge">{tour.badge}</span>}
            {tour.id === 'angkor-sunrise' && <span className="pillar__badge pillar__badge--deal">Up to 50% off</span>}
          </div>
        )}
        <div className="pillar__overlay" aria-hidden="true">
          <div className="pillar__label" ref={label}>
            <span className="pill">{hasFromPrice ? `From ${tour.price}` : tour.price}</span>
            <span className="pill pill--icon">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </span>
          </div>
        </div>
      </div>
      <div className="pillar__meta">
        <p>{tour.type}{showLength && ` · ${tour.days} ${tour.days === 1 ? 'day' : 'days'}`}</p>
        <h3>{tour.title}</h3>
        <p className="pillar__date">{showDatePrefix && datePrefix}{tour.dates}</p>
        <span className="sr-only">{hasFromPrice ? `From ${tour.price} per person` : `Price ${tour.price}`}</span>
      </div>
    </a>
  )
}

/* ------------------------------------------------------------------ Blog */

export type Story = { slug: string; img: string; tag: string; title: string; excerpt: string; date: string; read: number }

export const stories: Story[] = [
  { slug: 'cambodia-travel-guide', img: images.stories[0], tag: 'Travel Guide', title: 'Cambodia Travel Guide: The 4 Iconic Destinations Ranked Among Asia’s Best', excerpt: 'Angkor Wat, Bayon, Ta Prohm and the Tuol Sleng Genocide Museum have been named among Asia’s Top 25 attractions in Tripadvisor’s 2026 Travelers’ Choice Awards. Here is why each one matters.', date: '2025-09-06', read: 7 },
  { slug: 'pagodas-of-siem-reap', img: images.stories[1], tag: 'Culture', title: 'Inside the Pagodas: Daily Life With the Monks of Siem Reap', excerpt: 'Alms rounds, chanting and saffron robes drying in the sun: a morning spent alongside the novice monks of Siem Reap.', date: '2026-02-26', read: 5 },
  { slug: 'phnom-penh-48-hours', img: images.stories[2], tag: 'City Guides', title: '48 Hours in Phnom Penh, From the Royal Palace to the Riverside', excerpt: 'Palaces, markets and riverside sunsets: how to spend two unhurried days in Cambodia’s capital.', date: '2026-02-09', read: 8 },
  { slug: 'remote-ruins', img: images.stories[3], tag: 'Hidden Temples', title: 'Where the Jungle Won: Exploring Remote Ruins Beyond the Crowds', excerpt: 'Beyond the crowds of Angkor, forest-swallowed ruins reward travellers who are willing to venture a little further.', date: '2026-01-21', read: 7 },
  { slug: 'tonle-sap-homestay', img: images.stories[4], tag: 'Community', title: 'A Night on the Water: Homestays of the Tonlé Sap', excerpt: 'Life on the Tonlé Sap rises and falls with the lake. We spent a night with a floating-village family to see it up close.', date: '2026-01-04', read: 6 },
  { slug: 'replanting-the-cardamoms', img: images.stories[5], tag: 'Conservation', title: 'Replanting the Cardamoms, One Seedling at a Time', excerpt: 'Meet the rangers and village volunteers restoring one of Southeast Asia’s last great rainforests.', date: '2025-12-15', read: 5 },
]

registerContentType('stories', (items) => {
  const nextStories: Story[] = []
  for (const raw of items as Record<string, unknown>[]) {
    const slug = String(raw.slug ?? '')
    if (!slug) continue
    nextStories.push({
      slug,
      img: String(raw.img ?? ''),
      tag: String(raw.tag ?? 'Story'),
      title: String(raw.title ?? slug),
      excerpt: String(raw.excerpt ?? ''),
      date: String(raw.date ?? ''),
      read: Number(raw.read ?? 5),
    })
    if (Array.isArray(raw.sections)) {
      blogPosts[slug] = {
        author: (raw.author as BlogPost['author']) ?? { name: 'Cambodia Overland' },
        intro: typeof raw.intro === 'string' && raw.intro ? raw.intro : undefined,
        sections: raw.sections as BlogPost['sections'],
        quote: (raw.quote as BlogPost['quote'])?.text ? (raw.quote as BlogPost['quote']) : undefined,
        tips: Array.isArray(raw.tips) && raw.tips.length ? (raw.tips as string[]) : undefined,
      }
    }
  }
  if (nextStories.length) {
    stories.splice(0, stories.length, ...nextStories)
  }
})

export const formatDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Here & Away story card: square image (zoom + darken on hover), category, title; the blog page adds an excerpt and date. Links to the article (#/stories/<slug>). */
export function StoryCard({ story, detailed = false, featured = false }: { story: Story; detailed?: boolean; featured?: boolean }) {
  const Title = featured ? 'h2' : 'h3'
  return (
    <a className={`story${featured ? ' story--featured' : ''}`} href={`/stories/${story.slug}`}>
      <div className="story__media">
        <img src={story.img} alt="" loading={featured ? undefined : 'lazy'} />
      </div>
      <div className="story__body">
        <p className="story__tag">{story.tag}</p>
        <Title className="story__title">{story.title}</Title>
        {detailed && (
          <>
            <p className="story__excerpt">{story.excerpt}</p>
            <p className="story__meta"><time dateTime={story.date}>{formatDate(story.date)}</time> · {story.read} min read</p>
          </>
        )}
      </div>
    </a>
  )
}
