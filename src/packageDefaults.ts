import { images } from './siteImages'
import type { Feature } from './motion'
import type { Review } from './Reviews'

export type DepartureStatus = 'available' | 'limited' | 'sold_out'

export type GroupDeparture = {
  label: string
  status: DepartureStatus
  wetravelUrl?: string
}

export type PackageStay = {
  img: string
  name: string
  place: string
  nights: string
  note: string
  details: string
}

export type GoodToKnowIcon = 'group' | 'activity' | 'weather' | 'packing' | 'accessibility' | 'location'

export type PackageGoodToKnow = {
  title: string
  text: string
  iconKey: GoodToKnowIcon
}

export type PackageLeader = {
  name: string
  role: string
  bio: string
  img: string
}

/** Older saved content stored one `guide` object; it still maps to the first tour leader. */
export type PackageGuide = PackageLeader

export type RouteStop = {
  name: string
  days: string
  description?: string
  lon: number
  lat: number
  label: 'l' | 'r'
  img: string
}

export type RouteMapKind = 'cambodia' | 'angkor'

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

export type PackageHighlightVideo = {
  src: string
  poster: string
  title?: string
  caption?: string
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
  highlightVideo?: PackageHighlightVideo
  gallery: PackageGalleryPhoto[]
  included: string[]
  notIncluded: string[]
  stays: PackageStay[]
  goodToKnow: PackageGoodToKnow[]
  leaders: PackageLeader[]
  teamNote: string
  routeTitle: string
  routeMap: RouteMapKind
  routeStops: RouteStop[]
  highlights: Feature[]
  itineraryIntroImg: string
  itineraryDays: ItineraryDay[]
  bookingDepartures: string[]
  bookingRooms: string[]
  groupDepartures?: GroupDeparture[]
  reviews?: Review[]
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
  location:
    'M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21ZM12 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
}

/** The hosts and guides on our Airbnb experience page, shown as a switcher on every package. */
const TOUR_LEADERS: PackageLeader[] = [
  {
    name: 'Veasna',
    role: 'Local guide & host',
    bio: 'A friendly, knowledgeable local guide and host who knows the quietest corners and best photo spots around Angkor. Guests love how he brings the temples and their history to life, and he speaks excellent English.',
    img: images.leaders.veasna,
  },
  {
    name: 'Muniz',
    role: 'Local guide',
    bio: 'A fun, knowledgeable local guide who brings the temples and their history to life. Guests love his positivity, his patient storytelling and the great photos he takes along the way.',
    img: images.leaders.muniz,
  },
]

const TOUR_TEAM_NOTE = ''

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
    { title: 'Group size', text: '8–22 travellers with a local guide.', iconKey: 'group' },
    { title: 'Activity level', text: 'Moderate — cycling, kayaking, swimming & short walks.', iconKey: 'activity' },
    { title: 'Best time to go', text: 'Nov–Mar: dry & warm (25–32°C).', iconKey: 'weather' },
    { title: 'What to bring', text: 'Light layers, rain jacket, swimwear & sturdy sandals.', iconKey: 'packing' },
    { title: 'Accessibility', text: 'Boats and uneven trails on some days.', iconKey: 'accessibility' },
  ],
  leaders: TOUR_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Six stops,\none journey',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Day 01–02',
      description: 'Angkor Wat & temples',
      lon: 103.86,
      lat: 13.362,
      label: 'r',
      img: images.itineraryDays[1].main,
    },
    {
      name: 'Battambang',
      days: 'Day 03–04',
      description: 'Boat cruise & bat caves',
      lon: 103.198,
      lat: 13.095,
      label: 'l',
      img: images.itineraryDays[3].main,
    },
    {
      name: 'Tatai River',
      days: 'Day 05–06',
      description: 'Rainforest & kayaking',
      lon: 103.12,
      lat: 11.58,
      label: 'l',
      img: images.tripHighlights[1],
    },
    {
      name: 'Phum Teuk Sre',
      days: 'Day 07',
      description: 'Rural bungalow stay',
      lon: 103.77,
      lat: 11.12,
      label: 'r',
      img: images.itineraryDays[6].main,
    },
    {
      name: 'Kampot',
      days: 'Day 08–09',
      description: 'Cloud River & pepper',
      lon: 104.18,
      lat: 10.61,
      label: 'l',
      img: images.itineraryDays[8].main,
    },
    {
      name: 'Ha Tien, Vietnam',
      days: 'Day 10',
      description: 'Border crossing',
      lon: 104.48,
      lat: 10.38,
      label: 'r',
      img: images.itineraryDays[9].main,
    },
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
  groupDepartures: [
    { label: '29 Nov – 8 Dec 2026', status: 'available' },
  ],
}

export const DEFAULT_KULEN_MEKONG_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '4 days, 3 nights',
  groupSize: 'Small group · 3+ travellers',
  activityLevel: 'Moderate',
  bookingNote: 'No payment now. We confirm availability first.',
  overview:
    'This four-day journey pairs the sacred plateau of Phnom Kulen with the wild waterways of the upper Mekong. Travel from Siem Reap by minivan and easy-rider motorbike, camp beneath the forest near Kulen Waterfall, kayak downstream to the community campsite at Koh Han, visit Sopheakmit Waterfall and overnight at Beng Mealea Lodge before returning to Siem Reap.',
  gallery: [
    { src: images.kulenMekong.waterfall, alt: 'Kulen Waterfall cascading into its jungle pool' },
    { src: images.kulenMekong.kayak, alt: 'Kayaks lined up on the sandbar beside the tents at Koh Han' },
    { src: images.kulenMekong.river, alt: 'The Mekong River winding past sandy banks and forest' },
    { src: images.kulenMekong.waterfallAerial, alt: 'Aerial view of Kulen Waterfall surrounded by jungle' },
    { src: images.kulenMekong.waterfallClose, alt: 'Close-up of the cascades at Kulen Waterfall' },
    { src: images.kulenMekong.campAerial, alt: 'Aerial view of the tent camp and boats on the Koh Han sandbar' },
    { src: images.kulenMekong.campTents, alt: 'A row of tents on the sandy riverbank at Koh Han' },
    { src: images.kulenMekong.floodedForest, alt: 'Flooded forest and calm channels along the Mekong' },
    { src: images.kulenMekong.birds, alt: 'Waterbirds roosting in the flooded trees near Koh Han' },
    { src: images.kulenMekong.sandbarCamp, alt: 'Camp set up on a narrow sandbar between two river channels' },
    { src: images.kulenMekong.campLife, alt: 'Travellers relaxing beside the tents on the sandbar' },
    { src: images.kulenMekong.campSunset, alt: 'Late afternoon light over the Koh Han sandbar camp' },
  ],
  included: [
    'Meals as specified in the itinerary',
    'Entrance fees & tickets',
    'Kayaking, camping experiences and lodge stay as mentioned',
    'All transportation as specified (private car, tuk tuk, bikes, kayaks)',
  ],
  notIncluded: ['International flights', 'Visa fees', 'Travel insurance', 'Tips & personal expenses'],
  stays: [
    {
      img: images.kulenMekong.waterfallAerial,
      name: 'Phnom Kulen campsite',
      place: 'Phnom Kulen National Park',
      nights: 'Night 1',
      note: 'Camp beneath the forest on the sacred Kulen plateau.',
      details:
        'After a day exploring hidden temples, the Sacred Reclining Buddha and Kulen Waterfall, settle in for a night camping inside Phnom Kulen National Park. Bring swimwear for the waterfall and a light layer for the cool evening.',
    },
    {
      img: images.kulenMekong.campAerial,
      name: 'Koh Han community campsite',
      place: 'Koh Han',
      nights: 'Night 2',
      note: 'Community-run riverside camp reached by kayak.',
      details:
        'Everything is set up by the community members of Koh Han before you arrive. Your bags are transferred by boat while you kayak downstream for about two hours, with stops for swimming and refreshing. Dinner is prepared by the local community and served under the stars.',
    },
    {
      img: images.kulenMekong.floodedForest,
      name: 'Beng Mealea Lodge',
      place: 'Beng Mealea',
      nights: 'Night 3',
      note: 'A relaxed garden lodge near Beng Mealea.',
      details:
        'After a local-style lunch at Sopheakmit Waterfall and a three-hour drive, unwind at Beng Mealea Lodge. A quiet garden setting to rest before the one-hour transfer back to Siem Reap after breakfast.',
    },
  ],
  goodToKnow: [
    { title: 'Group size', text: 'Small groups; priced for 3 adults.', iconKey: 'group' },
    { title: 'Activity level', text: 'Moderate — easy kayaking, motorbike rides & 2 camp nights.', iconKey: 'activity' },
    { title: 'Best time to go', text: 'Nov–Mar: dry & warm for camping.', iconKey: 'weather' },
    { title: 'What to bring', text: 'Swimwear, torch, quick-dry clothes & rain jacket.', iconKey: 'packing' },
    { title: 'Camping & access', text: '2 camping nights with basic shared facilities.', iconKey: 'accessibility' },
  ],
  leaders: TOUR_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Five stops,\none river journey',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Day 01 & 04',
      description: 'Start & finish',
      lon: 103.86,
      lat: 13.362,
      label: 'r',
      img: images.kulenMekong.waterfallClose,
    },
    {
      name: 'Phnom Kulen',
      days: 'Day 01–02',
      description: 'Temples & waterfall',
      lon: 104.11,
      lat: 13.58,
      label: 'l',
      img: images.kulenMekong.waterfall,
    },
    {
      name: 'Koh Han',
      days: 'Day 02–03',
      description: 'Kayaking & camp',
      lon: 105.98,
      lat: 13.73,
      label: 'r',
      img: images.kulenMekong.kayak,
    },
    {
      name: 'Sopheakmit Waterfall',
      days: 'Day 03',
      description: 'Mekong border falls',
      lon: 105.97,
      lat: 14.05,
      label: 'l',
      img: images.kulenMekong.river,
    },
    {
      name: 'Beng Mealea Lodge',
      days: 'Day 03',
      description: 'Jungle lodge stay',
      lon: 104.23,
      lat: 13.47,
      label: 'r',
      img: images.kulenMekong.floodedForest,
    },
  ],
  highlights: [
    {
      img: images.kulenMekong.waterfall,
      eyebrow: 'Trip highlight',
      alt: 'Kulen Waterfall cascading into its jungle pool',
      title: 'Phnom Kulen Waterfall',
      text: 'Explore hidden temples and the Sacred Reclining Buddha by easy-rider motorbike, then swim beneath Kulen Waterfall',
    },
    {
      img: images.kulenMekong.kayak,
      eyebrow: 'Trip highlight',
      alt: 'Kayaks lined up on the sandbar beside the tents at Koh Han',
      title: 'Koh Han kayaking',
      text: 'Paddle downstream to a community-run riverside camp, swim in the Mekong and fall asleep under the stars',
    },
    {
      img: images.kulenMekong.river,
      eyebrow: 'Trip highlight',
      alt: 'The Mekong River winding past sandy banks and forest',
      title: 'Mekong & Sopheakmit',
      text: 'Follow the Mekong downstream to the thundering Sopheakmit Waterfall, then overnight at Beng Mealea Lodge',
    },
  ],
  itineraryIntroImg: images.kulenMekong.waterfallAerial,
  itineraryDays: [
    {
      layout: 'v',
      img: images.kulenMekong.waterfall,
      img2: images.kulenMekong.waterfallClose,
      place: 'Phnom Kulen National Park',
      text: 'Rice-noodle breakfast at Preah Dak, hidden temples by easy-rider motorbike, Kulen Waterfall and a night camping.',
      details:
        'Travel to Phnom Kulen and stop for a local rice-noodle breakfast at Preah Dak Village. On Kulen Mountain, explore scenic viewpoints and countryside panoramas on the back of a motorbike with a local rider, visiting hidden temples and the Sacred Reclining Buddha area. Relax and swim at Kulen Waterfall (bring swimwear). Meals: breakfast, lunch & dinner · Transport: minivan · Accommodation: camping.',
    },
    {
      layout: 'w',
      img: images.kulenMekong.kayak,
      place: 'Phnom Kulen to Koh Han',
      text: 'Sunrise at camp, then a drive and an easy kayak downstream to a community riverside camp at Koh Han.',
      details:
        'Wake up for sunrise at the campsite, then after breakfast leave for Koh Han, about 4.5 hours away. Stop for lunch at a community boat boarding point before an easy two-hour kayak downstream to the campsite, with stops for swimming and refreshing. Your bags are transferred by boat, and Koh Han community members have everything set up for a night camping. Watch the sunset from a nearby spot, then enjoy dinner and camp overnight. Meals: breakfast, lunch & dinner · Transport: minivan · Accommodation: camping.',
    },
    {
      layout: 'v',
      img: images.kulenMekong.river,
      img2: images.kulenMekong.floodedForest,
      place: 'Sopheakmit Waterfall & Beng Mealea Lodge',
      text: 'Cruise to Sopheakmit Waterfall, then continue to a garden lodge near Beng Mealea.',
      details:
        'After breakfast, leave for Sopheakmit Waterfall, around an hour from the boat boarding point. Have a local-style lunch here before continuing for three hours to Beng Mealea Lodge for an overnight stay. Meals: breakfast, lunch & dinner · Transport: minivan · Accommodation: Beng Mealea Lodge.',
    },
    {
      layout: 'h',
      img: images.kulenMekong.campSunset,
      place: 'Siem Reap',
      text: 'A one-hour drive back to Siem Reap after breakfast.',
      details:
        'After breakfast, take a one-hour drive to Siem Reap. Meals: breakfast · Transport: minivan · Accommodation: not included.',
    },
  ],
  bookingDepartures: ['On request — price based on 3 adults', 'Other dates in 2026–27', 'A private trip on my own dates'],
  bookingRooms: ['Twin or double share', 'Single room (supplement applies)', 'Not sure yet'],
}

