import { images } from './siteImages'

/**
 * Sample itinerary for the homepage "customise your trip" builder, based on
 * Cambodia_Discovery_13_Day_Final.pdf (a 13-day / 12-night private journey,
 * USD 2,480 per person).
 */
export const SAMPLE_PRICE_PER_PERSON = 2480
export const SAMPLE_NIGHTS = 12
export const SAMPLE_DAYS = SAMPLE_NIGHTS + 1

export type CustomTripStop = {
  id: string
  name: string
  /** Nights in the sample itinerary. */
  nights: number
  maxNights: number
  img: string
  alt: string
  blurb: string
  highlights: string[]
  stay: string
}

export const CUSTOM_TRIP_STOPS: CustomTripStop[] = [
  {
    id: 'phnom-penh',
    name: 'Phnom Penh',
    nights: 2,
    maxNights: 6,
    img: images.tours.phnomPenh,
    alt: 'Riverside buildings and boats in Phnom Penh',
    blurb:
      'Arrive gently and discover the capital at your own pace — the Royal Palace, riverside cafés and Cambodia’s recent history.',
    highlights: ['Royal Palace & Silver Pagoda', 'Riverside cafés', 'Tuol Sleng & Choeung Ek'],
    stay: 'Plantation Urban Resort & Spa',
  },
  {
    id: 'kampot',
    name: 'Kampot',
    nights: 2,
    maxNights: 6,
    img: images.tripStays.kampot,
    alt: 'Riverside hotel in Kampot with Bokor Mountain in the distance',
    blurb:
      'Travel south to Kampot’s colonial riverfront, then spend a day among the countryside and fragrant pepper farms.',
    highlights: ['Colonial riverfront', 'Kampot pepper farms', 'Countryside exploring'],
    stay: 'Chateau Kampot',
  },
  {
    id: 'phum-teuk-sre',
    name: 'Phum Teuk Sre',
    nights: 1,
    maxNights: 4,
    img: images.tripStays.phumTeukSre,
    alt: 'Wooden riverfront bungalow at Phum Teuk Sre in the Sre Ambel countryside',
    blurb:
      'Head west into the Cardamom foothills of Sre Ambel District for a night in a Khmer-style riverfront bungalow.',
    highlights: ['Sre Ambel waterways', 'Khmer riverfront bungalow', 'Local-style dinner'],
    stay: 'Phum Teuk Sre Khmer-style stays',
  },
  {
    id: 'tatai-river',
    name: 'Tatai River',
    nights: 2,
    maxNights: 6,
    img: images.tripStays.tatai,
    alt: 'Floating safari tents at Canvas & Orchids Retreat on the Tatai River',
    blurb:
      'Wake for sunrise on Cloud River Mountain, then travel by boat to Canvas & Orchids Retreat deep in the Cardamom rainforest.',
    highlights: ['Cloud River Mountain sunrise', 'Floating rainforest tents', 'Kayaking & waterfalls'],
    stay: 'Canvas & Orchids Retreat',
  },
  {
    id: 'battambang',
    name: 'Battambang',
    nights: 1,
    maxNights: 5,
    img: images.tripStays.battambang,
    alt: 'Colonial-era shophouses on a quiet street in Battambang',
    blurb:
      'Cross northern Cambodia to Battambang: colonial streets, rice-field countryside and the bat caves of Phnom Sampov at dusk.',
    highlights: ['Villages & rice fields', 'Phnom Sampov bats', 'Colonial riverside'],
    stay: 'Battambang Resort',
  },
  {
    id: 'siem-reap',
    name: 'Siem Reap & Angkor',
    nights: 4,
    maxNights: 8,
    img: images.homePanels[0],
    alt: 'Ancient temple ruins at Angkor',
    blurb:
      'Finish with four nights at Jaya House River Park: Angkor Wat at sunrise, Ta Prohm and Bayon, Phnom Kulen and Kampong Phluk.',
    highlights: ['Angkor Wat sunrise', 'Ta Prohm & Bayon', 'Phnom Kulen', 'Kampong Phluk & Tonlé Sap'],
    stay: 'Jaya House River Park',
  },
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

export const TRIP_STYLES = [
  {
    id: 'comfort',
    label: 'Adventure & comfort',
    text: 'As sampled: boutique stays, a private minivan and a few remote, characterful nights.',
  },
  {
    id: 'refined',
    label: 'Refined & boutique',
    text: 'Polished hotels, slower mornings and fewer long drives.',
  },
  {
    id: 'local',
    label: 'Slow & local',
    text: 'More village stays, homestays and unhurried time with community hosts.',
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

/** Indicative per-person guide price, scaled from the sample rate (12 nights = USD 2,480). */
export const estimatePerPerson = (nights: number) =>
  nights > 0 ? Math.round(((SAMPLE_PRICE_PER_PERSON * nights) / SAMPLE_NIGHTS) / 10) * 10 : 0
