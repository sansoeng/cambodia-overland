import { images } from './siteImages'

/**
 * Month-based sample journeys for the customiser, based on:
 *  - Travel Itinerary.pdf (Siem Reap & Mekong River Adventure, 8 days / 7 nights, USD 743 pp)
 *  - Cambodia_Discovery_13_Day_Final.pdf (Cambodia Discovery, 13 days / 12 nights, USD 2,480 pp)
 * plus a green-season sample so every month returns a suggestion. Everything is a starting
 * point only: visitors can change stops, nights and length freely (1 to 30+ days).
 */

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export const SAMPLE_PRICE_PER_PERSON = 2480
export const SAMPLE_NIGHTS = 12
export const SAMPLE_DAYS = SAMPLE_NIGHTS + 1

export const TRIP_STYLES = [
  {
    id: 'comfort',
    label: 'Adventure & comfort',
    text: 'Boutique stays, private minivan and a few remote nights.',
  },
  {
    id: 'refined',
    label: 'Refined & boutique',
    text: 'Polished hotels and slower mornings.',
  },
  {
    id: 'local',
    label: 'Slow & local',
    text: 'More village stays, homestays and time with hosts.',
  },
] as const

export type TripStyleId = (typeof TRIP_STYLES)[number]['id']

export const TRIP_INTERESTS = [
  { id: 'temples', label: 'Temples & Angkor' },
  { id: 'rainforest', label: 'Rainforest & rivers' },
  { id: 'pepper', label: 'Pepper country & coast' },
  { id: 'villages', label: 'Villages & homestays' },
  { id: 'food', label: 'Food & markets' },
  { id: 'photo', label: 'Photography' },
] as const

export type TripInterestId = (typeof TRIP_INTERESTS)[number]['id']

/** Pre-selected themes that match the sample journey. */
export const DEFAULT_INTERESTS: TripInterestId[] = ['temples', 'rainforest', 'villages']

export type CustomTripStop = {
  id: string
  name: string
  /** Nights in the sample itinerary. */
  nights: number
  maxNights: number
  img: string
  alt: string
  /** One short line describing the stop. */
  summary: string
}

/** Every destination that appears in a sample journey. */
export const STOP_LIBRARY: Record<string, CustomTripStop> = {
  'phnom-penh': {
    id: 'phnom-penh',
    name: 'Phnom Penh',
    nights: 2,
    maxNights: 14,
    img: images.tours.phnomPenh,
    alt: 'Riverside buildings and boats in Phnom Penh',
    summary: 'Royal Palace, riverside cafés and Cambodia’s history.',
  },
  kampot: {
    id: 'kampot',
    name: 'Kampot',
    nights: 2,
    maxNights: 14,
    img: images.tripStays.kampot,
    alt: 'Riverside hotel in Kampot with Bokor Mountain in the distance',
    summary: 'Colonial riverfront and pepper-farm countryside.',
  },
  'phum-teuk-sre': {
    id: 'phum-teuk-sre',
    name: 'Phum Teuk Sre',
    nights: 1,
    maxNights: 14,
    img: images.tripStays.phumTeukSre,
    alt: 'Wooden riverfront bungalow at Phum Teuk Sre in the Sre Ambel countryside',
    summary: 'Riverfront bungalow in the Cardamom foothills.',
  },
  'tatai-river': {
    id: 'tatai-river',
    name: 'Tatai River',
    nights: 2,
    maxNights: 14,
    img: images.tripStays.tatai,
    alt: 'Floating safari tents at Canvas & Orchids Retreat on the Tatai River',
    summary: 'Rainforest, waterfalls and floating tents.',
  },
  battambang: {
    id: 'battambang',
    name: 'Battambang',
    nights: 1,
    maxNights: 14,
    img: images.tripStays.battambang,
    alt: 'Colonial-era shophouses on a quiet street in Battambang',
    summary: 'Countryside villages and the Phnom Sampov bats.',
  },
  'siem-reap': {
    id: 'siem-reap',
    name: 'Siem Reap & Angkor',
    nights: 4,
    maxNights: 14,
    img: images.homePanels[0],
    alt: 'Ancient temple ruins at Angkor',
    summary: 'Angkor Wat sunrise, Ta Prohm and Bayon.',
  },
  'phnom-kulen': {
    id: 'phnom-kulen',
    name: 'Phnom Kulen & Beng Mealea',
    nights: 1,
    maxNights: 14,
    img: images.tripHighlights[1],
    alt: 'Waterfall in a Cambodian forest',
    summary: 'Waterfall, River of a Thousand Lingas and Beng Mealea.',
  },
  mekong: {
    id: 'mekong',
    name: 'Mekong River & Koh Han',
    nights: 1,
    maxNights: 14,
    img: images.sampleTrips.mekong,
    alt: 'The Mekong River near Kratie in Cambodia',
    summary: 'Mekong kayaking, Sopheakmit falls and Koh Han camping.',
  },
  kratie: {
    id: 'kratie',
    name: 'Kratie & Koh Trong',
    nights: 1,
    maxNights: 14,
    img: images.community[1],
    alt: 'River homes and boats along a quiet Cambodian waterway',
    summary: 'Dolphin kayaking at Kampi and peaceful Koh Trong.',
  },
  'tonle-sap': {
    id: 'tonle-sap',
    name: 'Kampong Phluk & Tonlé Sap',
    nights: 1,
    maxNights: 14,
    img: images.community[3],
    alt: 'Brightly painted stilt houses in a Cambodian fishing village',
    summary: 'Stilted village, flooded forest and lake sunsets.',
  },
}