export const DEFAULT_ANGKOR_SUNRISE_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: 'Around 6 hours',
  groupSize: 'Up to 8 guests',
  activityLevel: 'Light · Beginner',
  bookingNote: 'Free cancellation up to 1 day before start time.',
  overview:
    "Angkor Wat's 12th-century silhouette rising against a pink-streaked sky is one of the world's great sights. We'll have you at the moat's edge to watch it happen. Please note that this is weather dependent but an early start is always a great way to avoid heat and crowds.\n\nOn this 6-hour tuk-tuk tour, you'll move from Angkor Wat to Ta Prohm's fig-strangled ruins before finishing at Bayon's stone-faced towers. Hotel pickup at 5:00 AM is included. Entrance tickets and food are not.",
  gallery: [
    { src: images.angkorSunriseTour.sunrise, alt: 'Sunrise behind Angkor Wat reflected in the lotus pond' },
    { src: images.angkorSunriseTour.monks, alt: 'Bayon temple towers in misty morning light' },
    { src: images.angkorSunriseTour.explore, alt: 'Exploring the galleries of Angkor Wat' },
    { src: images.angkorSunriseTour.aerial, alt: 'Aerial view of Angkor Archaeological Park at dawn' },
    { src: images.angkorSunriseTour.forestTemple, alt: 'Temple in the forest near Angkor Thom' },
  ],
  included: [
    'Hotel pick-up & drop-off in Siem Reap',
    'Public transit fares & tuk-tuk transport',
    'Hosted in English by a local guide',
  ],
  notIncluded: ['Angkor Archaeological Park entrance tickets', 'Food & drinks', 'Tips & personal expenses', 'Travel insurance'],
  stays: [],
  goodToKnow: [
    { title: 'Group size', text: 'Ages 18+, up to 8 guests. 30–50% off for 3+.', iconKey: 'group' },
    { title: 'Activity level', text: 'Light · beginner. 5:00 AM start, uneven temple steps.', iconKey: 'activity' },
    { title: 'Where we’ll meet', text: 'Hotel pick-up & drop-off in Siem Reap.', iconKey: 'location' },
    { title: 'What to bring', text: 'Sunscreen, hat, bug spray, raincoat & packed breakfast.', iconKey: 'packing' },
    { title: 'Weather & cancellation', text: 'Weather dependent. Free cancel 1+ day before.', iconKey: 'weather' },
    { title: 'Accessibility', text: 'Step-free bathroom available.', iconKey: 'accessibility' },
  ],
  leaders: TOUR_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'One morning,\nAngkor’s icons',
  routeMap: 'angkor',
  routeStops: [
    {
      name: 'Siem Reap',
      days: '5:00 AM pick-up',
      description: 'Hotel pick-up',
      lon: 103.86,
      lat: 13.362,
      label: 'r',
      img: images.angkorSunriseTour.cover,
    },
    {
      name: 'Angkor Wat',
      days: 'Sunrise',
      description: 'Sunrise reflection',
      lon: 103.867,
      lat: 13.412,
      label: 'l',
      img: images.angkorSunriseTour.sunrise,
    },
    {
      name: 'Ta Prohm',
      days: 'Morning',
      description: 'Tree-root ruins',
      lon: 103.879,
      lat: 13.435,
      label: 'r',
      img: images.angkorSunriseTour.explore,
    },
    {
      name: 'Angkor Thom & Bayon',
      days: 'Morning',
      description: 'Stone faces',
      lon: 103.859,
      lat: 13.443,
      label: 'l',
      img: images.angkorSunriseTour.forestTemple,
    },
  ],
  highlights: [
    {
      img: images.angkorSunriseTour.sunrise,
      eyebrow: 'Trip highlight',
      alt: 'Sunrise behind Angkor Wat reflected in the lotus pond',
      title: 'Angkor Wat sunrise',
      text: 'Hotel pick-up at 5:00 AM, then watch the first light over the towers of Angkor Wat from the moat’s edge',
    },
    {
      img: images.angkorSunriseTour.explore,
      eyebrow: 'Trip highlight',
      alt: 'Exploring the galleries of Angkor Wat',
      title: 'Angkor Wat & Ta Prohm',
      text: 'Walk through the highlights of Angkor Wat, pause for coffee at a local cafe and explore Ta Prohm’s tree-root ruins',
    },
    {
      img: images.angkorSunriseTour.forestTemple,
      eyebrow: 'Trip highlight',
      alt: 'Temple in the forest near Angkor Thom',
      title: 'Angkor Thom & Bayon',
      text: 'Enter Angkor Thom by the Victory Gate, seek out quiet Preah Palilay and finish among the stone faces of Bayon',
    },
  ],
  itineraryIntroImg: images.angkorSunriseTour.monks,
  itineraryDays: [
    {
      layout: 'h',
      img: images.angkorSunriseTour.cover,
      place: 'Begin with a pick up',
      text: 'We’ll pick you up from your hotel at 5:00 AM.',
      details: 'We’ll pick you up from your hotel at 5:00 AM.',
    },
    {
      layout: 'w',
      img: images.angkorSunriseTour.sunrise,
      place: 'Witness sunrise',
      text: 'Relax by the moat of Angkor Wat as we wait for the sunrise.',
      details: 'Relax by the moat of Angkor Wat as we wait for the sunrise. Please note that the sunrise is weather dependent.',
    },
    {
      layout: 'v',
      img: images.angkorSunriseTour.explore,
      img2: images.blogGuide.angkorWat,
      place: 'Explore Angkor Wat',
      text: 'Explore the highlights of this stunning 12th-century temple.',
      details: 'Explore the highlights of this stunning 12th-century temple.',
    },
    {
      layout: 'h',
      img: images.angkorSunriseTour.monks,
      place: 'Coffee break',
      text: 'Take a quick stop at a local cafe run by a woman from this area.',
      details: 'Take a quick stop at a local cafe run by a woman from this area.',
    },
    {
      layout: 'w',
      img: images.blogGuide.taProhm,
      place: 'Discover Ta Prohm temple',
      text: 'Visit Ta Prohm, renowned for its entwined tree roots and Tomb Raider film scenes.',
      details: 'Visit Ta Prohm, renowned for its entwined tree roots and Tomb Raider film scenes.',
    },
    {
      layout: 'h',
      img: images.angkorSunriseTour.forestTemple,
      place: 'Explore Angkor Thom',
      text: 'Enter Angkor Thom via the Victory Gate toward Preah Palilay and Bayon Temple.',
      details:
        'We’ll then continue to the Angkor Thom Complex, starting at the Victory Gate, possibly exploring Preah Palilay if time and energy allow, and concluding our tour at the impressive Bayon Temple.',
    },
    {
      layout: 'h',
      img: images.angkorSunriseTour.aerial,
      place: 'Discover Preah Palilay',
      text: 'Preah Palilay is a charming, less-visited temple within the Angkor Archaeological Park.',
      details: 'Preah Palilay is a charming, less-visited temple within the Angkor Archaeological Park.',
    },
    {
      layout: 'w',
      img: images.blogGuide.bayon,
      place: 'Walk through Bayon temple',
      text: 'Bayon Temple stands out for its serene stone faces gazing over Angkor Thom.',
      details:
        'Bayon Temple stands out for its serene stone faces, each gazing over Angkor Thom. Known for its detailed bas-reliefs, this iconic temple merges art with mysticism in the heart of ancient Cambodia.',
    },
    {
      layout: 'h',
      img: images.angkorSunriseTour.cover,
      place: 'End of the ride',
      text: 'Enjoy a cool breeze ride back to the hotel from Angkor Archaeological Park.',
      details: 'Enjoy a cool breeze ride back to the hotel from Angkor Archaeological Park.',
    },
  ],
  bookingDepartures: ['Daily — 5:00 – 11:00 AM', 'Other dates in 2026–27', 'A private group booking'],
  bookingRooms: ['No room needed (day tour)', 'Not sure yet'],
}

