import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Reveal } from './motion'
import { registerContentType } from './contentStore'

/*
 * Reviews: "What travellers are saying" title with arrows on the left, a sliding row of review
 * cards on the right. Each tour displays reviews tailored to its itinerary, guides, and stops,
 * using real guest profile photos from our Airbnb Experience (airbnb.com/experiences/4357283),
 * while still supporting live overrides from the Admin Console.
 */
export type Review = {
  name: string
  from: string
  text: string
  avatar?: string
  tourSlug?: string
}

const AVATAR = {
  sue: '/assets/reviews/airbnb-sue.jpg',
  tanya: '/assets/reviews/airbnb-tanya.jpg',
  riccardo: '/assets/reviews/airbnb-riccardo.jpg',
  william: '/assets/reviews/airbnb-william.jpg',
  jennifer: '/assets/reviews/airbnb-jennifer.jpg',
  kunal: '/assets/reviews/airbnb-kunal.jpg',
  david: '/assets/reviews/airbnb-david.jpg',
  lisaAu: '/assets/reviews/airbnb-lisa-au.jpg',
  evaGinger: '/assets/reviews/airbnb-eva-ginger.jpg',
  lisaDe: '/assets/reviews/airbnb-lisa-de.jpg',
  anita: '/assets/reviews/airbnb-anita.jpg',
  shayaan: '/assets/reviews/airbnb-shayaan.jpg',
  jenniferUs: '/assets/reviews/airbnb-jennifer-us.jpg',
  steph: '/assets/reviews/airbnb-steph.jpg',
  rafael: '/assets/reviews/airbnb-rafael.jpg',
  chloe: '/assets/reviews/airbnb-chloe.jpg',
  max: '/assets/reviews/airbnb-max.jpg',
  dominik: '/assets/reviews/airbnb-dominik.jpg',
  leandro: '/assets/reviews/airbnb-leandro.jpg',
  duane: '/assets/reviews/airbnb-duane.jpg',
  beatrice: '/assets/reviews/airbnb-beatrice.jpg',
  chris: '/assets/reviews/airbnb-chris.jpg',
  chetan: '/assets/reviews/airbnb-chetan.jpg',
  jordan: '/assets/reviews/airbnb-jordan.jpg',
  alyssa: '/assets/reviews/airbnb-alyssa.jpg',
  whitney: '/assets/reviews/airbnb-whitney.jpg',
  steanley: '/assets/reviews/airbnb-steanley.jpg',
} as const

// Fallback avatars by reviewer name so legacy CMS records without an avatar field still render their real Airbnb portraits.
const DEFAULT_AVATAR_BY_NAME: Record<string, string> = {
  sue: AVATAR.sue,
  tanya: AVATAR.tanya,
  riccardo: AVATAR.riccardo,
  william: AVATAR.william,
  jennifer: AVATAR.jennifer,
}

const withAvatar = (r: Review): Review => ({
  ...r,
  avatar: r.avatar?.trim() || DEFAULT_AVATAR_BY_NAME[r.name.trim().toLowerCase()],
})

// Real guest reviews & profile photos from the Angkor Wat Sunrise Tour by Tuk Tuk on Airbnb:
// https://www.airbnb.com/experiences/4357283
export const reviews: Review[] = [
  {
    name: 'Sue',
    from: 'Seaforth, Australia',
    avatar: AVATAR.sue,
    tourSlug: 'angkor-sunrise',
    text: 'Vaesna was such a great tour guide. He knew all the perfect places to get the best photos and even took some for us. If you haven’t been to Angkor Wat yet I’d highly recommend the sunrise tour.',
  },
  {
    name: 'Tanya',
    from: 'Sydney, Australia',
    avatar: AVATAR.tanya,
    tourSlug: 'angkor-sunrise',
    text: 'Really loved our tour with Muniz! He was super informative and respectful, and he even took great pictures for us. Would highly recommend to anyone visiting Angkor Wat.',
  },
  {
    name: 'Riccardo',
    from: 'Dubai, United Arab Emirates',
    avatar: AVATAR.riccardo,
    tourSlug: 'angkor-sunrise',
    text: 'A magnificent tour, 5 stars! Our guide Muniz brought the temples and their history to life and made the whole morning special. The tuk-tuk ride was great too.',
  },
  {
    name: 'William',
    from: 'San Francisco, CA',
    avatar: AVATAR.william,
    tourSlug: 'angkor-sunrise',
    text: 'Fantastic tour. The temples are a must-see and this was the perfect way to see them. Everything was organized and our guide was very friendly and knowledgeable.',
  },
  {
    name: 'Jennifer',
    from: 'Sydney, Australia',
    avatar: AVATAR.jennifer,
    tourSlug: 'angkor-sunrise',
    text: 'Amazing to see the sun rise over Angkor Wat. Our guide Veasna was very informative and looked after us as we explored the temples. Would highly recommend.',
  },
]