/** Stops of the Cambodia Discovery sample (used by the homepage highlights card). */
export const CUSTOM_TRIP_STOPS: CustomTripStop[] = [
  STOP_LIBRARY['phnom-penh'],
  STOP_LIBRARY.kampot,
  STOP_LIBRARY['phum-teuk-sre'],
  STOP_LIBRARY['tatai-river'],
  STOP_LIBRARY.battambang,
  STOP_LIBRARY['siem-reap'],
]

/** Standout moments of the sample journey shown on the homepage highlights card. */
export const SAMPLE_HIGHLIGHTS = [
  'Angkor Wat sunrise',
  'Cloud River Mountain sunrise',
  'Tatai River & rainforest',
  'Kampot pepper country',
  'Phnom Penh riverside',
  'Battambang bat caves',
]

export type TripSuggestionDay = {
  day: number
  label: string
  title: string
  text: string
  meta?: string
  /** Optional photo override so consecutive days at the same stop show varied imagery. */
  img?: string
}

export type TripSuggestion = {
  id: string
  title: string
  summary: string
  /** Short note framing this as a proven itinerary from a past guest trip. */
  pastTripNote?: string
  /** Clarification of city hotels / meals so guests understand the guide price. */
  stayNote?: string
  days: number
  nights: number
  price: number
  styleLabel: string
  styleId: TripStyleId
  interests: TripInterestId[]
  /** Months (1–12) when this journey is recommended. */
  months: number[]
  bestMonths: string
  stops: { id: string; nights: number }[]
  route: string[]
  highlights: string[]
  /** Curated light-customisation options shown inside the request modal. */
  customTweaks?: string[]
  img: string
  alt: string
  itinerary: TripSuggestionDay[]
  included: string[]
  notIncluded?: string[]
}