export const DEFAULT_KULEN_JEEP_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '2 days, 1 night',
  groupSize: 'Private group',
  activityLevel: 'Moderate',
  bookingNote: 'No payment now. We confirm availability first.',
  overview:
    'Climb into a vintage Jeep for two days exploring the jungle temple of Beng Mealea and the sacred plateau of Phnom Kulen. If you land in Siem Reap in the morning, we can pick you up straight from the airport; if you are already in town, we collect you from your hotel. Explore Beng Mealea’s courtyards, swim at Kulen Waterfall in the early evening after the tour buses leave, camp on the cliffside with dinner overlooking the forest, then wake for sunrise and ride a local motorbike taxi along forest trails to ancient shrines before heading back to Siem Reap through the countryside.',
  gallery: [
    { src: images.kulenJeep.waterfall, alt: 'Kulen Waterfall cascading through the jungle' },
    { src: images.kulenJeep.cover, alt: 'Sunrise over the forested hills from the Phnom Kulen campsite' },
    { src: images.kulenJeep.bengMealea, alt: 'Temple in the forest near Beng Mealea' },
    { src: images.kulenJeep.campsite, alt: 'Cliffside campsite hut in the forest' },
    { src: images.kulenJeep.countryside, alt: 'Cambodian countryside on the drive back to Siem Reap' },
  ],
  included: [
    'Vintage Jeep pick-up from Siem Reap airport or hotel',
    'Local guide throughout the two days',
    'Tent, mattress, pillows and blankets at the cliffside campsite',
    'Lunch at a local restaurant, cliffside dinner and breakfast',
    'Local motorbike taxi along forest trails',
    'Return vintage Jeep transfer to Siem Reap',
  ],
  notIncluded: ['Beng Mealea & Phnom Kulen entrance tickets', 'Drinks & personal expenses', 'Travel insurance', 'Tips for guides & drivers'],
  stays: [
    {
      img: images.kulenJeep.campsite,
      name: 'Cliffside campsite',
      place: 'Phnom Kulen National Park',
      nights: 'Night 1',
      note: 'Tent ready with mattress, pillows and blankets above the forest.',
      details:
        'Your tent is set up on the cliffside overlooking the forest, with a mattress, pillows and blankets ready for you. Dinner is served at camp with views over the canopy. The campsite has toilets and cold showers; bring swimwear for Kulen Waterfall, a torch and a warm layer for the evening.',
    },
  ],
  goodToKnow: [
    { title: 'Group size', text: 'Private tour by vintage Jeep & motorbike taxi.', iconKey: 'group' },
    { title: 'Activity level', text: 'Moderate — forest trails, short walks & 1 camp night.', iconKey: 'activity' },
    { title: 'What to bring', text: 'Swimwear, torch, warm layer, bug spray & sturdy shoes.', iconKey: 'packing' },
    { title: 'Camping & facilities', text: 'Tents with bedding; toilets & cold showers.', iconKey: 'accessibility' },
    { title: 'Pick-up & weather', text: 'Siem Reap airport or hotel pick-up.', iconKey: 'weather' },
  ],
  leaders: TOUR_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Three stops,\ntwo days off-grid',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Day 01 & 02',
      description: 'Vintage Jeep transfer',
      lon: 103.86,
      lat: 13.362,
      label: 'r',
      img: images.kulenJeep.countryside,
    },
    {
      name: 'Beng Mealea',
      days: 'Day 01',
      description: 'Jungle temple',
      lon: 104.23,
      lat: 13.47,
      label: 'r',
      img: images.kulenJeep.bengMealea,
    },
    {
      name: 'Phnom Kulen',
      days: 'Day 01–02',
      description: 'Waterfall & camp',
      lon: 104.11,
      lat: 13.58,
      label: 'l',
      img: images.kulenJeep.waterfall,
    },
  ],
  highlights: [
    {
      img: images.kulenJeep.bengMealea,
      eyebrow: 'Trip highlight',
      alt: 'Temple in the forest near Beng Mealea',
      title: 'Beng Mealea by vintage Jeep',
      text: 'Explore the courtyards of Beng Mealea, where trees grow among the fallen temple stones',
    },
    {
      img: images.kulenJeep.waterfall,
      eyebrow: 'Trip highlight',
      alt: 'Kulen Waterfall cascading through the jungle',
      title: 'Kulen Waterfall at dusk',
      text: 'Swim at Kulen Waterfall in the early evening, after the tour buses have left and the pools are quiet',
    },
    {
      img: images.kulenJeep.cover,
      eyebrow: 'Trip highlight',
      alt: 'Sunrise over forested hills at Phnom Kulen',
      title: 'Cliffside camp & sunrise',
      text: 'Sleep in a ready-pitched tent above the forest, then wake for sunrise and ride a motorbike taxi to ancient shrines',
    },
  ],
  itineraryIntroImg: images.kulenJeep.cover,
  itineraryDays: [
    {
      layout: 'v',
      img: images.kulenJeep.bengMealea,
      img2: images.kulenJeep.waterfall,
      place: 'Beng Mealea & camping on Phnom Kulen',
      text: 'Vintage Jeep pick-up, Beng Mealea courtyards, lunch, an evening swim at Kulen Waterfall and a cliffside camp night.',
      details:
        'If you land in Siem Reap in the morning, we can start straight from the airport; if you are already in Siem Reap, we pick you up from your hotel that morning in the vintage Jeep. Drive to Beng Mealea and explore the courtyards, where trees grow among the fallen temple stones. After lunch at a local restaurant, drive up to Phnom Kulen National Park and visit Kulen Waterfall in the early evening, after the tour buses have left, with time for a swim. Then head back to the cliffside campsite for dinner overlooking the forest. Your tent will be ready with a mattress, pillows and blankets; the campsite has toilets and cold showers. Meals: lunch & dinner · Transport: vintage Jeep · Accommodation: camping.',
    },
    {
      layout: 'h',
      img: images.kulenJeep.cover,
      place: 'Sunrise & ancient shrines by motorbike',
      text: 'Watch sunrise from camp, then ride a local motorbike taxi along forest trails to ancient shrines before returning to Siem Reap.',
      details:
        'If the sky is clear, watch the sun rise over the forest right from camp, then go back to your tent for a nap before breakfast. After breakfast, ride on the back of a local motorbike taxi along forest trails to explore ancient shrines, with your guide sharing why Phnom Kulen is sacred to Cambodian people. After lunch, take the vintage Jeep back to Siem Reap through the countryside. Meals: breakfast & lunch · Transport: motorbike taxi & vintage Jeep · Accommodation: not included.',
    },
  ],
  bookingDepartures: ['Any date on request', 'Other dates in 2026–27', 'A private group booking'],
  bookingRooms: ['Twin tent share', 'Private tent (supplement applies)', 'Not sure yet'],
}

const DIRT_BIKE_LEADERS: PackageLeader[] = [
  {
    name: 'Seyha',
    role: 'Group leader & dirt bike operations specialist',
    bio: 'Leads our dirt bike adventures and keeps our fleet and routes running smoothly — from Honda XR250, KTM and Husqvarna bike prep to trailside mechanics and route planning across Cambodia.',
    img: images.about.team[0],
  },
  {
    name: 'Lao',
    role: 'Founder & lead guide',
    bio: 'Founder of Cambodia Overland Travel and former Siem Reap guide. Lao shapes our overland routes, community partnerships and local storytelling so every ride connects meaningfully with the places you pass through.',
    img: images.leaders.lao,
  },
]

