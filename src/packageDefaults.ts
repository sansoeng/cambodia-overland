import { images } from './siteImages'
import type { Feature } from './motion'

export type PackageStay = {
  img: string
  name: string
  place: string
  nights: string
  note: string
  details: string
}

export type GoodToKnowIcon = 'group' | 'activity' | 'weather' | 'packing' | 'accessibility'

export type PackageGoodToKnow = {
  title: string
  text: string
  iconKey: GoodToKnowIcon
}

export type PackageGuide = {
  name: string
  role: string
  bio: string
  img: string
}

export type RouteStop = {
  name: string
  days: string
  lon: number
  lat: number
  label: 'l' | 'r'
  img: string
}

export type ItineraryDay = {
  layout: 'h' | 'v' | 'w'
  img: string
  img2?: string
  place: string
  text: string
  details: string
}

export type PackageGalleryPhoto = {
  src: string
  alt?: string
}

export type PackageDetailsData = {
  slug: string
  title: string
  price: string
  priceNumber: number
  dates: string
  days: number
  image: string
  durationLabel: string
  groupSize: string
  activityLevel: string
  bookingNote: string
  overview: string
  gallery: PackageGalleryPhoto[]
  included: string[]
  notIncluded: string[]
  stays: PackageStay[]
  goodToKnow: PackageGoodToKnow[]
  guide: PackageGuide
  routeTitle: string
  routeStops: RouteStop[]
  highlights: Feature[]
  itineraryIntroImg: string
  itineraryDays: ItineraryDay[]
  bookingDepartures: string[]
  bookingRooms: string[]
}

export const GOOD_TO_KNOW_ICONS: Record<GoodToKnowIcon, string> = {
  group:
    'M9 4.5a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5ZM3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5a3 3 0 0 1 0 5.8M18 14.4c1.8.6 3 2.4 3 5.1',
  activity:
    'M13 4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM9.5 21l2.5-6.5 2.5 2V21M12 14.5l1-5-3 1.5-1.5 3M13 9.5l2 3 3 1M7 21l2.5-5',
  weather:
    'M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  packing:
    'M8 7V5.5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2V7M6 7h12a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V8.5A1.5 1.5 0 0 1 6 7ZM4.5 12.5h15M9.5 12.5V15M14.5 12.5V15',
  accessibility:
    'M12 3.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM5 9l7 1 7-1M12 10v4.5M12 14.5l-3 6M12 14.5l3 6',
}

