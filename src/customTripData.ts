import { images } from './siteImages'

/**
 * Sample itinerary for the "customise your trip" builder, based on
 * Cambodia_Discovery_13_Day_Final.pdf — a starting point only: visitors can
 * change stops, nights and length freely (1 to 30+ days).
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
  /** One short line describing the stop. */
  summary: string
}

export const CUSTOM_TRIP_STOPS: CustomTripStop[] = [
  {
    id: 'phnom-penh',
    name: 'Phnom Penh',
    nights: 2,
    maxNights: 14,
    img: images.tours.phnomPenh,
    alt: 'Riverside buildings and boats in Phnom Penh',
    summary: 'Royal Palace, riverside cafés and Cambodia’s history.',
  },
  {
    id: 'kampot',
    name: 'Kampot',
    nights: 2,
    maxNights: 14,
    img: images.tripStays.kampot,
    alt: 'Riverside hotel in Kampot with Bokor Mountain in the distance',
    summary: 'Colonial riverfront and pepper-farm countryside.',
  },
  {
    id: 'phum-teuk-sre',
    name: 'Phum Teuk Sre',
    nights: 1,
    maxNights: 14,
    img: images.tripStays.phumTeukSre,
    alt: 'Wooden riverfront bungalow at Phum Teuk Sre in the Sre Ambel countryside',
    summary: 'Riverfront bungalow in the Cardamom foothills.',
  },
  {
    id: 'tatai-river',
    name: 'Tatai River',
    nights: 2,
    maxNights: 14,
    img: images.tripStays.tatai,
    alt: 'Floating safari tents at Canvas & Orchids Retreat on the Tatai River',
    summary: 'Rainforest, waterfalls and floating tents.',
  },
  {
    id: 'battambang',
    name: 'Battambang',
    nights: 1,
    maxNights: 14,
    img: images.tripStays.battambang,
    alt: 'Colonial-era shophouses on a quiet street in Battambang',
    summary: 'Countryside villages and the Phnom Sampov bats.',
  },
  {
    id: 'siem-reap',
    name: 'Siem Reap & Angkor',
    nights: 4,
    maxNights: 14,
    img: images.homePanels[0],
    alt: 'Ancient temple ruins at Angkor',
    summary: 'Angkor Wat, Ta Prohm, Phnom Kulen and Tonlé Sap.',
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

/** Indicative per-person guide price, scaled from the sample rate (12 nights = USD 2,480). */
export const estimatePerPerson = (nights: number) =>
  nights > 0 ? Math.round(((SAMPLE_PRICE_PER_PERSON * nights) / SAMPLE_NIGHTS) / 10) * 10 : 0