export const DEFAULT_KULEN_DIRT_BIKE_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '2 days, 1 night',
  groupSize: 'Small group · Every weekend',
  activityLevel: 'Active · Off-road',
  bookingNote: 'No payment now. We confirm availability & bike choice first.',
  overview:
    'Ride out of Siem Reap on a two-day small-group dirt bike adventure up to the sacred plateau of Phnom Kulen, running every weekend. Starting at $245 per person on a reliable Honda XR250 — with KTM and Husqvarna 250 upgrades available for $60 per day — you ride alongside an experienced bike leader and a mechanic-trained local guide with gas for both days included.\n\nTackle red-dirt countryside tracks, shallow stream crossings and shaded forest singletrack, explore ancient Phnom Kulen stone carvings and hidden jungle ruins, cool off at Kulen Waterfall with your national park ticket included, and camp overnight with tent, mattress, blanket, pillow, toilet and cold shower facilities ready at camp.',
  highlightVideo: {
    src: images.dirtBikeVideos.filmKulen.src,
    poster: images.dirtBikeVideos.filmKulen.poster,
    title: 'Phnom Kulen trail highlight',
    caption: 'Jungle trails, temples and waterfalls around Phnom Kulen.',
  },
  gallery: [
    { src: images.kulenDirtBike.waterfallLedge, alt: 'Honda XR250 dirt bike parked on the rock ledge above a jungle waterfall' },
    { src: images.kulenDirtBike.sunset, alt: 'Two dirt bike riders silhouetted against a golden sunset on the trail' },
    { src: images.kulenDirtBike.waterCrossing, alt: 'Dirt bike splashing through a shallow jungle stream at golden hour' },
    { src: images.kulenDirtBike.singletrack, alt: 'Rider weaving down shaded forest singletrack beneath towering trees' },
    { src: images.kulenDirtBike.carvings, alt: 'Honda XR250 dirt bikes parked below ancient carved stone reliefs on Phnom Kulen' },
    { src: images.kulenDirtBike.waterfallRiders, alt: 'Two riders pausing below the cascades of Phnom Kulen Waterfall' },
    { src: images.kulenDirtBike.spray, alt: 'KTM dirt bike throwing up a wall of water spray at dusk' },
    { src: images.kulenDirtBike.xrMeadow, alt: 'Two riders relaxing on muddy Honda XR250 bikes in a green valley meadow' },
    { src: images.kulenDirtBike.waterfallSit, alt: 'Two riders resting on rocks beneath the roaring Kulen Waterfall' },
  ],
  included: [
    'Honda XR250 dirt bike rental ($245 per person; KTM & Husqvarna 250 upgrade +$60/day)',
    'Gas for the full two-day ride',
    'Experienced bike leader',
    'Local guide who can mechanic the bikes',
    'Phnom Kulen National Park entrance ticket',
    'Overnight campsite with tent, mattress, blanket & pillow provided',
    'Campsite toilet and cold shower facilities',
  ],
  notIncluded: [
    'KTM or Husqvarna 250 upgrade (+$60 per day)',
    'Food & drinks',
    'Travel insurance',
    'Tips & personal expenses',
  ],
  stays: [
    {
      img: images.kulenDirtBike.sunset,
      name: 'Phnom Kulen campsite',
      place: 'Phnom Kulen National Park',
      nights: 'Night 1',
      note: 'Tent, mattress, blanket & pillow provided, with toilet and cold showers.',
      details:
        'Roll into camp after a full day on the trails with your tent already set up and outfitted with a mattress, blanket and pillow. The campsite has toilet and cold shower facilities so you can rinse off the red dust and unwind under the forest canopy.',
    },
  ],
  goodToKnow: [
    { title: 'Group size', text: 'Small group ride running every weekend.', iconKey: 'group' },
    { title: 'Bikes & upgrades', text: '$245 on Honda XR250; KTM / Husqvarna 250 +$60/day.', iconKey: 'activity' },
    { title: 'Camping & facilities', text: 'Tent, mattress, blanket & pillow; toilet & cold showers.', iconKey: 'accessibility' },
    { title: 'Trail support', text: 'Bike leader, mechanic-trained guide & 2-day gas included.', iconKey: 'location' },
    { title: 'What to bring', text: 'Riding boots, gloves, swimwear, torch & light layer.', iconKey: 'packing' },
  ],
  leaders: DIRT_BIKE_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Three stops,\ntwo days on dirt',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Day 01 & 02',
      description: 'Bike briefing & trails',
      lon: 103.86,
      lat: 13.362,
      label: 'l',
      img: images.kulenDirtBike.xrMeadow,
    },
    {
      name: 'Kulen Trails',
      days: 'Day 01',
      description: 'Jungle singletrack & ruins',
      lon: 104.20,
      lat: 13.48,
      label: 'r',
      img: images.kulenDirtBike.singletrack,
    },
    {
      name: 'Phnom Kulen',
      days: 'Day 01–02',
      description: 'Waterfall & camp night',
      lon: 104.11,
      lat: 13.58,
      label: 'r',
      img: images.kulenDirtBike.waterfallLedge,
    },
  ],
  highlights: [
    {
      img: images.kulenDirtBike.waterfallLedge,
      eyebrow: 'Trip highlight',
      alt: 'Honda XR250 parked on the rock ledge above a jungle waterfall',
      title: 'Honda XR250, KTM & Husqvarna',
      text: 'Ride a trail-ready Honda XR250 included in the $245 price, or upgrade to a KTM or Husqvarna 250 for $60 per day — with gas for both days covered',
    },
    {
      img: images.kulenDirtBike.waterCrossing,
      eyebrow: 'Trip highlight',
      alt: 'Dirt biker splashing through a jungle river crossing at dusk',
      title: 'Jungle trails & water crossings',
      text: 'Follow our bike leader and mechanic guide across red-dirt tracks, forest singletrack, stream splashes and hidden Phnom Kulen carvings',
    },
    {
      img: images.kulenDirtBike.waterfallSit,
      eyebrow: 'Trip highlight',
      alt: 'Two dirt bikers resting on rocks in front of Kulen Waterfall',
      title: 'Kulen Waterfall & forest camp',
      text: 'Swim at Phnom Kulen Waterfall with national park entry included, then camp overnight with tent, mattress, blanket, pillow, toilet and cold showers',
    },
  ],
  itineraryIntroImg: images.kulenDirtBike.spray,
  itineraryDays: [
    {
      layout: 'v',
      img: images.kulenDirtBike.singletrack,
      img2: images.kulenDirtBike.carvings,
      place: 'Siem Reap to Phnom Kulen trails & camp',
      text: 'Gear up on your Honda XR250 (or KTM/Husqvarna 250 upgrade), ride red-dirt trails and river crossings up to Phnom Kulen, visit Kulen Waterfall and camp overnight.',
      details:
        'Meet your bike leader and mechanic-trained guide in Siem Reap for bike setup and a short trail briefing — riding a Honda XR250 included in the $245 tour price, or an upgraded KTM / Husqvarna 250 for +$60 per day, with gas for both days provided. Leave the tarmac behind for red-dirt village tracks, water crossings and climbing forest trails into Phnom Kulen National Park (entry ticket included). Stop at ancient carved rock reliefs and cool off at Kulen Waterfall before rolling into camp before dark. Your tent, mattress, blanket and pillow are ready for you, and the campsite has toilet and cold shower facilities.',
    },
    {
      layout: 'v',
      img: images.kulenDirtBike.waterfallRiders,
      img2: images.kulenDirtBike.xrMeadow,
      place: 'Forest singletrack, hidden ruins & return ride',
      text: 'Tackle shaded jungle singletrack past moss-covered temples, ride open meadow tracks and loop back to Siem Reap through the countryside.',
      details:
        'Start fresh on Phnom Kulen and ride shaded jungle singletrack past overgrown sandstone ruins and remote forest shrines while the trails are cool, with your bike leader and mechanic guide riding alongside the group. Pause by the falls and open up along sandy red-dirt tracks and green valley meadows on the loop back to Siem Reap in the afternoon.',
    },
  ],
  bookingDepartures: ['This coming weekend (small group)', 'Another weekend in 2026–27', 'A private dirt bike group'],
  bookingRooms: [
    'Honda XR250 (included — $245/person)',
    'KTM 250 upgrade (+$60/day)',
    'Husqvarna 250 upgrade (+$60/day)',
  ],
}

export const DEFAULT_SIEM_REAP_CLOSE_UP_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '1 day · Siem Reap loop',
  groupSize: 'Private journey · On request',
  activityLevel: 'Confident licensed riders · Road-led',
  bookingNote: 'Private journey on request. Route, bike fit & quote confirmed first.',
  overview:
    'Follow country roads, give a temple the attention it deserves, and sit down to a Cambodian meal. Siem Reap, Close Up is a compact countryside motorcycle day shaped around local places and perspectives, with space for conversation and the quiet views between landmarks.\n\nDesigned for confident licensed riders on a road-led Siem Reap loop. Motorcycle model, seat height, surface mix and rider fit are confirmed before booking.',
  highlightVideo: {
    src: images.dirtBikeVideos.filmSiemReap.src,
    poster: images.dirtBikeVideos.filmSiemReap.poster,
    title: 'Siem Reap countryside highlight',
    caption: 'Riding through red dust, shallow water crossings and sunset outside Siem Reap.',
  },
  gallery: [
    { src: images.kulenDirtBike.trail, alt: 'Motorcycle riding along red-dirt countryside tracks past green rice fields' },
    { src: images.dirtBikePhotos.srSupportTrack, alt: 'Motorcycle and support vehicle cruising a palm-lined Cambodian country road' },
    { src: images.kulenDirtBike.cafe, alt: 'Mid-ride pause beside a thatched Cambodian roadside coffee stall' },
    { src: images.dirtBikePhotos.srWaterSplash, alt: 'Rider splashing through a shallow rice-country water crossing' },
    { src: images.dirtBikePhotos.srGroupBreak, alt: 'Small group of riders gathering around their bikes on a countryside break' },
  ],
  included: [
    'Motorcycle selected for rider experience, with fitting & briefing',
    'Cambodian riding guide & heritage guide at Bakong',
    'Fuel & drinking water',
    'Arranged breakfast tasting & Khmer lunch',
    'Bakong temple entry ticket',
    'Pre-arranged village or craft host experience',
  ],
  notIncluded: [
    'Personal riding gear & helmet (confirmed before booking)',
    'Travel & riding insurance',
    'Additional drinks & personal expenses',
    'Tips for guides & hosts',
  ],
  stays: [],
  goodToKnow: [
    { title: 'Private journey', text: 'Private departures on request after route & supplier confirmation.', iconKey: 'group' },
    { title: 'Rider requirements', text: 'For confident licensed riders on a road-led route.', iconKey: 'activity' },
    { title: 'Bike & surface fit', text: 'Bike model, seat height & surface mix confirmed before booking.', iconKey: 'location' },
    { title: 'What’s on the table', text: 'Arranged breakfast tasting, village/craft visit & Khmer lunch.', iconKey: 'weather' },
    { title: 'What to bring', text: 'Valid licence, riding gear, sun protection & closed shoes.', iconKey: 'packing' },
  ],
  leaders: DIRT_BIKE_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Siem Reap loop,\none countryside day',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Morning',
      description: 'Fitting & country roads',
      lon: 103.86,
      lat: 13.362,
      label: 'l',
      img: images.dirtBikePhotos.srSupportTrack,
    },
    {
      name: 'Countryside Village',
      days: 'Midday',
      description: 'Craft visit & Khmer lunch',
      lon: 103.94,
      lat: 13.35,
      label: 'r',
      img: images.kulenDirtBike.cafe,
    },
    {
      name: 'Bakong Temple',
      days: 'Afternoon',
      description: 'Early Angkorian story',
      lon: 103.974,
      lat: 13.336,
      label: 'r',
      img: images.dirtBikePhotos.srGroupBreak,
    },
  ],
  highlights: [
    {
      img: images.dirtBikePhotos.srSupportTrack,
      eyebrow: 'Morning',
      alt: 'Countryside motorcycle ride past Siem Reap palm trees and rice fields',
      title: 'Find the rhythm',
      text: 'Start with motorcycle fitting, a route briefing and a short familiarisation ride before heading onto country roads for an arranged breakfast tasting',
    },
    {
      img: images.kulenDirtBike.cafe,
      eyebrow: 'Midday',
      alt: 'Roadside rest at a thatched Cambodian coffee stall',
      title: 'A living landscape',
      text: 'Spend unhurried time at a pre-arranged village or craft encounter, followed by a shared Khmer lunch with room for conversation',
    },
    {
      img: images.dirtBikePhotos.srWaterSplash,
      eyebrow: 'Afternoon',
      alt: 'Motorcycle splashing across shallow water in the Siem Reap countryside',
      title: 'Read the stone at Bakong',
      text: 'Explore the early Angkorian temple of Bakong with a heritage guide before riding the back roads into Siem Reap',
    },
  ],
  itineraryIntroImg: images.dirtBikePhotos.srSupportTrack,
  itineraryDays: [
    {
      layout: 'h',
      img: images.dirtBikePhotos.srSupportTrack,
      place: 'Morning — Find the rhythm',
      text: 'Fitting, briefing and a short familiarisation ride, then countryside roads and an arranged breakfast tasting.',
      details:
        'Meet your guide in Siem Reap for motorcycle fitting, a clear safety and route briefing, and a short familiarisation ride. Once settled into the bike, follow quiet country roads out of town for an arranged Cambodian breakfast tasting.',
    },
    {
      layout: 'w',
      img: images.kulenDirtBike.cafe,
      place: 'Midday — A living landscape',
      text: 'A pre-arranged village or craft encounter, followed by a Khmer lunch with time for conversation.',
      details:
        'Pause in the countryside for a pre-arranged village or craft host encounter — meeting local makers at an unhurried pace — followed by a freshly prepared Khmer lunch with time to talk and rest out of the midday sun.',
    },
    {
      layout: 'h',
      img: images.dirtBikePhotos.srGroupBreak,
      place: 'Afternoon — Read the stone',
      text: 'Explore Bakong with a heritage guide, then ride back to Siem Reap.',
      details:
        'Ride on to Bakong, one of the defining early Angkorian temples, and walk the grounds with a heritage guide who unpacks its story and carvings before taking a relaxed loop back to Siem Reap.',
    },
  ],
  bookingDepartures: ['Private date on request', 'Other dates in 2026–27'],
  bookingRooms: ['No room needed (day tour)'],
}