export const DEFAULT_DISCOVERY_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '10 days, 9 nights',
  groupSize: '8–22 travellers',
  activityLevel: 'Moderate',
  bookingNote: 'No payment now. We confirm availability first.',
  overview:
    "This itinerary brings together Cambodia's ancient heritage, welcoming communities and remarkable natural landscapes. Travel from Siem Reap to Battambang, continue through the Cardamom Mountains and Tatai River, and finish in Kampot with onward connections to Vietnam.",
  gallery: images.tripGallery.map((src, i) => ({
    src,
    alt: `Cambodia trip photo ${i + 1}`,
  })),
  included: ['Free Guide Tours', 'Transportations', 'Food & Drinks', '9 nights’ accommodation'],
  notIncluded: ['International flights', 'Visa fees', 'Travel insurance', 'Tips & personal expenses'],
  stays: [
    {
      img: images.tripStays.siemReap,
      name: 'Boutique hotel',
      place: 'Siem Reap',
      nights: 'Nights 1–2',
      note: 'A calm base near the old market, with a pool for after the temples.',
      details:
        'A calm boutique hotel a short walk from the old market and Pub Street. Rooms open onto a leafy courtyard and saltwater pool, a welcome place to cool off after early starts at Angkor. Breakfast is included each morning.',
    },
    {
      img: images.tripStays.battambang,
      name: 'Colonial guesthouse',
      place: 'Battambang',
      nights: 'Nights 3–4',
      note: 'Restored French-era rooms a short walk from the river.',
      details:
        'A restored French-era house near the Sangkae River, with high ceilings, tiled floors and shuttered windows. It is an easy base for the countryside bike ride and the evening trip to the Phnom Sampov bat cave.',
    },
    {
      img: images.tripStays.tatai,
      name: 'Canvas & Orchids Retreat',
      place: 'Tatai River',
      nights: 'Nights 5–6',
      note: 'Riverside tents deep in the Cardamom rainforest.',
      details:
        'Spacious safari tents on stilts above the Tatai River, reached only by boat. Wake to birdsong in the Cardamom rainforest, kayak from your deck and spend evenings by the water. Meals are served at the riverside lodge.',
    },
    {
      img: images.tripStays.phumTeukSre,
      name: 'Rural bungalow',
      place: 'Phum Teuk Sre',
      nights: 'Night 7',
      note: 'A quiet garden bungalow in the Sre Ambel countryside.',
      details:
        'A simple, comfortable wooden bungalow in a quiet garden in the Sre Ambel countryside. A slow evening of village life and golden-hour views before the early ride up Cloud River Mountain.',
    },
    {
      img: images.tripStays.kampot,
      name: 'Riverside hotel',
      place: 'Kampot',
      nights: 'Nights 8–9',
      note: 'Easy strolls to the old town, cafés and the river.',
      details:
        'A relaxed hotel on the Kampot River, a short stroll from the French-colonial old town, cafés and the night market. Watch the sunset over Bokor Mountain from the terrace after a day among the pepper farms.',
    },
  ],
  goodToKnow: [
    { title: 'Group size', text: 'Small groups of 8 to 22 travellers, led by a local guide.', iconKey: 'group' },
    {
      title: 'Activity level',
      text: 'Moderate. Easy bike rides, kayaking, swimming and short walks, as active or restful as you like.',
      iconKey: 'activity',
    },
    {
      title: 'Best time to go',
      text: 'November to March is dry and warm, around 25–32°C, with short rainforest showers.',
      iconKey: 'weather',
    },
    {
      title: 'What to bring',
      text: 'Light layers, rain jacket, swimwear, sturdy sandals, insect repellent and motion-sickness tablets.',
      iconKey: 'packing',
    },
    {
      title: 'Accessibility',
      text: 'Some days include boats and uneven trails. Message us for details.',
      iconKey: 'accessibility',
    },
  ],
  guide: {
    name: 'Taimi',
    role: 'Expert',
    bio: 'Hi! My name is Taimi and I love all things travel. I have hosted many group trips over the years and am most known for my masterfully curated journeys through the temples of Angkor. Join me on my next adventure!',
    img: images.guidePhoto,
  },
  routeTitle: 'Six stops,\none journey',
  routeStops: [
    { name: 'Siem Reap', days: 'Day 01–02', lon: 103.86, lat: 13.362, label: 'r', img: images.itineraryDays[1].main },
    { name: 'Battambang', days: 'Day 03–04', lon: 103.198, lat: 13.095, label: 'l', img: images.itineraryDays[3].main },
    { name: 'Tatai River', days: 'Day 05–06', lon: 103.12, lat: 11.58, label: 'l', img: images.tripHighlights[1] },
    { name: 'Phum Teuk Sre', days: 'Day 07', lon: 103.77, lat: 11.12, label: 'r', img: images.itineraryDays[6].main },
    { name: 'Kampot', days: 'Day 08–09', lon: 104.18, lat: 10.61, label: 'l', img: images.itineraryDays[8].main },
    { name: 'Ha Tien, Vietnam', days: 'Day 10', lon: 104.48, lat: 10.38, label: 'r', img: images.itineraryDays[9].main },
  ],
  highlights: [
    {
      img: images.tripHighlights[0],
      eyebrow: 'Trip highlight',
      alt: 'Bats flying across the evening sky',
      title: 'Bats of Phnom Sampov',
      text: 'At dusk near Battambang, hundreds of thousands of bats pour from a limestone cave in one long ribbon across the sky',
    },
    {
      img: images.tripHighlights[1],
      eyebrow: 'Trip highlight',
      alt: 'Waterfall in the rainforest',
      title: 'Tatai River',
      text: 'Kayak mangrove channels, swim beneath Tatai Waterfall and fall asleep to the sounds of the Cardamom rainforest',
    },
    {
      img: images.tripHighlights[2],
      eyebrow: 'Trip highlight',
      alt: 'Misty mountain peak at sunrise',
      title: 'Cloud River sunrise',
      text: 'A pre-dawn ride to Cloud River Mountain for sunrise and breakfast above a sea of mist',
    },
  ],
  itineraryIntroImg: images.itineraryIntro,
  itineraryDays: [
    {
      layout: 'h',
      img: images.itineraryDays[0].main,
      place: 'Arrival in Siem Reap',
      text: 'Arrive at Siem Reap-Angkor airport, transfer to your hotel and rest after the journey.',
      details:
        'You’re met at Siem Reap-Angkor International Airport and taken to your hotel. The rest of the day is free to settle in and recover from your flight.',
    },
    {
      layout: 'v',
      img: images.itineraryDays[1].main,
      img2: images.itineraryDays[1].second,
      place: 'Angkor Wat and quiet temples',
      text: 'Angkor Wat and quieter temples, ideally by bike through the forest.',
      details:
        'Explore world-famous Angkor Wat and quieter temples away from the busiest routes. We suggest cycling forest trails between the sites, far from the crowds.',
    },
    {
      layout: 'w',
      img: images.itineraryDays[2].main,
      place: 'Boat to Battambang',
      text: 'Cruise Tonle Sap Lake and the Sangkae River past floating villages.',
      details:
        'A 6–7 hour boat journey across Tonle Sap Lake and up the Sangkae River, past floating villages, wetlands and river life. Check in and rest for the evening.',
    },
    {
      layout: 'v',
      img: images.itineraryDays[3].main,
      img2: images.itineraryDays[3].second,
      place: 'Battambang and the bat cave',
      text: 'Countryside by bike, then a river of bats from Phnom Sampov at dusk.',
      details:
        'A gentle bicycle ride through villages and rice fields around Battambang. Before sunset, watch hundreds of thousands of bats stream from the Phnom Sampov cave across the evening sky.',
    },
    {
      layout: 'h',
      img: images.itineraryDays[4].main,
      place: 'Into the Cardamoms',
      text: 'Head south into the rainforest to a riverside retreat on the Tatai.',
      details:
        'Leave Battambang for the Cardamom Mountains, one of Southeast Asia’s last great rainforests. Arrive at the Canvas & Orchids Retreat on the Tatai River for a quiet jungle evening.',
    },
    {
      layout: 'w',
      img: images.itineraryDays[5].main,
      place: 'Tatai River and rainforest',
      text: 'Kayak mangroves, swim at Tatai Waterfall or take a guided wildlife walk.',
      details:
        'Spend the day your way: kayak mangrove channels to Koh Andet Island, take a boat to Tatai Waterfall and swim in forest pools, or join a guided wildlife walk.',
    },
    {
      layout: 'v',
      img: images.itineraryDays[6].main,
      img2: images.itineraryDays[6].second,
      place: 'Tatai River to Phum Teuk Sre',
      text: 'A slow afternoon in a rural bungalow with golden-hour countryside views.',
      details:
        'After breakfast, head to Phum Teuk Sre in Sre Ambel and check into your rural bungalow. Spend a slow afternoon soaking up the countryside and golden-hour views.',
    },
    {
      layout: 'h',
      img: images.itineraryDays[7].main,
      place: 'Cloud River Mountain to Kampot',
      text: 'Sunrise above the clouds, a reservoir cruise, then riverside Kampot.',
      details:
        'Rise early for a motorbike ride up Cloud River Mountain to catch sunrise and breakfast above the misty canopy. After a reservoir cruise, continue south to Kampot for a relaxed evening.',
    },
    {
      layout: 'w',
      img: images.itineraryDays[8].main,
      place: 'Kampot at leisure',
      text: 'Wander French-colonial streets or taste Kampot pepper at the source.',
      details:
        'A free day to explore Kampot’s French-colonial streets, café-hop along the river or relax at your hotel. Or join a plantation tour to taste the famous Kampot pepper at the source.',
    },
    {
      layout: 'h',
      img: images.itineraryDays[9].main,
      place: 'Onward to Vietnam or Phnom Penh',
      text: 'Cross overland to Ha Tien in Vietnam, or travel on via Phnom Penh.',
      details:
        'Option 1: transfer to the Prek Chak border and cross into Vietnam at Ha Tien. Option 2: travel by road to Phnom Penh, then on to Ho Chi Minh City by flight or bus, depending on your plans and visa.',
    },
  ],
  bookingDepartures: [
    '29 Nov – 8 Dec 2026 (group departure)',
    'Other dates in 2026–27',
    'A private trip on my own dates',
  ],
  bookingRooms: ['Twin or double share', 'Single room (supplement applies)', 'Not sure yet'],
}