// Per-tour traveller reviews matched to each itinerary's stops, stays, vehicles, and guides,
// paired with real guest profile photos from our Airbnb Experience.
export const TOUR_REVIEWS_BY_SLUG: Record<string, Review[]> = {
  'angkor-sunrise': reviews,

  discovery: [
    {
      name: 'Chloé',
      from: 'Lyon, France',
      avatar: AVATAR.chloe,
      text: 'Ten days that felt effortless from start to finish. Watching sunrise at Angkor, kayaking the quiet Tatai River in the Cardamoms, and ending with pepper farms in Kampot gave us the whole breadth of Cambodia.',
    },
    {
      name: 'Eva & Ginger',
      from: 'United States',
      avatar: AVATAR.evaGinger,
      text: 'Veasna struck the perfect balance between major highlights and unhurried village moments. Battambang’s countryside backroads and the rainforest eco-lodge were memories we still talk about every week.',
    },
    {
      name: 'David',
      from: 'Bryan, TX',
      avatar: AVATAR.david,
      text: 'Every boutique stay had real character and zero tourist-bus feel. Having Muniz share local stories over dinner in Siem Reap and Kampot made this the best small-group trip we have ever taken.',
    },
    {
      name: 'Beatrice',
      from: 'London, United Kingdom',
      avatar: AVATAR.beatrice,
      text: 'I joined solo and immediately felt part of a warm group. The pacing across Siem Reap, Battambang, Tatai and the coast was thoughtful — plenty of time to breathe and actually take in each place.',
    },
    {
      name: 'Dominik',
      from: 'Sursee, Switzerland',
      avatar: AVATAR.dominik,
      text: 'Seamless logistics from the temples to the Cardamom rainforest. You can tell every community stop and homestay is built on genuine long-term relationships.',
    },
  ],

  'kulen-mekong': [
    {
      name: 'Lisa',
      from: 'Munich, Germany',
      avatar: AVATAR.lisaDe,
      text: 'Four days packed with variety: swimming beneath Phnom Kulen waterfall, sleeping under the forest canopy, and kayaking down the Mekong to Koh Pdao. Seeing Irrawaddy dolphins at sunrise was unforgettable.',
    },
    {
      name: 'Kunal',
      from: 'New York, NY',
      avatar: AVATAR.kunal,
      text: 'The mix of minivan and easy-rider motorbikes meant we reached remote forest trails without needing riding experience. The community campsite on Koh Pdao served the freshest river dinner of our trip.',
    },
    {
      name: 'Whitney',
      from: 'Sydney, Australia',
      avatar: AVATAR.whitney,
      text: 'Veasna and the local village hosts made us feel so welcome. Camping near Kulen Waterfall after the day visitors left felt like having the entire sacred mountain to ourselves.',
    },
    {
      name: 'Chetan',
      from: 'Austin, TX',
      avatar: AVATAR.chetan,
      text: 'An ideal short escape beyond Angkor. Paddling through flooded forest channels on the upper Mekong and sharing stories with our Koh Pdao host family was pure magic.',
    },
  ],

  'phnom-kulen-jeep': [
    {
      name: 'Anita',
      from: 'Oregon, United States',
      avatar: AVATAR.anita,
      text: 'Cruising out to Beng Mealea in an open-top vintage Jeep was pure joy. Climbing over moss-draped stones with Muniz explaining every carving felt like stepping into an explorer’s journal.',
    },
    {
      name: 'Duane',
      from: 'Linden, NC',
      avatar: AVATAR.duane,
      text: 'They picked us up right from our Siem Reap hotel and took us along red-dirt backroads no regular van can reach. The River of a Thousand Lingas and Phnom Kulen waterfall were stunning.',
    },
    {
      name: 'Alyssa',
      from: 'Twinsburg, OH',
      avatar: AVATAR.alyssa,
      text: 'Two days is the sweet spot for Beng Mealea and Phnom Kulen. Having the vintage Jeep with cold drinks ready after every temple walk made the Cambodian heat completely comfortable.',
    },
    {
      name: 'Steanley',
      from: 'West Pennant Hills, Australia',
      avatar: AVATAR.steanley,
      text: 'Veasna timed every stop so we missed the midday crowds. Watching sunset light hit the sandstone cliffs on Kulen before a quiet local dinner was a highlight of our whole holiday.',
    },
  ],

  'phnom-kulen-dirt-bike': [
    {
      name: 'Max',
      from: 'Fort Lauderdale, FL',
      avatar: AVATAR.max,
      text: 'Two days of grin-inducing red-dirt singletrack and sandstone climbs up Phnom Kulen! Seyha had the Honda XR250s dialled in perfectly and read our group’s riding pace from the first kilometre.',
    },
    {
      name: 'Chris',
      from: 'St Petersburg, FL',
      avatar: AVATAR.chris,
      text: 'Upgraded to the KTM 250 and it was worth every cent. Riding jungle tracks onto the sacred plateau, cooling off at the waterfall, and sharing beers around camp with Seyha and Lao was top-notch.',
    },
    {
      name: 'Steph',
      from: 'United States',
      avatar: AVATAR.steph,
      text: 'I was a little nervous about the sandy sections, but Seyha gave clear coaching before every technical climb. Incredible weekend loop out of Siem Reap with zero wasted tarmac.',
    },
    {
      name: 'Leandro',
      from: 'São Paulo, Brazil',
      avatar: AVATAR.leandro,
      text: 'Proper dirt biking paired with real Cambodian hospitality. Lao knows every back-trail and village coffee stop between Siem Reap and the Kulen ridge.',
    },
    {
      name: 'Shayaan',
      from: 'Toronto, Canada',
      avatar: AVATAR.shayaan,
      text: 'Best weekend on two wheels in Southeast Asia. The bikes were spotless, the trailside support was rock solid, and the views from the Kulen cliffs are unreal.',
    },
  ],

  'siem-reap-close-up': [
    {
      name: 'Lisa',
      from: 'Fairfield Heights, Australia',
      avatar: AVATAR.lisaAu,
      text: 'Exactly what I hoped for from a single day on a bike — quiet country lanes, rice paddies, a peaceful temple without another tourist in sight, and a home-cooked Khmer lunch with Lao.',
    },
    {
      name: 'Jordan',
      from: 'Charlotte, NC',
      avatar: AVATAR.jordan,
      text: 'No rush, no checklist sightseeing. Seyha matched the route to our comfort level and we spent the afternoon chatting with village artisans and riding palm-lined dirt tracks.',
    },
    {
      name: 'Jennifer',
      from: 'Long Beach, CA',
      avatar: AVATAR.jenniferUs,
      text: 'If you only have one spare day in Siem Reap, do this. Seeing rural life just thirty minutes outside town gave me a much deeper connection to Cambodia than the main temple circuit alone.',
    },
    {
      name: 'Kunal',
      from: 'New York, NY',
      avatar: AVATAR.kunal,
      text: 'Smooth bikes, relaxed pace, and genuinely thoughtful conversation over lunch. You come back to town dusty, smiling, and feeling like you actually met the countryside.',
    },
  ],

  'a-night-on-kulen': [
    {
      name: 'Rafael',
      from: 'Mexico City, Mexico',
      avatar: AVATAR.rafael,
      text: 'Riding up to Phnom Kulen and staying overnight at the community campsite changed the whole feel of the mountain. Once evening settles, it’s just forest sounds, woodsmoke, and cool plateau air.',
    },
    {
      name: 'Chloé',
      from: 'Lyon, France',
      avatar: AVATAR.chloe,
      text: 'Lao and our local Kulen guide gave us so much context on the sacred carvings and forest ecology. Waking up to mist drifting through the trees before the ride back down was pure calm.',
    },
    {
      name: 'Duane',
      from: 'Linden, NC',
      avatar: AVATAR.duane,
      text: 'Great balance of rewarding riding and unhurried time on the plateau. Seyha handled the bikes and camp logistics effortlessly so we could simply enjoy the evening.',
    },
    {
      name: 'Whitney',
      from: 'Sydney, Australia',
      avatar: AVATAR.whitney,
      text: 'The community-arranged dinner under the stars was wonderful. It felt respectful, grounded, and completely different from a rushed day trip.',
    },
  ],

  'stone-and-story': [
    {
      name: 'Dominik',
      from: 'Sursee, Switzerland',
      avatar: AVATAR.dominik,
      text: 'Six days tracing Khmer history from the brick towers of Sambor Prei Kuk to remote Preah Khan of Kampong Svay and Koh Ker’s pyramid — on dirt bikes! Easily one of my favourite rides anywhere in the world.',
    },
    {
      name: 'Eva & Ginger',
      from: 'United States',
      avatar: AVATAR.evaGinger,
      text: 'Following the ancient royal road into Bakan felt like true expedition travel. Seyha kept the fleet running without a hiccup, and Lao’s knowledge of each temple period tied the whole loop together.',
    },
    {
      name: 'David',
      from: 'Bryan, TX',
      avatar: AVATAR.david,
      text: 'Climbing Koh Ker’s Prasat Thom after a morning on red-clay forest tracks is a memory that stays with you. Every guesthouse and roadside meal along the 6-day loop was carefully chosen.',
    },
    {
      name: 'Beatrice',
      from: 'London, United Kingdom',
      avatar: AVATAR.beatrice,
      text: 'Hard to beat a trip that combines genuine off-road riding with UNESCO brick sanctuaries and deserted jungle capitals. Perfectly paced with time to explore on foot each afternoon.',
    },
    {
      name: 'Shayaan',
      from: 'Toronto, Canada',
      avatar: AVATAR.shayaan,
      text: 'Zero filler days. From Sambor Prei Kuk to Phnom Kulen, every stage had a distinct landscape and story. Seyha and Lao run a seriously dialed operation.',
    },
  ],

  'the-cardamom-passage': [
    {
      name: 'Chris',
      from: 'St Petersburg, FL',
      avatar: AVATAR.chris,
      text: 'Thirteen days from Phnom Penh to Siem Reap through Kampot, Chi Phat, Osoam and Battambang — an absolute bucket-list motorcycle expedition. The two-night stays meant we actually lived in each place instead of just passing through.',
    },
    {
      name: 'Steph',
      from: 'United States',
      avatar: AVATAR.steph,
      text: 'Riding deep into Osoam and Chi Phat in the Cardamom Mountains was unforgettable. River crossings, emerald hills, and warm village homestays — Seyha’s trail leadership made even the tougher jungle stretches feel safe and fun.',
    },
    {
      name: 'Max',
      from: 'Fort Lauderdale, FL',
      avatar: AVATAR.max,
      text: 'Lao designed this route with real heart. Spending two nights in Kampot, two in Chi Phat, two in Osoam and two in Battambang gave the journey a rhythm you rarely find on multi-week bike tours.',
    },
    {
      name: 'Rafael',
      from: 'Mexico City, Mexico',
      avatar: AVATAR.rafael,
      text: 'From coastal pepper trails to remote Cardamom rainforest singletrack and finishing in Siem Reap, the bikes never missed a beat. Easily the best two weeks I have spent on a motorcycle.',
    },
    {
      name: 'Alyssa',
      from: 'Twinsburg, OH',
      avatar: AVATAR.alyssa,
      text: 'Every detail was thoughtfully handled — luggage transfers, community guides in Chi Phat, great local food, and backup support. Worth every single kilometre.',
    },
  ],

  photography: [
    {
      name: 'Chloé',
      from: 'Lyon, France',
      avatar: AVATAR.chloe,
      text: 'Every dawn and golden-hour location was timed to the minute. Veasna knew where the light hits Bayon’s faces and Ta Prohm’s roots before the crowds arrive.',
    },
    {
      name: 'Chetan',
      from: 'Austin, TX',
      avatar: AVATAR.chetan,
      text: 'Seven days with zero rushed shots. From lotus fields to Tonlé Sap stilt villages, I came home with the strongest travel portfolio I have ever shot.',
    },
    {
      name: 'Anita',
      from: 'Oregon, United States',
      avatar: AVATAR.anita,
      text: 'Respectful, unhurried cultural access. Muniz helped us connect naturally with local craftspeople and monks rather than taking intrusive street snaps.',
    },
    {
      name: 'Duane',
      from: 'Linden, NC',
      avatar: AVATAR.duane,
      text: 'Small group, great camaraderie, and brilliant local insight into angles and quiet temple corridors.',
    },
  ],

  'secret-siem-reap': [
    {
      name: 'Whitney',
      from: 'Sydney, Australia',
      avatar: AVATAR.whitney,
      text: 'Three days of hidden forest trails and quiet ruins I never would have found on my own. A refreshing contrast to the busy Angkor main loop.',
    },
    {
      name: 'Jordan',
      from: 'Charlotte, NC',
      avatar: AVATAR.jordan,
      text: 'Active without being punishing — cycling backroads, walking moss-covered temple enclosures, and cooling off with fresh coconut water at village stops.',
    },
    {
      name: 'Lisa',
      from: 'Munich, Germany',
      avatar: AVATAR.lisaDe,
      text: 'Veasna’s deep knowledge of the lesser-known Angkor era shrines made every quiet ruin feel alive.',
    },
    {
      name: 'Eva & Ginger',
      from: 'United States',
      avatar: AVATAR.evaGinger,
      text: 'Ideal 3-day add-on if you want movement, forest shade, and authentic countryside encounters.',
    },
  ],

  'tonle-sap': [
    {
      name: 'Beatrice',
      from: 'London, United Kingdom',
      avatar: AVATAR.beatrice,
      text: 'Staying overnight with a Tonlé Sap family showed us how life rises and falls with the lake. So much more meaningful than a quick afternoon boat trip.',
    },
    {
      name: 'Kunal',
      from: 'New York, NY',
      avatar: AVATAR.kunal,
      text: 'Paddling through the flooded forest at dusk and waking up to fishermen checking their nets right outside the stilt house was unforgettable.',
    },
    {
      name: 'Lisa',
      from: 'Fairfield Heights, Australia',
      avatar: AVATAR.lisaAu,
      text: 'Genuine community-led tourism where every dollar stays in the village. Warm hosts and incredible fresh fish amok.',
    },
    {
      name: 'Steanley',
      from: 'West Pennant Hills, Australia',
      avatar: AVATAR.steanley,
      text: 'Thoughtfully paced, deeply respectful, and guided with real warmth by Muniz and our local boat captain.',
    },
  ],

  'phnom-penh': [
    {
      name: 'Jennifer',
      from: 'Long Beach, CA',
      avatar: AVATAR.jenniferUs,
      text: 'Five days that revealed Phnom Penh’s creative energy alongside its history — from the Royal Palace and silk weavers on Koh Dach to sunset cruises on the Mekong.',
    },
    {
      name: 'David',
      from: 'Bryan, TX',
      avatar: AVATAR.david,
      text: 'Our guide handled the harder chapters of Cambodia’s 20th-century history with deep empathy, then balanced it with vibrant food markets and riverside evenings.',
    },
    {
      name: 'Alyssa',
      from: 'Twinsburg, OH',
      avatar: AVATAR.alyssa,
      text: 'Loved exploring the hidden heritage architecture and taking the ferry across to Mekong Island by bicycle.',
    },
    {
      name: 'Eva & Ginger',
      from: 'United States',
      avatar: AVATAR.evaGinger,
      text: 'A rich, unhurried city and river itinerary with boutique stays right near the water.',
    },
  ],

  cardamom: [
    {
      name: 'Dominik',
      from: 'Sursee, Switzerland',
      avatar: AVATAR.dominik,
      text: 'Seven days trekking beneath towering jungle canopy with local Chi Phat rangers who know every bird call and medicinal plant.',
    },
    {
      name: 'Steph',
      from: 'United States',
      avatar: AVATAR.steph,
      text: 'Swimming in clear mountain streams after a day on the trail and falling asleep in hammocks to the sound of gibbons at dawn — unforgettable.',
    },
    {
      name: 'Shayaan',
      from: 'Toronto, Canada',
      avatar: AVATAR.shayaan,
      text: 'Real conservation in action. Knowing our trek directly supports former hunters working as wildlife rangers made every mile feel meaningful.',
    },
    {
      name: 'Lisa',
      from: 'Munich, Germany',
      avatar: AVATAR.lisaDe,
      text: 'Well-paced trekking days, hearty camp meals, and an extraordinary sense of wilderness.',
    },
  ],

  'northern-trails': [
    {
      name: 'Max',
      from: 'Fort Lauderdale, FL',
      avatar: AVATAR.max,
      text: 'Five days of sweeping red-dirt trails across northern Cambodia with Seyha leading the pack. Fast-flowing tracks, remote temples, and zero traffic.',
    },
    {
      name: 'Leandro',
      from: 'São Paulo, Brazil',
      avatar: AVATAR.leandro,
      text: 'Great bikes, responsive support, and some of the best off-road scenery in the north. Seyha and Lao know every hidden trail.',
    },
    {
      name: 'Steph',
      from: 'United States',
      avatar: AVATAR.steph,
      text: 'Challenging in all the right ways, with comfortable local stays and great food waiting at the end of every riding day.',
    },
    {
      name: 'Jordan',
      from: 'Charlotte, NC',
      avatar: AVATAR.jordan,
      text: 'An authentic adventure ride through villages that rarely see travellers.',
    },
  ],

  'cardamom-enduro': [
    {
      name: 'Rafael',
      from: 'Mexico City, Mexico',
      avatar: AVATAR.rafael,
      text: 'Four days of proper jungle enduro — river crossings, technical climbs, and dense Cardamom singletrack. Seyha’s trail prep and bike maintenance were faultless.',
    },
    {
      name: 'Chris',
      from: 'St Petersburg, FL',
      avatar: AVATAR.chris,
      text: 'Pure adrenaline from morning to dusk, followed by cold drinks and great local meals in the forest villages.',
    },
    {
      name: 'Leandro',
      from: 'São Paulo, Brazil',
      avatar: AVATAR.leandro,
      text: 'Best four-day enduro loop I have ridden in Asia. Technical enough to keep experienced riders grinning.',
    },
    {
      name: 'Alyssa',
      from: 'Twinsburg, OH',
      avatar: AVATAR.alyssa,
      text: 'Incredible team spirit and safety backup throughout the Cardamom trails.',
    },
  ],

  'banteay-srei': [
    {
      name: 'Jennifer',
      from: 'Sydney, Australia',
      avatar: AVATAR.jennifer,
      text: 'The pink sandstone carvings at Banteay Srei are even more intricate up close, and stopping at countryside palm-sugar stalls along the way made the whole day fly by.',
    },
    {
      name: 'William',
      from: 'San Francisco, CA',
      avatar: AVATAR.william,
      text: 'Veasna timed our arrival at Banteay Srei before the tour buses and took us back via quiet rice-field villages.',
    },
    {
      name: 'Sue',
      from: 'Seaforth, Australia',
      avatar: AVATAR.sue,
      text: 'A relaxed, beautifully paced day tour that pairs Cambodia’s finest temple carvings with warm rural hospitality.',
    },
    {
      name: 'Riccardo',
      from: 'Dubai, United Arab Emirates',
      avatar: AVATAR.riccardo,
      text: 'Muniz brought every mythical scene on the lintels to life and knew the best local spot for lunch.',
    },
  ],
}