export const DEFAULT_NIGHT_ON_KULEN_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '2 days, 1 night · Siem Reap loop',
  groupSize: 'Private journey · On request',
  activityLevel: 'Moderate · Simple camping',
  bookingNote: 'Private journey on request. Campsite & route confirmed first.',
  overview:
    'Let the mountain set the pace. Ride from Siem Reap to the sacred plateau of Phnom Kulen on the approved access route, explore a selected sacred site and the forest landscape with a local guide, then settle into a community-arranged campsite for a quiet evening and a slower mountain morning.\n\nSimple outdoor camping with uneven walking surfaces. The actual campsite, sleeping setup, toilets and washing arrangements are confirmed in writing before booking.',
  highlightVideo: {
    src: images.dirtBikeVideos.falls.src,
    poster: images.dirtBikeVideos.falls.poster,
    title: 'Phnom Kulen waterfall & plateau highlight',
    caption: 'Riding up to Phnom Kulen’s forest trails and cascading waterfalls.',
  },
  gallery: [
    { src: images.dirtBikePhotos.kulenNightLookout, alt: 'Three riders beside their motorcycles overlooking mountain ridges at golden sunset' },
    { src: images.dirtBikePhotos.kulenSunsetDusk, alt: 'Fiery orange and pink dusk silhouettes of two motorcycles on the plateau' },
    { src: images.dirtBikePhotos.kulenStream, alt: 'Two dirt bikes crossing a clear rocky forest stream beneath jungle canopy' },
    { src: images.dirtBikePhotos.kulenCarvingRider, alt: 'Rider pausing beside his bike below ancient Phnom Kulen rock carvings' },
    { src: images.dirtBikePhotos.kulenHuskyForest, alt: 'Husqvarna riding through lush green Phnom Kulen forest trails' },
    { src: images.dirtBikePhotos.kulenFallsSwim, alt: 'Cooling off beneath the waterfalls of Phnom Kulen' },
  ],
  included: [
    'Motorcycle selected for rider experience, with fitting & briefing',
    'Cambodian riding guide & local host/guide fees',
    'Fuel & drinking water',
    'Camp and sleeping equipment (1 night)',
    'Meals: 1 breakfast, 2 lunches & 1 Khmer dinner',
    'Specified Phnom Kulen National Park admission',
  ],
  notIncluded: [
    'Personal riding gear & travel/riding insurance',
    'Extra drinks & personal expenses',
    'Tips for guides & community hosts',
  ],
  stays: [
    {
      img: images.dirtBikePhotos.kulenNightLookout,
      name: 'Community-arranged campsite',
      place: 'Phnom Kulen',
      nights: 'Night 1',
      note: 'Simple forest camping with camp & sleeping equipment provided.',
      details:
        'A quiet community-arranged campsite on the Phnom Kulen plateau, with camp and sleeping equipment supplied and a freshly cooked Khmer dinner. Simple outdoor comfort — the exact site, sleeping setup, toilets and washing arrangements are confirmed before booking.',
    },
  ],
  goodToKnow: [
    { title: 'Private journey', text: 'Private departures on request after route & host confirmation.', iconKey: 'group' },
    { title: 'Simple camping', text: 'Basic outdoor comfort & uneven walks; camp setup confirmed first.', iconKey: 'accessibility' },
    { title: 'Meals included', text: '1 breakfast, 2 lunches, 1 Khmer dinner & drinking water.', iconKey: 'location' },
    { title: 'Rider & bike fit', text: 'Licensed riders; bike model, seat height & route agreed first.', iconKey: 'activity' },
    { title: 'What to bring', text: 'Riding gear, torch, light evening layer, swimwear & sturdy shoes.', iconKey: 'packing' },
  ],
  leaders: DIRT_BIKE_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Siem Reap to Kulen,\ntwo unhurried days',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Day 01 & 02',
      description: 'Start & inspected return',
      lon: 103.86,
      lat: 13.362,
      label: 'l',
      img: images.dirtBikePhotos.kulenHuskyForest,
    },
    {
      name: 'Phnom Kulen',
      days: 'Day 01–02',
      description: 'Sacred sites & camp',
      lon: 104.11,
      lat: 13.58,
      label: 'r',
      img: images.dirtBikePhotos.kulenNightLookout,
    },
  ],
  highlights: [
    {
      img: images.dirtBikePhotos.kulenStream,
      eyebrow: 'Camping escape',
      alt: 'Two motorcycles crossing a rocky forest stream on Phnom Kulen',
      title: 'Ride to the sacred plateau',
      text: 'Follow the approved access route up onto Phnom Kulen, visiting a selected sacred site and a waterfall viewpoint when conditions allow',
    },
    {
      img: images.dirtBikePhotos.kulenSunsetDusk,
      eyebrow: 'Camping escape',
      alt: 'Two motorcycles silhouetted against a dramatic sunset sky',
      title: 'A quiet camp evening',
      text: 'Take a short guided walk in the late afternoon, share a Khmer dinner and settle into a community-arranged forest campsite',
    },
    {
      img: images.dirtBikePhotos.kulenCarvingRider,
      eyebrow: 'Camping escape',
      alt: 'Rider beneath ancient carved stone reliefs in the Phnom Kulen forest',
      title: 'Stay for the mountain morning',
      text: 'Wake slowly for breakfast at camp, join a guided forest and heritage walk to hear the mountain story, and ride back after a hosted lunch',
    },
  ],
  itineraryIntroImg: images.dirtBikePhotos.kulenSunsetDusk,
  itineraryDays: [
    {
      layout: 'v',
      img: images.dirtBikePhotos.kulenStream,
      img2: images.dirtBikePhotos.kulenCarvingRider,
      place: 'Arrive with time to stay',
      text: 'Ride to the plateau on the approved access route, share lunch, visit a sacred site and waterfall viewpoint, then enjoy a guided walk, Khmer dinner and quiet camp night.',
      details:
        'Ride out of Siem Reap up to the Phnom Kulen plateau on the approved access route. Share lunch on the mountain, then visit a selected sacred site and a waterfall viewpoint if conditions allow. A short guided walk in the late afternoon leads into a Khmer dinner and a quiet evening at a community-arranged campsite. Meals: lunch & dinner · Accommodation: community-arranged campsite.',
    },
    {
      layout: 'v',
      img: images.dirtBikePhotos.kulenHuskyForest,
      img2: images.dirtBikePhotos.kulenFallsSwim,
      place: 'A slower morning',
      text: 'Breakfast at camp, a guided forest and heritage walk to hear the mountain story, an agreed hosted lunch and an inspected return ride to Siem Reap.',
      details:
        'Take an unhurried morning with breakfast at camp, followed by a guided forest and heritage walk exploring why Phnom Kulen holds deep meaning in Cambodian history. Share an agreed hosted lunch on the mountain before returning to Siem Reap along an inspected route. Meals: breakfast & lunch.',
    },
  ],
  bookingDepartures: ['Private date on request', 'Other dates in 2026–27', 'A private small group'],
  bookingRooms: ['Twin tent share', 'Private tent', 'Not sure yet — advise me'],
}