export function parsePriceNumber(price: string, fallback = 1350): number {
  const digits = String(price || '').replace(/[^0-9.]/g, '')
  const parsed = Number(digits)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function mergePackageDetails(
  raw: Record<string, unknown> | undefined,
  fallbackSlug = 'discovery',
): PackageDetailsData {
  const slug = typeof raw?.slug === 'string' && raw.slug ? raw.slug : fallbackSlug
  const title =
    typeof raw?.title === 'string' && raw.title.trim()
      ? raw.title.trim()
      : 'Cambodia Discovery\nTemples to Rainforests'
  const price = typeof raw?.price === 'string' && raw.price.trim() ? raw.price.trim() : '$1,350'
  const dates = typeof raw?.dates === 'string' && raw.dates.trim() ? raw.dates.trim() : '29 Nov – 8 Dec 2026'
  const days = Number(raw?.days) > 0 ? Number(raw?.days) : 10
  const image = typeof raw?.image === 'string' && raw.image.trim() ? raw.image.trim() : images.tours.discovery

  const rawGallery: PackageGalleryPhoto[] = Array.isArray(raw?.gallery)
    ? (raw.gallery as unknown[])
        .map((g, i): PackageGalleryPhoto | null => {
          if (typeof g === 'string' && g.trim()) return { src: g.trim(), alt: `${title.replace(/\n/g, ' ')} photo ${i + 1}` }
          if (g && typeof g === 'object' && typeof (g as { src?: unknown }).src === 'string' && (g as { src: string }).src.trim()) {
            const obj = g as { src: string; alt?: string }
            return { src: obj.src.trim(), alt: obj.alt || `${title.replace(/\n/g, ' ')} photo ${i + 1}` }
          }
          return null
        })
        .filter((x): x is PackageGalleryPhoto => x !== null)
    : []

  const rawIncluded = Array.isArray(raw?.included)
    ? (raw.included as unknown[]).filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
    : []
  const rawNotIncluded = Array.isArray(raw?.notIncluded)
    ? (raw.notIncluded as unknown[]).filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
    : []

  const rawStays = Array.isArray(raw?.stays)
    ? (raw.stays as Record<string, unknown>[])
        .filter((s) => s && typeof s.name === 'string' && s.name.trim())
        .map((s) => ({
          img: typeof s.img === 'string' && s.img ? s.img : images.tripStays.siemReap,
          name: String(s.name),
          place: String(s.place ?? ''),
          nights: String(s.nights ?? ''),
          note: String(s.note ?? ''),
          details: String(s.details || s.note || ''),
        }))
    : []

  const rawGoodToKnow = Array.isArray(raw?.goodToKnow)
    ? (raw.goodToKnow as Record<string, unknown>[])
        .filter((g) => g && typeof g.title === 'string' && g.title.trim())
        .map((g) => ({
          title: String(g.title),
          text: String(g.text ?? ''),
          iconKey: (typeof g.iconKey === 'string' && g.iconKey in GOOD_TO_KNOW_ICONS ? g.iconKey : 'group') as GoodToKnowIcon,
        }))
    : []

  const rawGuide = raw?.guide && typeof raw.guide === 'object' ? (raw.guide as Record<string, unknown>) : null
  const guide: PackageGuide = {
    name: typeof rawGuide?.name === 'string' && rawGuide.name.trim() ? rawGuide.name : DEFAULT_DISCOVERY_DETAILS.guide.name,
    role: typeof rawGuide?.role === 'string' && rawGuide.role.trim() ? rawGuide.role : DEFAULT_DISCOVERY_DETAILS.guide.role,
    bio: typeof rawGuide?.bio === 'string' && rawGuide.bio.trim() ? rawGuide.bio : DEFAULT_DISCOVERY_DETAILS.guide.bio,
    img: typeof rawGuide?.img === 'string' && rawGuide.img.trim() ? rawGuide.img : DEFAULT_DISCOVERY_DETAILS.guide.img,
  }

  const rawStops = Array.isArray(raw?.routeStops)
    ? (raw.routeStops as Record<string, unknown>[])
        .filter((s) => s && typeof s.name === 'string' && s.name.trim() && Number.isFinite(Number(s.lon)) && Number.isFinite(Number(s.lat)))
        .map((s) => ({
          name: String(s.name),
          days: String(s.days ?? ''),
          lon: Number(s.lon),
          lat: Number(s.lat),
          label: (s.label === 'l' ? 'l' : 'r') as 'l' | 'r',
          img: typeof s.img === 'string' && s.img ? s.img : image,
        }))
    : []

  const rawHighlights = Array.isArray(raw?.highlights)
    ? (raw.highlights as Record<string, unknown>[])
        .filter((h) => h && typeof h.title === 'string' && h.title.trim())
        .map((h) => ({
          img: typeof h.img === 'string' && h.img ? h.img : image,
          eyebrow: typeof h.eyebrow === 'string' && h.eyebrow ? h.eyebrow : 'Trip highlight',
          alt: typeof h.alt === 'string' && h.alt ? h.alt : String(h.title),
          title: String(h.title),
          text: String(h.text ?? ''),
        }))
    : []

  const rawDays = Array.isArray(raw?.itineraryDays)
    ? (raw.itineraryDays as Record<string, unknown>[])
        .filter((d) => d && typeof d.place === 'string' && d.place.trim())
        .map((d) => ({
          layout: (d.layout === 'v' || d.layout === 'w' ? d.layout : 'h') as 'h' | 'v' | 'w',
          img: typeof d.img === 'string' && d.img ? d.img : image,
          img2: typeof d.img2 === 'string' && d.img2 ? d.img2 : undefined,
          place: String(d.place),
          text: String(d.text ?? ''),
          details: String(d.details || d.text || ''),
        }))
    : []

  const rawDepartures = Array.isArray(raw?.bookingDepartures)
    ? (raw.bookingDepartures as unknown[]).filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
    : []
  const rawRooms = Array.isArray(raw?.bookingRooms)
    ? (raw.bookingRooms as unknown[]).filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
    : []

  return {
    slug,
    title,
    price,
    priceNumber: parsePriceNumber(price, 1350),
    dates,
    days,
    image,
    durationLabel:
      typeof raw?.durationLabel === 'string' && raw.durationLabel.trim()
        ? raw.durationLabel.trim()
        : `${days} ${days === 1 ? 'day' : 'days'}${days > 1 ? `, ${days - 1} nights` : ''}`,
    groupSize:
      typeof raw?.groupSize === 'string' && raw.groupSize.trim()
        ? raw.groupSize.trim()
        : DEFAULT_DISCOVERY_DETAILS.groupSize,
    activityLevel:
      typeof raw?.activityLevel === 'string' && raw.activityLevel.trim()
        ? raw.activityLevel.trim()
        : DEFAULT_DISCOVERY_DETAILS.activityLevel,
    bookingNote:
      typeof raw?.bookingNote === 'string' && raw.bookingNote.trim()
        ? raw.bookingNote.trim()
        : DEFAULT_DISCOVERY_DETAILS.bookingNote,
    overview:
      typeof raw?.overview === 'string' && raw.overview.trim()
        ? raw.overview.trim()
        : DEFAULT_DISCOVERY_DETAILS.overview,
    gallery: rawGallery.length ? rawGallery : DEFAULT_DISCOVERY_DETAILS.gallery,
    included: rawIncluded.length ? rawIncluded : DEFAULT_DISCOVERY_DETAILS.included,
    notIncluded: rawNotIncluded.length ? rawNotIncluded : DEFAULT_DISCOVERY_DETAILS.notIncluded,
    stays: rawStays.length ? rawStays : DEFAULT_DISCOVERY_DETAILS.stays,
    goodToKnow: rawGoodToKnow.length ? rawGoodToKnow : DEFAULT_DISCOVERY_DETAILS.goodToKnow,
    guide,
    routeTitle:
      typeof raw?.routeTitle === 'string' && raw.routeTitle.trim()
        ? raw.routeTitle.trim()
        : DEFAULT_DISCOVERY_DETAILS.routeTitle,
    routeStops: rawStops.length >= 2 ? rawStops : DEFAULT_DISCOVERY_DETAILS.routeStops,
    highlights: rawHighlights.length ? rawHighlights : DEFAULT_DISCOVERY_DETAILS.highlights,
    itineraryIntroImg:
      typeof raw?.itineraryIntroImg === 'string' && raw.itineraryIntroImg.trim()
        ? raw.itineraryIntroImg.trim()
        : DEFAULT_DISCOVERY_DETAILS.itineraryIntroImg,
    itineraryDays: rawDays.length ? rawDays : DEFAULT_DISCOVERY_DETAILS.itineraryDays,
    bookingDepartures: rawDepartures.length
      ? rawDepartures
      : [`${dates} (group departure)`, 'Other dates in 2026–27', 'A private trip on my own dates'],
    bookingRooms: rawRooms.length ? rawRooms : DEFAULT_DISCOVERY_DETAILS.bookingRooms,
  }
}