export const TRIP_SUGGESTIONS: TripSuggestion[] = [
  {
    id: 'siem-reap-mekong',
    title: 'Siem Reap & Mekong River Adventure',
    summary: 'Temples, village cycling, the Mekong and Phnom Penh — an easy-paced journey through Cambodia’s dry-season highlights.',
    pastTripNote: 'Based on a private trip we ran for past guests. Keep it as is, or make light adjustments to dates, pace, and stays.',
    stayNote: 'Guide price covers Akasa Phnom Tbeng Resort, Koh Han camp, and Soriyabori Resort on Days 4–6. City hotels in Siem Reap and Phnom Penh (Days 1–3 & 7) can be booked by you or added to your quote on request.',
    days: 8,
    nights: 7,
    price: 743,
    styleLabel: 'Culture & nature',
    styleId: 'comfort',
    interests: ['temples', 'rainforest', 'villages'],
    months: [11, 12, 1, 2, 3, 4],
    bestMonths: 'Nov – Apr',
    stops: [
      { id: 'siem-reap', nights: 3 },
      { id: 'phnom-kulen', nights: 1 },
      { id: 'mekong', nights: 1 },
      { id: 'kratie', nights: 1 },
      { id: 'phnom-penh', nights: 1 },
    ],
    route: ['Siem Reap', 'Phnom Kulen', 'Mekong River', 'Kratie', 'Phnom Penh'],
    highlights: ['Angkor Wat sunrise', 'Kampong Phluk by boat', 'Mekong kayaking & camping', 'Dolphin kayaking', 'Phnom Penh sunset cruise'],
    customTweaks: [
      'Include Siem Reap & Phnom Penh hotels',
      'Skip camping (use a riverside lodge instead)',
      'Add a rest day at Angkor / Siem Reap',
      'Swap Phnom Penh history for extra Mekong time',
      'Private return transfer to Siem Reap',
      'Celebrating a special occasion',
    ],
    img: images.sampleTrips.mekong,
    alt: 'The Mekong River near Kratie in Cambodia',
    itinerary: [
      {
        day: 1,
        label: 'Siem Reap',
        title: 'Arrival in Siem Reap',
        text: 'Arrive at Siem Reap International Airport and meet your private driver for a smooth transfer to your hotel. A relaxed evening in town, with a briefing from your guide for the days ahead.',
        meta: 'No meals · Private transfer · Your hotel',
        img: images.tripStays.siemReap,
      },
      {
        day: 2,
        label: 'Siem Reap & Kampong Phluk',
        title: 'Countryside Cycling & Kampong Phluk',
        text: 'Easy cycling through villages and markets, a Buddhist monastery visit, then Kampong Phluk’s stilted houses and flooded forest by boat, with a home-hosted lunch and countryside sunset.',
        meta: 'Lunch · Guide · Bike, tuk-tuk & boat · Your hotel',
        img: images.community[0],
      },
      {
        day: 3,
        label: 'Angkor Temples',
        title: 'Angkor Wat Sunrise & Iconic Temples',
        text: 'Sunrise at Angkor Wat, then Ta Prohm and Bayon in Angkor Thom by tuk-tuk. Return to town in the early afternoon.',
        meta: 'No meals · Guide · Tuk-tuk · Your hotel',
        img: images.tripGallery[1],
      },
      {
        day: 4,
        label: 'Phnom Kulen & Beng Mealea',
        title: 'Phnom Kulen, Beng Mealea & Phnom Tbeng',
        text: 'Visit Phnom Kulen — the River of a Thousand Lingas, the reclining Buddha and waterfall — and Beng Mealea temple, then continue to Akasa Phnom Tbeng Resort.',
        meta: 'Lunch & dinner · Guide · Minivan · Akasa Phnom Tbeng Resort',
        img: images.kulenMekong.waterfallAerial,
      },
      {
        day: 5,
        label: 'Mekong River & Koh Han',
        title: 'Mekong Kayaking & Koh Han Camping',
        text: 'Leave for Sopheakmit Waterfall, continue to Koh Han for Mekong kayaking, sunset, dinner and a campfire under the stars.',
        meta: 'Breakfast, lunch & dinner · Guide · Minivan & kayak · Camping at Koh Han',
        img: images.kulenMekong.kayak,
      },
      {
        day: 6,
        label: 'Kratie & Koh Trong',
        title: 'Dolphin Kayaking & Koh Trong',
        text: 'Morning river time before transferring to Kratie, then dolphin kayaking at Kampi and a night on peaceful Koh Trong island.',
        meta: 'Breakfast, lunch & dinner · Guide · Minivan, boat & kayak · Soriyabori Resort',
        img: images.kulenMekong.river,
      },
      {
        day: 7,
        label: 'Kratie → Phnom Penh',
        title: 'Kratie to Phnom Penh',
        text: 'Overland transfer to Phnom Penh with stops along the way. A relaxed evening in the capital.',
        meta: 'Breakfast & lunch · Guide · Minivan · Your hotel',
        img: images.tours.phnomPenh,
      },
      {
        day: 8,
        label: 'Phnom Penh',
        title: 'Phnom Penh History & Sunset Cruise',
        text: 'Visit S-21 and the Killing Fields, then finish with a sunset Mekong boat cruise. End of services.',
        meta: 'No meals · Guide · Minivan',
        img: images.itineraryGallery[9][2],
      },
    ],
    included: [
      'Meals as listed in the itinerary',
      'All temple passes, entrance fees & tickets',
      'Kayaking, camping and resort stays as mentioned (Days 4–6)',
      'Private car/minivan, tuk-tuk, bikes and kayaks',
      'One-way Siem Reap airport transfer',
    ],
    notIncluded: [
      'International flights & Cambodia visa fees',
      'City hotels in Siem Reap & Phnom Penh (Days 1–3 & 7), unless requested',
      'Meals & drinks not listed in the itinerary',
      'Travel insurance & personal expenses',
      'Tips for guides and drivers',
    ],
  },
  {
    id: 'cambodia-discovery',
    title: 'Cambodia Discovery',
    summary: 'Rivers, rainforests, rural life and Angkor — our signature private journey from Phnom Penh to Siem Reap.',
    pastTripNote: 'Based on our signature private itinerary run for past guests. Keep it as planned, or tweak nights, stays, and pace.',
    stayNote: 'All 12 nights at selected boutique hotels and retreats are included in the guide price.',
    days: 13,
    nights: 12,
    price: 2480,
    styleLabel: 'Adventure & comfort',
    styleId: 'comfort',
    interests: ['temples', 'rainforest', 'villages'],
    months: [10, 11, 12, 1, 2, 3, 4],
    bestMonths: 'Oct – Apr',
    stops: [
      { id: 'phnom-penh', nights: 2 },
      { id: 'kampot', nights: 2 },
      { id: 'phum-teuk-sre', nights: 1 },
      { id: 'tatai-river', nights: 2 },
      { id: 'battambang', nights: 1 },
      { id: 'siem-reap', nights: 4 },
    ],
    route: ['Phnom Penh', 'Kampot', 'Phum Teuk Sre', 'Tatai River', 'Battambang', 'Siem Reap'],
    highlights: SAMPLE_HIGHLIGHTS,
    customTweaks: [
      'Upgrade hotels to luxury boutique tier',
      'Add an extra night at Tatai River or Kampot',
      'Make it shorter (9–10 days)',
      'Skip the pre-dawn motorbike ride at Cloud River',
      'Include Beng Mealea temple on Day 11',
      'Celebrating a special occasion',
    ],
    img: images.tripGallery[1],
    alt: 'Angkor Wat at sunset',
    itinerary: [
      {
        day: 1,
        label: 'Phnom Penh',
        title: 'Arrival in Phnom Penh',
        text: 'Meet your driver at Phnom Penh International Airport and transfer privately to your hotel. Keep the first day light and settle in at your own pace.',
        meta: 'No meals · Plantation Urban Resort & Spa',
        img: images.tours.phnomPenh,
      },
      {
        day: 2,
        label: 'Phnom Penh',
        title: 'Phnom Penh at a Comfortable Pace',
        text: 'A flexible day in the capital: the Royal Palace and Silver Pagoda, riverside cafés and neighbourhoods, with optional Tuol Sleng or Choeung Ek.',
        meta: 'Breakfast · Plantation Urban Resort & Spa',
        img: images.itineraryGallery[9][2],
      },
      {
        day: 3,
        label: 'Phnom Penh → Kampot',
        title: 'Phnom Penh to Kampot',
        text: 'Private air-conditioned vehicle south to Kampot. After check-in, explore the colonial old town and riverside at leisure.',
        meta: 'Breakfast · Chateau Kampot',
        img: images.tripStays.kampot,
      },
      {
        day: 4,
        label: 'Kampot',
        title: 'Kampot Countryside & Pepper Country',
        text: 'A day exploring the countryside around Kampot, including a pepper plantation visit and tasting.',
        meta: 'Breakfast · Chateau Kampot',
        img: images.itineraryGallery[8][1],
      },
      {
        day: 5,
        label: 'Kampot → Phum Teuk Sre',
        title: 'Kampot to Phum Teuk Sre',
        text: 'Travel west to Sre Ambel District and check into a Khmer-style riverfront bungalow in the Cardamom foothills. Relax by the river and enjoy a local dinner.',
        meta: 'Breakfast, lunch & dinner · Phum Teuk Sre Khmer-style stays',
        img: images.tripStays.phumTeukSre,
      },
      {
        day: 6,
        label: 'Cloud River → Tatai',
        title: 'Cloud River Mountain Sunrise & Tatai River',
        text: 'Pre-dawn motorbike ride to the Cloud River Mountain viewpoint for sunrise and a packed breakfast, then travel by minivan and boat to Canvas & Orchids Retreat.',
        meta: 'Breakfast, lunch & dinner · Canvas & Orchids Retreat',
        img: images.tripHighlights[2],
      },
      {
        day: 7,
        label: 'Tatai River',
        title: 'Tatai River & Cardamom Rainforest',
        text: 'A full day in the Cardamom landscape: kayaking on the Tatai River, mangrove channels, Tatai Waterfall, nature walks and natural pools.',
        meta: 'Breakfast · Canvas & Orchids Retreat',
        img: images.itineraryGallery[5][0],
      },
      {
        day: 8,
        label: 'Tatai → Battambang',
        title: 'Tatai River to Battambang',
        text: 'Leave the river by boat and drive north to Battambang, with stops for coffee, lunch and photos. Optional sunset at the Phnom Sampov bat caves.',
        meta: 'Breakfast & lunch · Battambang Resort',
        img: images.tripStays.battambang,
      },
      {
        day: 9,
        label: 'Battambang → Siem Reap',
        title: 'Battambang Countryside & Siem Reap',
        text: 'A relaxed countryside morning among villages and rice fields, then continue by private vehicle to Siem Reap and Jaya House River Park.',
        meta: 'Breakfast · Jaya House River Park',
        img: images.community[0],
      },
      {
        day: 10,
        label: 'Angkor Temples',
        title: 'Angkor Wat & the Iconic Temples',
        text: 'Early start for Angkor Wat sunrise, then Ta Prohm and Angkor Thom’s Bayon by tuk-tuk. Return in the afternoon with time to rest.',
        meta: 'Breakfast · Jaya House River Park',
        img: images.tripGallery[1],
      },
      {
        day: 11,
        label: 'Phnom Kulen',
        title: 'Phnom Kulen National Park',
        text: 'A day north of Siem Reap by private minivan: mountain viewpoint, River of a Thousand Lingas, reclining Buddha and waterfall; optional Beng Mealea.',
        meta: 'Breakfast & lunch · Jaya House River Park',
        img: images.kulenMekong.waterfallAerial,
      },
      {
        day: 12,
        label: 'Kampong Phluk',
        title: 'Kampong Phluk & Tonlé Sap Sunset',
        text: 'Free morning, then travel by private minivan and local boat to Kampong Phluk’s stilted village and finish on the open lake for sunset.',
        meta: 'Breakfast · Jaya House River Park',
        img: images.community[3],
      },
      {
        day: 13,
        label: 'Siem Reap',
        title: 'Departure from Siem Reap',
        text: 'Breakfast and free time before a private transfer to Siem Reap–Angkor International Airport.',
        meta: 'Breakfast',
        img: images.tripStays.siemReap,
      },
    ],
    included: [
      'Accommodation at selected hotels in the room types specified',
      'Meals as indicated in the itinerary (B = breakfast, L = lunch, D = dinner)',
      'All entrance fees, tickets and temple passes',
      'English-speaking guide for the trip, except airport transfers',
      'All excursions mentioned, by private air-conditioned minivan with water',
    ],
    notIncluded: [
      'International flights & Cambodia visa fees',
      'Meals & drinks not listed in the itinerary',
      'Travel insurance & personal expenses',
      'Optional activities not mentioned',
      'Tips for guides and drivers',
    ],
  },
  {
    id: 'cardamoms-tonle-sap',
    title: 'Cardamom Rainforest & Tonlé Sap',
    summary: 'Waterfalls, quiet waterways and floating villages — a slower green-season journey through temples and rainforest.',
    pastTripNote: 'A proven green-season route we recommend for May–October. Keep it as is, or make light tweaks to length and stays.',
    stayNote: 'All 6 nights of accommodation as described are included in the guide price.',
    days: 7,
    nights: 6,
    price: 1180,
    styleLabel: 'Rainforest & rivers',
    styleId: 'local',
    interests: ['temples', 'rainforest', 'villages'],
    months: [5, 6, 7, 8, 9, 10],
    bestMonths: 'May – Oct',
    stops: [
      { id: 'siem-reap', nights: 2 },
      { id: 'tonle-sap', nights: 1 },
      { id: 'tatai-river', nights: 2 },
      { id: 'phnom-penh', nights: 1 },
    ],
    route: ['Siem Reap', 'Kampong Phluk', 'Tatai River', 'Phnom Penh'],
    highlights: ['Angkor Wat sunrise', 'Kampong Phluk by boat', 'Tatai River waterfalls', 'Rainforest kayaking'],
    customTweaks: [
      'Add an extra night in Siem Reap or Tatai',
      'Add Kampot pepper country on the way south',
      'Upgrade to boutique hotel tier',
      'Add a Phnom Penh city day before departure',
      'Celebrating a special occasion',
    ],
    img: images.tours.cardamom,
    alt: 'Forested hills of the Cardamom Mountains',
    itinerary: [
      {
        day: 1,
        label: 'Siem Reap',
        title: 'Arrival in Siem Reap',
        text: 'Private transfer from Siem Reap International Airport and a relaxed evening in town.',
        meta: 'No meals · Private transfer · Your hotel',
        img: images.tripStays.siemReap,
      },
      {
        day: 2,
        label: 'Angkor Temples',
        title: 'Angkor Wat Sunrise & Iconic Temples',
        text: 'Sunrise at Angkor Wat, then Ta Prohm and Bayon in Angkor Thom by tuk-tuk. Afternoon free.',
        meta: 'Breakfast · Guide · Tuk-tuk · Your hotel',
        img: images.tripGallery[1],
      },
      {
        day: 3,
        label: 'Tonlé Sap',
        title: 'Kampong Phluk & Tonlé Sap',
        text: 'Boat through the flooded forest to Kampong Phluk’s stilted village, with sunset over the open lake.',
        meta: 'Breakfast · Guide · Boat · Your hotel',
        img: images.community[3],
      },
      {
        day: 4,
        label: 'Siem Reap → Tatai',
        title: 'To the Cardamom Mountains',
        text: 'Drive south to the Tatai River and continue by boat to floating rainforest tents at Canvas & Orchids Retreat.',
        meta: 'Breakfast · Guide · Minivan & boat · Floating tent',
        img: images.tripStays.tatai,
      },
      {
        day: 5,
        label: 'Tatai River',
        title: 'Tatai River Rainforest Day',
        text: 'Kayaking on the Tatai River, a boat trip to Tatai Waterfall, jungle walks and natural pools.',
        meta: 'Breakfast · Guide · Kayak & boat · Floating tent',
        img: images.itineraryGallery[5][0],
      },
      {
        day: 6,
        label: 'Tatai → Phnom Penh',
        title: 'Tatai to Phnom Penh',
        text: 'Boat and overland journey to Phnom Penh; evening free by the river.',
        meta: 'Breakfast · Guide · Minivan · Your hotel',
        img: images.tours.phnomPenh,
      },
      {
        day: 7,
        label: 'Phnom Penh',
        title: 'Departure from Phnom Penh',
        text: 'Free morning before a private transfer to Phnom Penh International Airport.',
        meta: 'Breakfast · Private transfer',
        img: images.itineraryGallery[9][2],
      },
    ],
    included: [
      '6 nights’ accommodation as described',
      'Meals as listed in the itinerary',
      'All entrance fees, temple passes and boat tickets',
      'English-speaking local guide',
      'Private air-conditioned minivan and transfers',
      'Kayaking, boat trips and excursions as mentioned',
    ],
    notIncluded: [
      'International flights & Cambodia visa fees',
      'Meals & drinks not listed in the itinerary',
      'Travel insurance & personal expenses',
      'Tips for guides and drivers',
    ],
  },
]

/** Resolves a suggestion's stops with their sample nights and library details. */
export const stopsForSuggestion = (suggestion: TripSuggestion): CustomTripStop[] =>
  suggestion.stops.map((s) => ({ ...STOP_LIBRARY[s.id], nights: s.nights }))

/** Indicative per-person guide price, scaled from a suggestion's sample rate. */
export const estimateForNights = (price: number, sampleNights: number, nights: number) =>
  nights > 0 && sampleNights > 0 ? Math.round((price * nights) / sampleNights) : 0