export const DEFAULT_STONE_AND_STORY_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '6 days, 5 nights · Siem Reap loop',
  groupSize: 'Private journey · On request',
  activityLevel: 'Experienced licensed riders',
  bookingNote: 'Private expedition on request. Route recce & quote confirmed first.',
  overview:
    'Follow early brick sanctuaries, the scale of later Khmer capitals and the mountain landscapes that remain meaningful today. Across six days looping from Siem Reap through Sambor Prei Kuk (brick), Bakan / Preah Khan of Kampong Svay (royal road), Koh Ker (stone), Beng Mealea (forest) and Phnom Kulen (water), the motorcycle connects the chapters while a Cambodian guide brings them into focus.\n\nA dedicated transfer day protects the visits and avoids relying on unverified cross-country shortcuts. Bakan is Preah Khan of Kampong Svay (distinct from Preah Khan at Angkor), and the route is designed as an interpretive journey rather than a chronological sequence.',
  highlightVideo: {
    src: images.dirtBikeVideos.temple.src,
    poster: images.dirtBikeVideos.temple.poster,
    title: 'Heritage trails & ancient temples',
    caption: 'Connecting remote Khmer sanctuaries and forest temples on two wheels.',
  },
  gallery: [
    { src: images.kulenDirtBike.temple, alt: 'Motorcycle rider walking beside an ancient forest-wrapped Khmer temple' },
    { src: images.dirtBikePhotos.stoneRidersSanctuary, alt: 'Two riders standing before an ancient dark-stone Khmer temple sanctuary' },
    { src: images.dirtBikePhotos.stoneRedPov, alt: 'Handlebar view down a sweeping red-earth heritage road' },
    { src: images.dirtBikePhotos.stoneTrailPack, alt: 'Small pack of dirt bikes riding a narrow forest approach trail' },
    { src: images.dirtBikePhotos.stoneRavine, alt: 'Rider tackling a rugged forest track between remote ruins' },
    { src: images.dirtBikePhotos.stoneBoatLake, alt: 'Rider crossing flooded forest waterways with a Cambodian flag at the bow' },
  ],
  included: [
    'Motorcycle selected for rider experience, with fitting & briefing',
    'Expedition guide & local heritage guides',
    'Fuel, drinking water & specified route support',
    '4 hotel/guesthouse nights & 1 approved community camp night',
    'Meals: 5 breakfasts, 6 lunches & 5 dinners',
    'Named heritage site & guide fees',
  ],
  notIncluded: [
    'International flights & visa fees',
    'Personal riding gear & travel/riding insurance',
    'Extra drinks & personal expenses',
    'Tips for guides & support team',
  ],
  stays: [
    {
      img: images.tripStays.battambang,
      name: 'Kampong Thom hotel or guesthouse',
      place: 'Kampong Thom',
      nights: 'Nights 1–2',
      note: 'Established two-night base for Sambor Prei Kuk and Bakan.',
      details:
        'Two nights at an established hotel or guesthouse in Kampong Thom province, keeping luggage unpacked while dedicating a full day to Sambor Prei Kuk and a full day to Preah Khan of Kampong Svay (Bakan).',
    },
    {
      img: images.dirtBikePhotos.stoneRedPov,
      name: 'Local guesthouse',
      place: 'Srayong / Koh Ker area',
      nights: 'Night 3',
      note: 'Quiet overnight base near Koh Ker (property confirmed on booking).',
      details:
        'A simple, comfortable local stay in the Srayong / Koh Ker area after the dedicated transfer day on inspected public roads, putting you right beside the Koh Ker monument group the next morning.',
    },
    {
      img: images.tripStays.siemReap,
      name: 'Boutique hotel',
      place: 'Siem Reap',
      nights: 'Night 4',
      note: 'Restful town base between Koh Ker / Beng Mealea and Phnom Kulen.',
      details:
        'Return to a comfortable Siem Reap hotel after exploring Koh Ker and Beng Mealea, with time to refresh and pack light for the final overnight on Phnom Kulen.',
    },
    {
      img: images.kulenJeep.campsite,
      name: 'Approved community campsite',
      place: 'Phnom Kulen',
      nights: 'Night 5',
      note: 'Final camp night beneath the forest canopy on Phnom Kulen.',
      details:
        'Settle into an approved community campsite on the Phnom Kulen plateau after a guided sacred-site visit and landscape walk, waking to a calm mountain morning before closing the loop in Siem Reap.',
    },
  ],
  goodToKnow: [
    { title: 'Rider experience', text: 'For experienced licensed riders; roads & hours verified by recce.', iconKey: 'activity' },
    { title: 'Five landscapes', text: 'Sambor Prei Kuk, Bakan, Koh Ker, Beng Mealea & Phnom Kulen.', iconKey: 'location' },
    { title: 'Stays & camping', text: '4 hotel/guesthouse nights plus 1 approved community camp night.', iconKey: 'accessibility' },
    { title: 'Meals & support', text: '5 breakfasts, 6 lunches, 5 dinners, fuel, water & specified support.', iconKey: 'group' },
    { title: 'Tailored booking', text: 'Bike model, support staffing, spares & quote confirmed in writing.', iconKey: 'packing' },
  ],
  leaders: DIRT_BIKE_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Five heritage landscapes,\nsix unhurried days',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Siem Reap',
      days: 'Day 01, 04 & 06',
      description: 'Start, pause & finish',
      lon: 103.86,
      lat: 13.362,
      label: 'l',
      img: images.tripStays.siemReap,
    },
    {
      name: 'Sambor Prei Kuk',
      days: 'Day 01',
      description: 'Early brick sanctuaries',
      lon: 105.04,
      lat: 12.87,
      label: 'r',
      img: images.dirtBikePhotos.stoneRidersSanctuary,
    },
    {
      name: 'Bakan (Kampong Svay)',
      days: 'Day 02',
      description: 'Royal Road complex',
      lon: 104.75,
      lat: 13.40,
      label: 'r',
      img: images.dirtBikePhotos.stoneRedPov,
    },
    {
      name: 'Koh Ker',
      days: 'Day 03–04',
      description: 'Ancient stone capital',
      lon: 104.54,
      lat: 13.78,
      label: 'r',
      img: images.dirtBikePhotos.stoneTrailPack,
    },
    {
      name: 'Beng Mealea',
      days: 'Day 04',
      description: 'Forest temple ruins',
      lon: 104.23,
      lat: 13.47,
      label: 'l',
      img: images.kulenDirtBike.temple,
    },
    {
      name: 'Phnom Kulen',
      days: 'Day 05–06',
      description: 'Sacred water & camp',
      lon: 104.11,
      lat: 13.58,
      label: 'l',
      img: images.dirtBikePhotos.stoneBoatLake,
    },
  ],
  highlights: [
    {
      img: images.dirtBikePhotos.stoneRidersSanctuary,
      eyebrow: 'Brick & Royal Road',
      alt: 'Two dirt bike riders in front of an ancient stone Khmer sanctuary',
      title: 'Sambor Prei Kuk & Bakan',
      text: 'Walk early pre-Angkorian brick sanctuaries with a heritage guide, then give a full day to the vast Royal Road complex of Preah Khan of Kampong Svay',
    },
    {
      img: images.kulenDirtBike.temple,
      eyebrow: 'Stone & Forest',
      alt: 'Rider walking beside an overgrown ancient stone temple tower',
      title: 'Koh Ker & Beng Mealea',
      text: 'Stand beneath Koh Ker’s monumental stone pyramid and satellite temples before riding into the forest-wrapped courtyards of Beng Mealea',
    },
    {
      img: images.dirtBikePhotos.stoneRedPov,
      eyebrow: 'Water & Plateau',
      alt: 'Red-dirt road leading toward Phnom Kulen',
      title: 'Phnom Kulen mountain camp',
      text: 'Close the story on the sacred plateau of Phnom Kulen with a guided landscape walk, an approved community camp night and a quiet mountain morning',
    },
  ],
  itineraryIntroImg: images.dirtBikePhotos.stoneRidersSanctuary,
  itineraryDays: [
    {
      layout: 'v',
      img: images.dirtBikePhotos.stoneRidersSanctuary,
      img2: images.dirtBikePhotos.stoneRedPov,
      place: 'Sambor Prei Kuk',
      text: 'Ride from Siem Reap to Kampong Thom province and explore selected brick sanctuary groups with a heritage guide.',
      details:
        'Ride east from Siem Reap into Kampong Thom province. Explore selected UNESCO-listed brick sanctuary groups at Sambor Prei Kuk with a local heritage guide before settling in for the night. Stay: Kampong Thom.',
    },
    {
      layout: 'v',
      img: images.dirtBikePhotos.stoneTrailPack,
      img2: images.dirtBikePhotos.stoneRavine,
      place: 'Preah Khan of Kampong Svay / Bakan',
      text: 'Make the vast Royal Road complex the focus of the day using a checked approach, returning to your Kampong Thom base.',
      details:
        'Dedicate the full day to Bakan (Preah Khan of Kampong Svay, distinct from Preah Khan at Angkor), riding in via a checked approach to explore its remote enclosures and causeways before returning to your established base. Stay: Kampong Thom.',
    },
    {
      layout: 'w',
      img: images.dirtBikePhotos.stoneRedPov,
      place: 'Across the landscape',
      text: 'A dedicated travel day toward Koh Ker on inspected public roads, with an optional arranged host visit if progress allows.',
      details:
        'A purposeful transfer day north toward Koh Ker along inspected public roads — protecting site time and avoiding unverified cross-country shortcuts. An arranged local host visit can be included if progress allows. Stay: Srayong / Koh Ker area (to confirm).',
    },
    {
      layout: 'v',
      img: images.kulenDirtBike.temple,
      img2: images.tripStays.siemReap,
      place: 'Koh Ker and Beng Mealea',
      text: 'Explore the principal monument and selected satellite temples of Koh Ker, then Beng Mealea, continuing to Siem Reap.',
      details:
        'Spend the morning exploring Koh Ker’s monumental stepped pyramid and quieter satellite temples, then ride south to walk the forest-covered ruins of Beng Mealea before continuing into Siem Reap for the evening. Stay: Siem Reap.',
    },
    {
      layout: 'h',
      img: images.dirtBikePhotos.stoneBoatLake,
      place: 'Up to Phnom Kulen',
      text: 'Ride to the sacred plateau for a selected sacred site and a guided landscape walk, then settle into camp.',
      details:
        'Ride up onto the Phnom Kulen plateau to visit a selected sacred site and join a guided walk across the mountain landscape before settling into an approved community campsite for the evening. Stay: approved community campsite.',
    },
    {
      layout: 'h',
      img: images.dirtBikePhotos.stoneRavine,
      place: 'The mountain morning',
      text: 'Breakfast at camp, one further approved landscape or heritage visit, then return to Siem Reap to close the journey.',
      details:
        'Share breakfast in the cool mountain air and take in one final approved landscape or heritage visit on Phnom Kulen before riding back into Siem Reap to conclude the expedition. Finish: Siem Reap.',
    },
  ],
  bookingDepartures: ['Private expedition on request', 'Other dates in 2026–27', 'A private riding group'],
  bookingRooms: ['Twin or double share', 'Single room (supplement applies)', 'Not sure yet'],
}