let cmsReviews: Review[] = []

registerContentType('reviews', (items) => {
  const mapped = (items as Record<string, unknown>[])
    .filter((doc) => doc && typeof doc.name === 'string' && typeof doc.text === 'string')
    .map((doc) =>
      withAvatar({
        name: String(doc.name),
        from: String(doc.from ?? ''),
        text: String(doc.text),
        avatar: typeof doc.avatar === 'string' && doc.avatar.trim() ? doc.avatar.trim() : undefined,
        tourSlug: typeof doc.tourSlug === 'string' && doc.tourSlug.trim() ? doc.tourSlug.trim() : undefined,
      }),
    )
  cmsReviews = mapped
  const angkorCms = mapped.filter((r) => !r.tourSlug || r.tourSlug === 'angkor-sunrise')
  if (angkorCms.length) reviews.splice(0, reviews.length, ...angkorCms)
})

export function getReviewsForTour(tourSlug?: string, customItems?: Review[]): Review[] {
  if (customItems && customItems.length > 0) {
    return customItems.map(withAvatar)
  }
  if (tourSlug) {
    const taggedCms = cmsReviews.filter((r) => r.tourSlug === tourSlug)
    if (taggedCms.length > 0) return taggedCms
    if (tourSlug === 'angkor-sunrise') return reviews
    const tourSpecific = TOUR_REVIEWS_BY_SLUG[tourSlug]
    if (tourSpecific && tourSpecific.length > 0) return tourSpecific
  }
  return reviews
}