export const DEFAULT_CARDAMOM_PASSAGE_DETAILS: Omit<PackageDetailsData, 'slug' | 'title' | 'price' | 'priceNumber' | 'dates' | 'days' | 'image'> = {
  durationLabel: '13 days, 12 nights · Phnom Penh to Siem Reap',
  groupSize: 'Private expedition · On request',
  activityLevel: 'Experienced licensed riders · Expedition',
  bookingNote: 'Route development proposal. Tailored route & quote confirmed first.',
  overview:
    'Ride south from Phnom Penh to Kampot, spend meaningful time in Chi Phat and Osoam deep in the Cardamom Mountains, then continue north through Battambang to Siem Reap. Two-night stays in Kampot, Chi Phat, Osoam and Battambang create genuine room to experience the communities, rivers and forests between riding days.\n\nOffered as a fully supported private dual-sport expedition including briefing and non-riding departure days. Before departure, the Chi Phat–Osoam–Battambang corridor, Osoam hosts and both inland transit bases undergo a full route check against current access and local advice.',
  highlightVideo: {
    src: images.dirtBikeVideos.filmJungle.src,
    poster: images.dirtBikeVideos.filmJungle.poster,
    title: 'Cardamom jungle singletrack highlight',
    caption: 'Tight canopy trails, mountain climbs and river crossings deep inside the Cardamoms.',
  },
  gallery: [
    { src: images.dirtBikePhotos.cardamomRidgeRoad, alt: 'Dual-sport rider carving a dramatic dirt road beneath towering Cardamom rainforest trees' },
    { src: images.dirtBikePhotos.cardamomFerryAerial, alt: 'Overhead view of dirt bikes loaded onto a wooden Cambodian river ferry' },
    { src: images.dirtBikePhotos.cardamomBlueRange, alt: 'Rider pausing beneath the vast blue-haze ridges of the Cardamom Mountains' },
    { src: images.dirtBikePhotos.cardamomEmeraldHills, alt: 'Riders crossing emerald highland ridges in the Cambodian mountains' },
    { src: images.dirtBikePhotos.cardamomFerryShore, alt: 'Motorcycles waiting beside a Cambodian flag river crossing' },
    { src: images.dirtBikePhotos.cardamomMistyLedge, alt: 'Dual-sport motorcycle parked on a misty rainforest mountain ledge' },
    { src: images.dirtBikePhotos.cardamomCrest, alt: 'Rider cresting a dramatic mountain ridge overlooking endless valleys' },
    { src: images.dirtBikePhotos.cardamomPeaks, alt: 'Rider resting on a red-earth lookout facing distant mountain peaks' },
    { src: images.dirtBikePhotos.cardamomSprayAction, alt: 'Backlit action shot of a dirt bike blasting through a jungle water crossing' },
  ],
  included: [
    'Dual-sport motorcycle (with fitting, rider assessment & briefing)',
    'Lead and sweep riders',
    'Support vehicle & mechanic support',
    'Fuel & drinking water throughout',
    '12 nights’ accommodation (hotels, guesthouses & community stays)',
    'Meals: 12 breakfasts, 11 lunches & 12 dinners',
    'Agreed community, forest, river & cultural activities',
  ],
  notIncluded: [
    'International flights & visa fees',
    'Personal riding gear & riding/travel insurance',
    'Extra drinks & personal expenses',
    'Tips for guides, support crew & community hosts',
  ],
  stays: [
    {
      img: images.tours.phnomPenh,
      name: 'Phnom Penh hotel',
      place: 'Phnom Penh',
      nights: 'Night 1',
      note: 'Arrival base for bike fitting, briefing and welcome dinner.',
      details:
        'Meet the expedition team in Phnom Penh for motorcycle fitting, rider assessment, route briefing and a short orientation ride where suitable, followed by a welcome dinner.',
    },
    {
      img: images.tripStays.kampot,
      name: 'Riverside hotel',
      place: 'Kampot',
      nights: 'Nights 2–3',
      note: 'Two nights beside the river for pepper farms and slower pace.',
      details:
        'Settle beside the Kampot River for two nights, allowing a shorter countryside day with an arranged pepper-growing visit, local lunch and unhurried time off the motorcycle.',
    },
    {
      img: images.dirtBikePhotos.cardamomFerryAerial,
      name: 'Community stay',
      place: 'Chi Phat',
      nights: 'Nights 4–5',
      note: 'Two nights with the Cardamoms’ renowned ecotourism community.',
      details:
        'Enter via the established community gateway and confirmed river crossing to spend two nights in Chi Phat, choosing a community-arranged guided forest or river activity with unhurried downtime.',
    },
    {
      img: images.dirtBikePhotos.cardamomMistyLedge,
      name: 'Inland transit bases & Osoam host',
      place: 'Cardamom interior & Osoam',
      nights: 'Nights 6–9',
      note: 'Two transit nights plus two nights in Osoam (confirmed via route recce).',
      details:
        'Inspected inland overnight gateways on Days 6 and 9 frame a two-night stay in simple local accommodation in Osoam (Days 7–8), with an agreed local walk, Khmer meals, rest and motorcycle checks. Exact hosts and transit gateways are confirmed during route verification.',
    },
    {
      img: images.tripStays.battambang,
      name: 'Riverside guesthouse',
      place: 'Battambang',
      nights: 'Nights 10–11',
      note: 'Two nights for riverside walks, food makers and creative visits.',
      details:
        'Arrive with time to explore Battambang’s riverside on foot, followed by a shorter countryside day with pre-arranged food-maker or creative visits, maintenance and rest.',
    },
    {
      img: images.tripStays.siemReap,
      name: 'Boutique hotel',
      place: 'Siem Reap',
      nights: 'Night 12',
      note: 'Final hotel night and farewell Cambodian dinner.',
      details:
        'Return motorcycles in Siem Reap and celebrate the crossing with a farewell Cambodian dinner, followed by breakfast and onward travel (or a heritage extension) on Day 13.',
    },
  ],
  goodToKnow: [
    { title: 'Full crew support', text: 'Dual-sport bike, lead & sweep, support vehicle & mechanic included.', iconKey: 'group' },
    { title: 'Two-night rhythm', text: 'Two-night stays in Kampot, Chi Phat, Osoam & Battambang.', iconKey: 'activity' },
    { title: 'All-in meal plan', text: '12 nights, 12 breakfasts, 11 lunches & 12 dinners included.', iconKey: 'location' },
    { title: 'Pre-departure recce', text: 'Chi Phat–Osoam–Battambang route & hosts verified before departure.', iconKey: 'weather' },
    { title: 'Bespoke quote', text: 'Bike model, spares, recovery, insurance & terms agreed in writing.', iconKey: 'packing' },
  ],
  leaders: DIRT_BIKE_LEADERS,
  teamNote: TOUR_TEAM_NOTE,
  routeTitle: 'Six chapters,\nPhnom Penh to Siem Reap',
  routeMap: 'cambodia',
  routeStops: [
    {
      name: 'Phnom Penh',
      days: 'Day 01',
      description: 'Fitting & briefing',
      lon: 104.92,
      lat: 11.556,
      label: 'r',
      img: images.tours.phnomPenh,
    },
    {
      name: 'Kampot',
      days: 'Day 02–03',
      description: 'Riverside & pepper',
      lon: 104.18,
      lat: 10.61,
      label: 'r',
      img: images.itineraryDays[8].main,
    },
    {
      name: 'Chi Phat',
      days: 'Day 04–05',
      description: 'Community forest',
      lon: 103.46,
      lat: 11.30,
      label: 'l',
      img: images.dirtBikePhotos.cardamomFerryAerial,
    },
    {
      name: 'Osoam',
      days: 'Day 07–08',
      description: 'Cardamom interior',
      lon: 103.22,
      lat: 12.14,
      label: 'l',
      img: images.dirtBikePhotos.cardamomBlueRange,
    },
    {
      name: 'Battambang',
      days: 'Day 10–11',
      description: 'Living culture',
      lon: 103.198,
      lat: 13.095,
      label: 'l',
      img: images.itineraryDays[3].main,
    },
    {
      name: 'Siem Reap',
      days: 'Day 12–13',
      description: 'Farewell & finish',
      lon: 103.86,
      lat: 13.362,
      label: 'r',
      img: images.kulenDirtBike.ridge,
    },
  ],
  highlights: [
    {
      img: images.dirtBikePhotos.cardamomFerryAerial,
      eyebrow: 'City & River',
      alt: 'Dirt bikes crossing a turquoise river aboard a wooden Cambodian ferry',
      title: 'Phnom Penh to Kampot & Chi Phat',
      text: 'Start with a thorough bike fitting in the capital, ride south to the Kampot River and cross by wooden ferry into the Cardamom community of Chi Phat',
    },
    {
      img: images.dirtBikePhotos.cardamomBlueRange,
      eyebrow: 'Forest & Community',
      alt: 'Dual-sport rider overlooking the vast Cardamom Mountain rainforest',
      title: 'Deep Cardamoms & Osoam',
      text: 'Spend two unhurried nights each in Chi Phat and remote Osoam, pairing community-guided forest or river outings with mountain ridge trails and Khmer meals',
    },
    {
      img: images.dirtBikePhotos.cardamomCrest,
      eyebrow: 'Northwest & Heritage',
      alt: 'Rider cresting a mountain ridge above misty valleys',
      title: 'Battambang to Siem Reap',
      text: 'Emerge into the northwest for riverside walks, pre-arranged food-maker and creative visits in Battambang, and a celebratory final ride into Siem Reap',
    },
  ],
  itineraryIntroImg: images.dirtBikePhotos.cardamomRidgeRoad,
  itineraryDays: [
    {
      layout: 'h',
      img: images.tours.phnomPenh,
      place: 'Meet in Phnom Penh',
      text: 'Motorcycle fitting, rider assessment, route briefing and a short orientation ride where suitable, followed by a welcome dinner.',
      details:
        'Gather in Phnom Penh for motorcycle fitting, rider assessment, full route briefing and a short orientation ride where suitable, then sit down together for a welcome dinner. Stay: Phnom Penh.',
    },
    {
      layout: 'w',
      img: images.itineraryDays[8].main,
      place: 'Ride to Kampot',
      text: 'Take a checked public-road route south, with breaks along the way, and settle beside the river.',
      details:
        'Leave the capital along a checked public-road route heading south toward the coast, pausing for coffee and roadside breaks before settling beside the Kampot River. Stay: Kampot.',
    },
    {
      layout: 'h',
      img: images.itineraryGallery[8][1],
      place: 'Kampot, with time to stop',
      text: 'A shorter countryside day: an arranged pepper-growing visit, local lunch and time off the motorcycle.',
      details:
        'Enjoy a lighter countryside loop around Kampot with an arranged pepper-growing visit, a local lunch and plenty of afternoon time off the motorcycle by the river or in the old town. Stay: Kampot.',
    },
    {
      layout: 'v',
      img: images.dirtBikePhotos.cardamomFerryAerial,
      img2: images.dirtBikePhotos.cardamomFerryShore,
      place: 'Toward Chi Phat',
      text: 'Use the established community gateway and confirmed river-crossing arrangement, and meet the local team.',
      details:
        'Ride west toward the Cardamom foothills, entering Chi Phat via the established community gateway and confirmed river-crossing arrangement to meet the local community ecotourism team. Stay: Chi Phat.',
    },
    {
      layout: 'w',
      img: images.dirtBikePhotos.cardamomSprayAction,
      place: 'Stay for the community story',
      text: 'Choose one community-arranged guided forest or river activity and keep the rest of the day unhurried.',
      details:
        'Step off the bike for a full day in Chi Phat: choose one community-arranged guided forest or river activity and keep the rest of the day unhurried in the village. Stay: Chi Phat.',
    },
    {
      layout: 'h',
      img: images.dirtBikePhotos.cardamomRidgeRoad,
      place: 'An inland transit day',
      text: 'Travel to an inspected overnight gateway selected after route mapping and reconnaissance.',
      details:
        'A dedicated inland transit day positioning the expedition at an inspected overnight gateway selected after route mapping and local reconnaissance. Stay: transit base (to confirm).',
    },
    {
      layout: 'v',
      img: images.dirtBikePhotos.cardamomBlueRange,
      img2: images.dirtBikePhotos.cardamomMistyLedge,
      place: 'Continue to Osoam',
      text: 'Follow the approved access route into Osoam, keeping the arrival afternoon flexible to settle into simple accommodation.',
      details:
        'Ride deeper into the Cardamom highlands along the approved access route into Osoam, keeping the afternoon flexible to settle into simple local accommodation. Stay: Osoam (host to confirm).',
    },
    {
      layout: 'h',
      img: images.dirtBikePhotos.cardamomEmeraldHills,
      place: 'A day in Osoam',
      text: 'An agreed local walk, Khmer meals and time to rest, with space built in for motorcycle checks.',
      details:
        'Spend a full, unhurried day in Osoam with an agreed local walk, home-cooked Khmer meals, time to rest and scheduled mechanical checks on the motorcycles. Stay: Osoam (host to confirm).',
    },
    {
      layout: 'w',
      img: images.dirtBikePhotos.cardamomCrest,
      place: 'The inland exit',
      text: 'Follow the checked alignment north toward an intermediate overnight gateway.',
      details:
        'Leave the mountain interior along the checked alignment toward a second intermediate overnight gateway on the approach to northwest Cambodia. Stay: transit base (to confirm).',
    },
    {
      layout: 'h',
      img: images.dirtBikePhotos.cardamomPeaks,
      place: 'Continue to Battambang',
      text: 'Arrive with time to settle in, then explore Battambang’s riverside on foot.',
      details:
        'Ride out of the highlands into Battambang, arriving with time to check into your guesthouse and explore the colonial riverside streets on foot. Stay: Battambang.',
    },
    {
      layout: 'v',
      img: images.itineraryDays[3].second || images.tripStays.battambang,
      img2: images.about.values[0],
      place: 'Living culture, closer up',
      text: 'A shorter countryside day with pre-arranged food-maker or creative visits, plus time for maintenance and rest.',
      details:
        'Spend a relaxed second day around Battambang visiting pre-arranged local food makers or creative studios, with time built in for bike maintenance and an unhurried evening. Stay: Battambang.',
    },
    {
      layout: 'h',
      img: images.kulenDirtBike.ridge,
      place: 'Ride into Siem Reap',
      text: 'Follow the checked road route into Siem Reap, return motorcycles and share a farewell Cambodian dinner.',
      details:
        'Complete the final leg north along the checked road route into Siem Reap, hand back the motorcycles and gather for a farewell Cambodian dinner. Stay: Siem Reap.',
    },
    {
      layout: 'h',
      img: images.tripStays.siemReap,
      place: 'Breakfast and onward',
      text: 'Depart after breakfast or begin a separately booked heritage extension. No riding is scheduled.',
      details:
        'Enjoy a relaxed final breakfast before onward travel, or connect into a separately booked heritage extension around Angkor or northern Cambodia. No riding is scheduled today. Finish: Siem Reap.',
    },
  ],
  bookingDepartures: ['Private expedition on request', 'Other dates in 2026–27', 'A private riding group'],
  bookingRooms: ['Twin or double share', 'Single room (supplement applies)', 'Not sure yet'],
}

const PACKAGE_DEFAULTS: Record<string, typeof DEFAULT_DISCOVERY_DETAILS> = {
  discovery: DEFAULT_DISCOVERY_DETAILS,
  'kulen-mekong': DEFAULT_KULEN_MEKONG_DETAILS,
  'angkor-sunrise': DEFAULT_ANGKOR_SUNRISE_DETAILS,
  'phnom-kulen-jeep': DEFAULT_KULEN_JEEP_DETAILS,
  'phnom-kulen-dirt-bike': DEFAULT_KULEN_DIRT_BIKE_DETAILS,
  'siem-reap-close-up': DEFAULT_SIEM_REAP_CLOSE_UP_DETAILS,
  'a-night-on-kulen': DEFAULT_NIGHT_ON_KULEN_DETAILS,
  'stone-and-story': DEFAULT_STONE_AND_STORY_DETAILS,
  'the-cardamom-passage': DEFAULT_CARDAMOM_PASSAGE_DETAILS,
}

export function parsePriceNumber(price: string, fallback = 1350): number {
  const digits = String(price || '').replace(/[^0-9.]/g, '')
  const parsed = Number(digits)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

const normalizeLeader = (value: Record<string, unknown> | undefined, fallback?: PackageLeader): PackageLeader | null => {
  if (!value) return fallback ?? null
  const name = typeof value.name === 'string' && value.name.trim() ? value.name.trim() : fallback?.name ?? ''
  if (!name) return null
  return {
    name,
    role: typeof value.role === 'string' && value.role.trim() ? value.role.trim() : fallback?.role ?? '',
    bio: typeof value.bio === 'string' && value.bio.trim() ? value.bio.trim() : fallback?.bio ?? '',
    img: typeof value.img === 'string' && value.img.trim() ? value.img.trim() : fallback?.img ?? '',
  }
}

export function mergePackageDetails(
  raw: Record<string, unknown> | undefined,
  fallbackSlug = 'discovery',
): PackageDetailsData {
  const slug = typeof raw?.slug === 'string' && raw.slug ? raw.slug : fallbackSlug
  const packageDefaults = PACKAGE_DEFAULTS[slug]
  const defaults = packageDefaults ?? DEFAULT_DISCOVERY_DETAILS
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

  const rawLeaders = Array.isArray(raw?.leaders)
    ? (raw.leaders as Record<string, unknown>[])
        .map((leader, i) => normalizeLeader(leader, defaults.leaders[i]))
        .filter((leader): leader is PackageLeader => leader !== null)
    : []
  const rawGuide =
    raw?.guide && typeof raw.guide === 'object' && !Array.isArray(raw.guide)
      ? normalizeLeader(raw.guide as Record<string, unknown>, defaults.leaders[0])
      : null
  const leaders = rawLeaders.length ? rawLeaders : rawGuide ? [rawGuide] : defaults.leaders
  const teamNote = typeof raw?.teamNote === 'string' && raw.teamNote.trim() ? raw.teamNote.trim() : defaults.teamNote

  const routeMap: RouteMapKind =
    raw?.routeMap === 'angkor' ? 'angkor' : raw?.routeMap === 'cambodia' ? 'cambodia' : defaults.routeMap

  const defaultStopDesc = new Map(
    defaults.routeStops.map((st) => [st.name.trim().toLowerCase(), st.description]),
  )
  const rawStops = Array.isArray(raw?.routeStops)
    ? (raw.routeStops as Record<string, unknown>[])
        .filter((s) => s && typeof s.name === 'string' && s.name.trim() && Number.isFinite(Number(s.lon)) && Number.isFinite(Number(s.lat)))
        .map((s) => {
          const name = String(s.name)
          const savedDesc = typeof s.description === 'string' && s.description.trim() ? s.description.trim() : ''
          return {
            name,
            days: String(s.days ?? ''),
            description: savedDesc || defaultStopDesc.get(name.trim().toLowerCase()),
            lon: Number(s.lon),
            lat: Number(s.lat),
            label: (s.label === 'l' ? 'l' : 'r') as 'l' | 'r',
            img: typeof s.img === 'string' && s.img ? s.img : image,
          }
        })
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

  const rawGroupDepartures: GroupDeparture[] = Array.isArray(raw?.groupDepartures)
    ? (raw.groupDepartures as Record<string, unknown>[])
        .filter((d) => d && typeof d === 'object' && typeof d.label === 'string' && Boolean(String(d.label).trim()))
        .map((d) => ({
          label: String(d.label).trim(),
          status:
            d.status === 'sold_out' || d.status === 'limited' || d.status === 'available'
              ? d.status
              : ('available' as DepartureStatus),
          wetravelUrl: typeof d.wetravelUrl === 'string' && d.wetravelUrl.trim() ? d.wetravelUrl.trim() : undefined,
        }))
    : []

  const rawReviews: Review[] = Array.isArray(raw?.reviews)
    ? (raw.reviews as Record<string, unknown>[])
        .filter((r) => r && typeof r.name === 'string' && r.name.trim() && typeof r.text === 'string' && r.text.trim())
        .map((r) => ({
          name: String(r.name).trim(),
          from: String(r.from ?? '').trim(),
          text: String(r.text).trim(),
          avatar: typeof r.avatar === 'string' && r.avatar.trim() ? r.avatar.trim() : undefined,
          tourSlug: slug,
        }))
    : []

  return {
    slug,
    title,
    price,
    priceNumber: /\d/.test(price) ? parsePriceNumber(price, 1350) : 0,
    dates,
    days,
    image,
    durationLabel:
      typeof raw?.durationLabel === 'string' && raw.durationLabel.trim()
        ? raw.durationLabel.trim()
        : packageDefaults?.durationLabel ?? `${days} ${days === 1 ? 'day' : 'days'}${days > 1 ? `, ${days - 1} nights` : ''}`,
    groupSize:
      typeof raw?.groupSize === 'string' && raw.groupSize.trim() ? raw.groupSize.trim() : defaults.groupSize,
    activityLevel:
      typeof raw?.activityLevel === 'string' && raw.activityLevel.trim() ? raw.activityLevel.trim() : defaults.activityLevel,
    bookingNote:
      typeof raw?.bookingNote === 'string' && raw.bookingNote.trim() ? raw.bookingNote.trim() : defaults.bookingNote,
    overview:
      typeof raw?.overview === 'string' && raw.overview.trim() ? raw.overview.trim() : defaults.overview,
    highlightVideo:
      raw?.highlightVideo && typeof raw.highlightVideo === 'object' && typeof (raw.highlightVideo as { src?: unknown }).src === 'string'
        ? (raw.highlightVideo as PackageHighlightVideo)
        : defaults.highlightVideo,
    gallery: rawGallery.length ? rawGallery : defaults.gallery,
    included: rawIncluded.length ? rawIncluded : defaults.included,
    notIncluded: rawNotIncluded.length ? rawNotIncluded : defaults.notIncluded,
    stays: rawStays.length ? rawStays : defaults.stays,
    goodToKnow: rawGoodToKnow.length ? rawGoodToKnow : defaults.goodToKnow,
    leaders,
    teamNote,
    routeTitle:
      typeof raw?.routeTitle === 'string' && raw.routeTitle.trim() ? raw.routeTitle.trim() : defaults.routeTitle,
    routeMap,
    routeStops: rawStops.length >= 2 ? rawStops : defaults.routeStops,
    highlights: rawHighlights.length ? rawHighlights : defaults.highlights,
    itineraryIntroImg:
      typeof raw?.itineraryIntroImg === 'string' && raw.itineraryIntroImg.trim()
        ? raw.itineraryIntroImg.trim()
        : defaults.itineraryIntroImg,
    itineraryDays: rawDays.length ? rawDays : defaults.itineraryDays,
    bookingDepartures: rawDepartures.length
      ? rawDepartures
      : packageDefaults?.bookingDepartures ?? [`${dates} (group departure)`, 'Other dates in 2026–27', 'A private trip on my own dates'],
    bookingRooms: rawRooms.length ? rawRooms : defaults.bookingRooms,
    groupDepartures: rawGroupDepartures.length ? rawGroupDepartures : defaults.groupDepartures,
    reviews: rawReviews.length ? rawReviews : defaults.reviews,
  }
}