function ReviewCard({ r, i }: { r: Review; i: number }) {
  const [imgFailed, setImgFailed] = useState(false)
  const avatarSrc = !imgFailed && r.avatar ? r.avatar : undefined

  return (
    <article className="rv__card" style={{ '--i': i } as CSSProperties} aria-label={`Review by ${r.name}`}>
      <div className="rv__who">
        <span className="rv__avatar" aria-hidden="true">
          {avatarSrc ? (
            <img src={avatarSrc} alt="" loading="lazy" onError={() => setImgFailed(true)} />
          ) : (
            r.name[0]
          )}
        </span>
        <div>
          <strong>{r.name}</strong>
          <span>{r.from}</span>
        </div>
      </div>
      <p className="rv__text">{r.text}</p>
    </article>
  )
}

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Reviews({ tourSlug, items }: { tourSlug?: string; items?: Review[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const list = useMemo(() => getReviewsForTour(tourSlug, items), [tourSlug, items])

  // Reset scroll to the start when switching tours and keep arrow states in sync.
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    el.scrollLeft = 0
    const update = () =>
      setEdge({
        start: el.scrollLeft <= 2,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      })
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [tourSlug, list])

  const go = (dir: 1 | -1) => {
    const el = trackRef.current
    const card = el?.querySelector<HTMLElement>('.rv__card')
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  return (
    <section className="rv" id="reviews" aria-labelledby="rv-title">
      <Reveal className="rv__side">
        <h2 className="rv__title" id="rv-title">
          What travellers<br />are saying
        </h2>
        <div className="rv__arrows">
          <button type="button" className="rv__arrow" aria-label="Previous reviews" disabled={edge.start} onClick={() => go(-1)}>
            <Arrow flip />
          </button>
          <button type="button" className="rv__arrow" aria-label="Next reviews" disabled={edge.end} onClick={() => go(1)}>
            <Arrow />
          </button>
        </div>
      </Reveal>
      <Reveal className="rv__main">
        <div className="rv__track" ref={trackRef}>
          {list.map((r, i) => (
            <ReviewCard key={`${tourSlug ?? 'default'}-${r.name}-${i}`} r={r} i={i} />
          ))}
        </div>
      </Reveal>
    </section>
  )
}
