import { DEFAULT_ABOUT, DEFAULT_CONTACT, DEFAULT_ETHICAL, DEFAULT_HOMEPAGE } from '../siteDefaults'
import { DEFAULT_DISCOVERY_DETAILS } from '../packageDefaults'

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'select'
  | 'boolean'
  | 'list'
  | 'objectList'
  | 'group'
  | 'json'
  | 'image'
  | 'video'
  | 'color'
  | 'date'

export type SelectOption = string | { value: string; label: string }

export type Field = {
  key: string
  label: string
  type: FieldType
  hint?: string
  placeholder?: string
  options?: SelectOption[]
  fields?: Field[]
  itemFields?: Field[]
  itemLabel?: string
  required?: boolean
  rows?: number
  wide?: boolean
  aspect?: string
  multiline?: boolean
}

export type ContentSection = {
  id: string
  title: string
  hint?: string
  keys: string[]
}

export type ContentSchema = {
  type: string
  label: string
  singular: string
  description: string
  icon: string
  titleKey: string
  slugKey: string
  fields: Field[]
  sections: ContentSection[]
  defaults: () => Record<string, unknown>
  singleton?: boolean
  tabs?: boolean
  hiddenFromNav?: boolean
}

export const slugifyTitle = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)

export const SCHEMAS: Record<string, ContentSchema> = {
  homepage: {
    type: 'homepage',
    label: 'Homepage',
    singular: 'Homepage',
    description: 'Headlines, videos, photos and sections on your main landing page.',
    icon: '⌂',
    titleKey: 'title',
    slugKey: 'slug',
    singleton: true,
    tabs: true,
    defaults: () => JSON.parse(JSON.stringify(DEFAULT_HOMEPAGE)) as Record<string, unknown>,
    sections: [
      {
        id: 'hero',
        title: 'Opening banner & video',
        hint: 'The first screen visitors see when they open cambodiaoverlandtravel.com.',
        keys: ['heroLine1', 'heroLine2', 'heroDescription', 'heroCta', 'heroPoster', 'heroVideoPreview', 'heroVideoFull'],
      },
      {
        id: 'about',
        title: 'About intro',
        hint: 'Short introduction right below the opening banner.',
        keys: ['aboutEyebrow', 'aboutStatement', 'aboutCta'],
      },
      {
        id: 'tours',
        title: 'Tours section',
        hint: 'Heading above the featured tour carousel.',
        keys: ['toursEyebrow', 'toursHeading', 'toursCta'],
      },
      {
        id: 'community',
        title: 'Community & purpose',
        hint: 'Conservation banner and responsible travel statement.',
        keys: ['communityEyebrow', 'communityHeading', 'purposeStatement', 'purposeCta'],
      },
      {
        id: 'ready',
        title: 'Ready CTA',
        hint: 'Pinned call-to-action below the tours carousel; four corner photos fly in as visitors scroll.',
        keys: ['readyHeading', 'readyIntro', 'readyCta'],
      },
      {
        id: 'custom',
        title: 'Customise trip builder',
        hint: 'Interactive sample journey where visitors adjust the itinerary and send a customised trip request.',
        keys: ['customEyebrow', 'customHeading', 'customIntro'],
      },
      {
        id: 'stories',
        title: 'Stories & Plan a trip',
        hint: 'Journal heading and the full-width trip planning banner near the footer.',
        keys: ['storiesHeading', 'planTitle', 'planIntro', 'planCover', 'planVideo'],
      },
    ],
    fields: [
      { key: 'heroLine1', label: 'Main headline — line 1', type: 'text', required: true },
      { key: 'heroLine2', label: 'Main headline — line 2', type: 'text', required: true },
      { key: 'heroDescription', label: 'Short intro below headline', type: 'textarea', rows: 3, wide: true },
      { key: 'heroCta', label: 'Main button text', type: 'text' },
      {
        key: 'heroPoster',
        label: 'Banner cover photo',
        type: 'image',
        aspect: '16 / 9',
        wide: true,
        hint: 'Shown while the background video loads. Automatically converted to WebP.',
      },
      {
        key: 'heroVideoPreview',
        label: 'Background looping video',
        type: 'video',
        aspect: '16 / 9',
        wide: true,
        hint: 'Short silent clip that loops behind the headline. Automatically optimised on upload.',
      },
      {
        key: 'heroVideoFull',
        label: 'Full film ("Watch video" button)',
        type: 'video',
        aspect: '16 / 9',
        wide: true,
        hint: 'Plays with sound when visitors click Watch video.',
      },
      { key: 'aboutEyebrow', label: 'Small label above statement', type: 'text' },
      { key: 'aboutStatement', label: 'About statement', type: 'textarea', rows: 3, wide: true },
      { key: 'aboutCta', label: 'Button text', type: 'text' },
      { key: 'toursEyebrow', label: 'Small label above tours', type: 'text' },
      { key: 'toursHeading', label: 'Tours heading', type: 'textarea', rows: 2, hint: 'Press Enter for a second line.' },
      { key: 'toursCta', label: 'Button text', type: 'text' },
      { key: 'communityEyebrow', label: 'Small label', type: 'text' },
      { key: 'communityHeading', label: 'Community heading', type: 'textarea', rows: 2, hint: 'Press Enter for a second line.' },
      { key: 'purposeStatement', label: 'Purpose statement', type: 'textarea', rows: 4, wide: true },
      { key: 'purposeCta', label: 'Button text', type: 'text' },
      { key: 'readyHeading', label: 'Ready CTA heading', type: 'textarea', rows: 2, hint: 'Press Enter for a second line.' },
      { key: 'readyIntro', label: 'Ready CTA intro', type: 'textarea', rows: 3, wide: true },
      { key: 'readyCta', label: 'Ready CTA button text', type: 'text' },
      { key: 'customEyebrow', label: 'Custom trip small label', type: 'text' },
      { key: 'customHeading', label: 'Custom trip heading', type: 'textarea', rows: 2, hint: 'Press Enter for a second line.' },
      { key: 'customIntro', label: 'Custom trip intro', type: 'textarea', rows: 3, wide: true },
      { key: 'storiesHeading', label: 'Stories section heading', type: 'text' },
      { key: 'planTitle', label: 'Plan a trip title', type: 'text' },
      { key: 'planIntro', label: 'Plan a trip message', type: 'textarea', rows: 3, wide: true },
      {
        key: 'planCover',
        label: 'Plan a trip poster photo',
        type: 'image',
        aspect: '9 / 16',
        wide: true,
        hint: 'Shown while the background video loads and when reduced motion is on.',
      },
      {
        key: 'planVideo',
        label: 'Plan a trip background video',
        type: 'video',
        aspect: '9 / 16',
        wide: true,
        hint: 'Muted clip that loops behind the trip planning message. Automatically optimised on upload.',
      },
    ],
  },

  tours: {
    type: 'tours',
    label: 'Tour packages',
    singular: 'Tour',
    description: 'Tour cards and full package detail pages (gallery, itinerary, stays, highlights, guide & booking options).',
    icon: '⚑',
    titleKey: 'title',
    slugKey: 'slug',
    tabs: true,
    defaults: () =>
      JSON.parse(
        JSON.stringify({
          slug: '',
          title: '',
          type: 'Adventure',
          style: 'group',
          price: '$950',
          dates: 'Nov 2026 – Mar 2027',
          days: 5,
          featured: true,
          badge: '',
          image: '/assets/unsplash-angkor-dawn.jpg',
          durationLabel: '5 days, 4 nights',
          groupSize: '8–22 travellers',
          activityLevel: 'Moderate',
          bookingNote: DEFAULT_DISCOVERY_DETAILS.bookingNote,
          overview: '',
          gallery: DEFAULT_DISCOVERY_DETAILS.gallery.slice(0, 3),
          included: DEFAULT_DISCOVERY_DETAILS.included,
          notIncluded: DEFAULT_DISCOVERY_DETAILS.notIncluded,
          stays: [],
          goodToKnow: DEFAULT_DISCOVERY_DETAILS.goodToKnow,
          leaders: DEFAULT_DISCOVERY_DETAILS.leaders,
          teamNote: DEFAULT_DISCOVERY_DETAILS.teamNote,
          routeTitle: DEFAULT_DISCOVERY_DETAILS.routeTitle,
          routeMap: DEFAULT_DISCOVERY_DETAILS.routeMap,
          routeStops: DEFAULT_DISCOVERY_DETAILS.routeStops,
          highlights: [],
          itineraryIntroImg: DEFAULT_DISCOVERY_DETAILS.itineraryIntroImg,
          itineraryDays: [],
          bookingDepartures: DEFAULT_DISCOVERY_DETAILS.bookingDepartures,
          bookingRooms: DEFAULT_DISCOVERY_DETAILS.bookingRooms,
          groupDepartures: DEFAULT_DISCOVERY_DETAILS.groupDepartures ?? [],
          reviews: [],
        }),
      ) as Record<string, unknown>,
    sections: [
      {
        id: 'basic',
        title: 'Tour card & basics',
        hint: 'Shown on the homepage carousel, Tours list, and top of the package page.',
        keys: ['title', 'type', 'style', 'price', 'dates', 'days', 'featured', 'badge', 'image', 'slug'],
      },
      {
        id: 'facts',
        title: 'Facts & photo gallery',
        hint: 'Key facts under the title and the 3-photo banner collage + lightbox gallery.',
        keys: ['durationLabel', 'groupSize', 'activityLevel', 'bookingNote', 'gallery'],
      },
      {
        id: 'overview',
        title: 'Overview & inclusions',
        hint: 'Journey overview paragraph and Included / Not included checklists.',
        keys: ['overview', 'included', 'notIncluded'],
      },
      {
        id: 'stays',
        title: 'Where you’ll stay',
        hint: 'Hotels, retreats, and homestays shown as clickable cards with popup details.',
        keys: ['stays'],
      },
      {
        id: 'highlights',
        title: 'Trip highlights',
        hint: 'Large sticky photo highlights displayed above the day-by-day itinerary.',
        keys: ['highlights'],
      },
      {
        id: 'itinerary',
        title: 'Day-by-day itinerary',
        hint: 'The horizontal "What you’ll do" journey and full itinerary popup.',
        keys: ['itineraryIntroImg', 'itineraryDays'],
      },
      {
        id: 'guide',
        title: 'Tour leaders, route map & tips',
        hint: 'Meet your guides switcher, Good to know grid, and interactive route map (Cambodia or Angkor Park).',
        keys: ['leaders', 'teamNote', 'goodToKnow', 'routeTitle', 'routeMap', 'routeStops'],
      },
      {
        id: 'booking',
        title: 'Group departures & booking',
        hint: 'Add fixed group dates with availability status and optional WeTravel link. Leave empty for daily or flexible tours.',
        keys: ['groupDepartures', 'bookingDepartures', 'bookingRooms'],
      },
      {
        id: 'reviews',
        title: 'Traveller reviews',
        hint: 'Optional custom reviews for this specific tour. Leave empty to show the built-in tour reviews.',
        keys: ['reviews'],
      },
    ],
    fields: [
      {
        key: 'title',
        label: 'Tour name',
        type: 'textarea',
        rows: 2,
        required: true,
        wide: true,
        hint: 'Press Enter if you want the title split onto two lines on the tour card and package header.',
      },
      { key: 'type', label: 'Tour category', type: 'text', placeholder: 'e.g. Adventure, Photography, Dirt Bike, Day Tour' },
      {
        key: 'style',
        label: 'Trip style (filter tab)',
        type: 'select',
        options: [
          { value: 'group', label: 'Group Expedition' },
          { value: 'dirt-bike', label: 'Dirt Bike Tour' },
          { value: 'day', label: 'Day Tour' },
        ],
      },
      { key: 'price', label: 'Starting price', type: 'text', placeholder: 'e.g. $1,350' },
      { key: 'dates', label: 'Departure dates', type: 'text', placeholder: 'e.g. 29 Nov – 8 Dec 2026' },
      { key: 'days', label: 'Length (days)', type: 'number' },
      { key: 'featured', label: 'Feature on homepage carousel', type: 'boolean' },
      { key: 'badge', label: 'Banner tag (optional)', type: 'text', placeholder: 'e.g. Best Seller Tour', hint: 'Short tag overlaid on the top-left of the tour card photo.' },
      { key: 'image', label: 'Tour card photo', type: 'image', aspect: '4 / 5', wide: true },
      { key: 'slug', label: 'Web address name', type: 'text', hint: 'Auto-filled from the tour name if left blank (e.g. discovery).' },

      { key: 'durationLabel', label: 'Duration text', type: 'text', placeholder: 'e.g. 10 days, 9 nights' },
      { key: 'groupSize', label: 'Group size', type: 'text', placeholder: 'e.g. 8–22 travellers' },
      { key: 'activityLevel', label: 'Activity level', type: 'text', placeholder: 'e.g. Moderate' },
      { key: 'bookingNote', label: 'Booking card reassurance note', type: 'text', wide: true, placeholder: 'No payment now. We confirm availability first.' },
      {
        key: 'gallery',
        label: 'Package photo gallery',
        type: 'objectList',
        itemLabel: 'Photo',
        hint: 'First 3 photos appear in the top collage; all photos appear in the full-screen gallery.',
        itemFields: [
          { key: 'src', label: 'Photo', type: 'image', aspect: '16 / 9', wide: true },
          { key: 'alt', label: 'Photo description', type: 'text', wide: true },
        ],
      },

      { key: 'overview', label: 'Journey overview', type: 'textarea', rows: 4, wide: true },
      { key: 'included', label: 'What’s included', type: 'list', itemLabel: 'included item', placeholder: 'e.g. 9 nights’ accommodation' },
      { key: 'notIncluded', label: 'Not included', type: 'list', itemLabel: 'excluded item', placeholder: 'e.g. International flights' },

      {
        key: 'stays',
        label: 'Where you’ll stay',
        type: 'objectList',
        itemLabel: 'Stay',
        itemFields: [
          { key: 'name', label: 'Hotel / stay name', type: 'text', placeholder: 'e.g. Canvas & Orchids Retreat' },
          { key: 'place', label: 'Location', type: 'text', placeholder: 'e.g. Tatai River' },
          { key: 'nights', label: 'Nights', type: 'text', placeholder: 'e.g. Nights 5–6' },
          { key: 'note', label: 'Short card summary', type: 'textarea', rows: 2, wide: true },
          { key: 'details', label: 'Full popup description', type: 'textarea', rows: 4, wide: true },
          { key: 'img', label: 'Stay photo', type: 'image', aspect: '4 / 3', wide: true },
        ],
      },

      {
        key: 'highlights',
        label: 'Trip highlights',
        type: 'objectList',
        itemLabel: 'Highlight',
        itemFields: [
          { key: 'title', label: 'Highlight title', type: 'text' },
          { key: 'eyebrow', label: 'Small label', type: 'text', placeholder: 'Trip highlight' },
          { key: 'text', label: 'Description', type: 'textarea', rows: 3, wide: true },
          { key: 'img', label: 'Highlight photo', type: 'image', aspect: '4 / 3', wide: true },
          { key: 'alt', label: 'Photo description', type: 'text', wide: true },
        ],
      },

      {
        key: 'itineraryIntroImg',
        label: 'Itinerary opening photo ("What you’ll do")',
        type: 'image',
        aspect: '3 / 4',
        wide: true,
      },
      {
        key: 'itineraryDays',
        label: 'Itinerary days',
        type: 'objectList',
        itemLabel: 'Day',
        hint: 'Listed in order as Day 01, Day 02, Day 03…',
        itemFields: [
          { key: 'place', label: 'Day title / destination', type: 'text', placeholder: 'e.g. Arrival in Siem Reap' },
          {
            key: 'layout',
            label: 'Card photo layout',
            type: 'select',
            options: [
              { value: 'h', label: 'Square photo' },
              { value: 'w', label: 'Wide landscape photo' },
              { value: 'v', label: 'Tall photo + small second photo' },
            ],
          },
          { key: 'text', label: 'Short card headline', type: 'textarea', rows: 2, wide: true },
          { key: 'details', label: 'Full day description (shown in details popup)', type: 'textarea', rows: 3, wide: true },
          { key: 'img', label: 'Main day photo', type: 'image', aspect: '4 / 3', wide: true },
          { key: 'img2', label: 'Second photo (only for Tall + small layout)', type: 'image', aspect: '4 / 3', wide: true },
        ],
      },

      {
        key: 'leaders',
        label: 'Tour leaders',
        type: 'objectList',
        itemLabel: 'Tour leader',
        hint: 'Shown in "Meet your guides" as a photo switcher. Add 2–3 leaders.',
        itemFields: [
          { key: 'name', label: 'Name', type: 'text' },
          { key: 'role', label: 'Title / role', type: 'text', placeholder: 'e.g. Lead guide & host' },
          { key: 'bio', label: 'Short bio', type: 'textarea', rows: 4, wide: true },
          { key: 'img', label: 'Portrait photo', type: 'image', aspect: '1 / 1', wide: true },
        ],
      },
      {
        key: 'teamNote',
        label: 'Wider team note (optional)',
        type: 'textarea',
        rows: 2,
        wide: true,
        hint: 'Small line under the bio, e.g. “This tour is guided by one of the team: …”.',
      },
      {
        key: 'goodToKnow',
        label: 'Good to know',
        type: 'objectList',
        itemLabel: 'Item',
        itemFields: [
          { key: 'title', label: 'Heading', type: 'text', placeholder: 'e.g. Best time to go' },
          {
            key: 'iconKey',
            label: 'Icon',
            type: 'select',
            options: [
              { value: 'group', label: 'People / Group' },
              { value: 'activity', label: 'Hiking / Activity' },
              { value: 'weather', label: 'Sun / Weather' },
              { value: 'packing', label: 'Bag / What to bring' },
              { value: 'accessibility', label: 'Accessibility / Info' },
            ],
          },
          { key: 'text', label: 'Details', type: 'textarea', rows: 2, wide: true },
        ],
      },
      {
        key: 'routeTitle',
        label: 'Route map heading',
        type: 'textarea',
        rows: 2,
        hint: 'Press Enter for a second line (e.g. Six stops / one journey).',
      },
      {
        key: 'routeMap',
        label: 'Route map style',
        type: 'select',
        options: [
          { value: 'cambodia', label: 'Cambodia (whole country)' },
          { value: 'angkor', label: 'Angkor Park (temples around Siem Reap)' },
        ],
        hint: 'Use the Angkor Park map for day tours around Siem Reap so the stops are spread out.',
      },
      {
        key: 'routeStops',
        label: 'Route map stops',
        type: 'objectList',
        itemLabel: 'Stop',
        hint: 'Displayed in order on the selected route map.',
        itemFields: [
          { key: 'name', label: 'Stop name', type: 'text', placeholder: 'e.g. Siem Reap' },
          { key: 'days', label: 'Days label', type: 'text', placeholder: 'e.g. Day 01–02' },
          {
            key: 'description',
            label: 'Short description',
            type: 'text',
            placeholder: 'e.g. Arrival, Angkor Wat and quiet forest temples by bike.',
            wide: true,
          },
          { key: 'lat', label: 'Latitude', type: 'number', hint: 'e.g. 13.362' },
          { key: 'lon', label: 'Longitude', type: 'number', hint: 'e.g. 103.86' },
          {
            key: 'label',
            label: 'Map label side',
            type: 'select',
            options: [
              { value: 'r', label: 'Right of pin' },
              { value: 'l', label: 'Left of pin' },
            ],
          },
          { key: 'img', label: 'Hover photo', type: 'image', aspect: '4 / 3', wide: true },
        ],
      },

      {
        key: 'groupDepartures',
        label: 'Group tour departures (WeTravel)',
        type: 'objectList',
        itemLabel: 'departure',
        hint: 'Only shown as a date dropdown on fixed-date group tours. Sold-out dates automatically switch the button to "Join waitlist".',
        fields: [
          { key: 'label', label: 'Date label', type: 'text', placeholder: 'e.g. 29 Nov – 8 Dec 2026' },
          {
            key: 'status',
            label: 'Availability',
            type: 'select',
            options: [
              { value: 'available', label: 'Available' },
              { value: 'limited', label: 'Limited spots' },
              { value: 'sold_out', label: 'Sold out' },
            ],
          },
          { key: 'wetravelUrl', label: 'WeTravel URL (optional)', type: 'text', placeholder: 'https://cambodiaoverland.wetravel.com/trips/...', wide: true },
        ],
      },
      {
        key: 'bookingDepartures',
        label: 'Departure dropdown choices',
        type: 'list',
        itemLabel: 'departure option',
        placeholder: 'e.g. 29 Nov – 8 Dec 2026 (group departure)',
      },
      {
        key: 'bookingRooms',
        label: 'Room dropdown choices',
        type: 'list',
        itemLabel: 'room option',
        placeholder: 'e.g. Twin or double share',
      },
      {
        key: 'reviews',
        label: 'Tour reviews',
        type: 'objectList',
        itemLabel: 'Review',
        hint: 'Displayed in the "What travellers are saying" section on this tour page.',
        itemFields: [
          { key: 'name', label: 'Traveller name', type: 'text', placeholder: 'e.g. Hannah' },
          { key: 'from', label: 'City & country', type: 'text', placeholder: 'e.g. Melbourne, Australia' },
          { key: 'avatar', label: 'Profile photo', type: 'image', aspect: '1 / 1', wide: true },
          { key: 'text', label: 'Review quote', type: 'textarea', rows: 3, wide: true },
        ],
      },
    ],
  },

  regions: {
    type: 'regions',
    label: 'Regions',
    singular: 'Region',
    description: 'Regional destination guides linked from the homepage.',
    icon: '◈',
    titleKey: 'name',
    slugKey: 'slug',
    tabs: true,
    defaults: () => ({
      slug: '',
      name: '',
      hero: '/assets/a40d9.webp',
      heroAlt: '',
      lines: ['', ''],
      intro: '',
      statement: '',
      paragraphs: ['', ''],
      facts: [
        { label: 'Base', value: '' },
        { label: 'Best time', value: '' },
        { label: 'Ideal stay', value: '' },
      ],
      highlights: [],
      tours: [],
      card: '',
    }),
    sections: [
      { id: 'basic', title: 'Overview & photo', keys: ['name', 'card', 'intro', 'statement', 'hero', 'heroAlt', 'slug'] },
      { id: 'details', title: 'Story & quick facts', keys: ['lines', 'paragraphs', 'facts', 'tours'] },
      { id: 'highlights', title: 'Region highlights', keys: ['highlights'] },
    ],
    fields: [
      { key: 'name', label: 'Region name', type: 'text', required: true },
      { key: 'card', label: 'Short summary for homepage', type: 'textarea', rows: 2, wide: true },
      { key: 'intro', label: 'Page intro', type: 'textarea', rows: 2, wide: true },
      { key: 'statement', label: 'Large feature statement', type: 'textarea', rows: 3, wide: true },
      { key: 'hero', label: 'Banner photo', type: 'image', aspect: '16 / 9', wide: true },
      { key: 'heroAlt', label: 'Photo description (for accessibility)', type: 'text', wide: true },
      { key: 'slug', label: 'Web address name', type: 'text', hint: 'Auto-filled from the region name if left blank.' },
      { key: 'lines', label: 'Banner headline lines (2 lines)', type: 'list', itemLabel: 'headline line' },
      { key: 'paragraphs', label: 'Story paragraphs', type: 'list', multiline: true, rows: 3, itemLabel: 'paragraph' },
      {
        key: 'facts',
        label: 'Quick facts',
        type: 'objectList',
        itemLabel: 'Fact',
        itemFields: [
          { key: 'label', label: 'Label', type: 'text', placeholder: 'e.g. Best time' },
          { key: 'value', label: 'Details', type: 'text', placeholder: 'e.g. November to March' },
        ],
      },
      {
        key: 'tours',
        label: 'Related tour web names',
        type: 'list',
        itemLabel: 'tour',
        hint: 'Add the web address name of each tour to feature on this region page.',
      },
      {
        key: 'highlights',
        label: 'Places & highlights',
        type: 'objectList',
        itemLabel: 'Highlight',
        itemFields: [
          { key: 'title', label: 'Highlight title', type: 'text' },
          { key: 'eyebrow', label: 'Small label', type: 'text' },
          { key: 'text', label: 'Description', type: 'textarea', rows: 3, wide: true },
          { key: 'img', label: 'Photo', type: 'image', aspect: '4 / 3', wide: true },
          { key: 'alt', label: 'Photo description', type: 'text', wide: true },
        ],
      },
    ],
  },

  stories: {
    type: 'stories',
    label: 'Stories',
    singular: 'Story',
    description: 'Travel journal articles shown on the homepage and Stories page.',
    icon: '▤',
    titleKey: 'title',
    slugKey: 'slug',
    tabs: true,
    defaults: () => ({
      slug: '',
      tag: 'Travel Guide',
      title: '',
      excerpt: '',
      date: new Date().toISOString().slice(0, 10),
      read: 5,
      img: '/assets/blog-guide-angkor-park.webp',
      author: { name: 'Laoda', role: 'Founder & guide' },
      intro: '',
      sections: [{ heading: '', image: '', paragraphs: [''] }],
      quote: { text: '', by: '' },
      tips: [],
    }),
    sections: [
      { id: 'meta', title: 'Story card & cover', keys: ['title', 'tag', 'date', 'read', 'excerpt', 'img', 'author', 'slug'] },
      { id: 'body', title: 'Article content', keys: ['intro', 'sections', 'quote', 'tips'] },
    ],
    fields: [
      { key: 'title', label: 'Story title', type: 'text', required: true, wide: true },
      { key: 'tag', label: 'Category', type: 'text', placeholder: 'e.g. Travel Guide, Culture, Conservation' },
      { key: 'date', label: 'Publish date', type: 'date' },
      { key: 'read', label: 'Reading time (minutes)', type: 'number' },
      { key: 'excerpt', label: 'Short summary', type: 'textarea', rows: 3, wide: true },
      { key: 'img', label: 'Cover photo', type: 'image', aspect: '4 / 3', wide: true },
      {
        key: 'author',
        label: 'Author',
        type: 'group',
        fields: [
          { key: 'name', label: 'Author name', type: 'text' },
          { key: 'role', label: 'Role', type: 'text' },
        ],
      },
      { key: 'slug', label: 'Web address name', type: 'text', hint: 'Auto-filled from the story title if left blank.' },
      { key: 'intro', label: 'Opening paragraph (optional)', type: 'textarea', rows: 3, wide: true },
      {
        key: 'sections',
        label: 'Article sections',
        type: 'objectList',
        itemLabel: 'Section',
        hint: 'Add headings, photos, and paragraphs for your story.',
        itemFields: [
          { key: 'heading', label: 'Section heading', type: 'text', wide: true },
          { key: 'image', label: 'Section photo (optional)', type: 'image', aspect: '16 / 9', wide: true },
          { key: 'paragraphs', label: 'Paragraphs', type: 'list', multiline: true, rows: 3, itemLabel: 'paragraph' },
        ],
      },
      {
        key: 'quote',
        label: 'Highlighted quote (optional)',
        type: 'group',
        fields: [
          { key: 'text', label: 'Quote', type: 'textarea', rows: 2, wide: true },
          { key: 'by', label: 'Said by', type: 'text' },
        ],
      },
      { key: 'tips', label: 'Traveller tips', type: 'list', itemLabel: 'tip' },
    ],
  },

  reviews: {
    type: 'reviews',
    label: 'Reviews',
    singular: 'Review',
    description: 'Guest testimonials shown on the tour package page.',
    icon: '★',
    titleKey: 'name',
    slugKey: 'slug',
    defaults: () => ({
      slug: '',
      name: '',
      from: '',
      tourSlug: '',
      avatar: '',
      text: '',
    }),
    sections: [{ id: 'review', title: 'Traveller review', keys: ['name', 'from', 'tourSlug', 'avatar', 'text', 'slug'] }],
    fields: [
      { key: 'name', label: 'Traveller name', type: 'text', required: true, placeholder: 'e.g. Hannah' },
      { key: 'from', label: 'City & country', type: 'text', placeholder: 'e.g. Melbourne, Australia' },
      {
        key: 'tourSlug',
        label: 'Tour slug (optional)',
        type: 'text',
        placeholder: 'e.g. angkor-sunrise, discovery, phnom-kulen-dirt-bike',
        hint: 'Assign this review to a specific tour page. Leave blank for Angkor Sunrise / default.',
      },
      { key: 'avatar', label: 'Profile photo (optional)', type: 'image', hint: 'Square portrait photo shown next to the traveller name.' },
      { key: 'text', label: 'Review quote', type: 'textarea', rows: 4, required: true, wide: true },
      { key: 'slug', label: 'Reference name', type: 'text', hint: 'Auto-filled from the traveller name if left blank.' },
    ],
  },

  faq: {
    type: 'faq',
    label: 'FAQ',
    singular: 'Question',
    description: 'Frequently asked questions answered on the tour page.',
    icon: '?',
    titleKey: 'question',
    slugKey: 'slug',
    defaults: () => ({
      slug: '',
      question: '',
      answer: '',
    }),
    sections: [{ id: 'qa', title: 'Question & answer', keys: ['question', 'answer', 'slug'] }],
    fields: [
      { key: 'question', label: 'Question', type: 'text', required: true, wide: true },
      { key: 'answer', label: 'Answer', type: 'textarea', rows: 4, required: true, wide: true },
      { key: 'slug', label: 'Reference name', type: 'text', hint: 'Auto-filled from the question if left blank.' },
    ],
  },

  about: {
    type: 'about',
    label: 'About us',
    singular: 'About page',
    description: 'Founder profile, message, featured press links, team members, key numbers and core beliefs on the About page.',
    icon: '◉',
    titleKey: 'title',
    slugKey: 'slug',
    singleton: true,
    tabs: true,
    defaults: () => JSON.parse(JSON.stringify(DEFAULT_ABOUT)) as Record<string, unknown>,
    sections: [
      { id: 'intro', title: 'Intro & banner photo', keys: ['statement', 'heroImage'] },
      { id: 'founder', title: 'Founder section', keys: ['founder'] },
      { id: 'message', title: 'Founder message', keys: ['founderMessage'] },
      { id: 'news', title: 'Featured in', keys: ['featuredNews'] },
      { id: 'stats', title: 'Key numbers', keys: ['stats'] },
      { id: 'values', title: 'What we believe', keys: ['values'] },
      { id: 'team', title: 'Meet the team', keys: ['team'] },
    ],
    fields: [
      { key: 'statement', label: 'Opening intro sentence', type: 'textarea', rows: 3, wide: true },
      { key: 'heroImage', label: 'Banner photo', type: 'image', aspect: '16 / 9', wide: true },
      {
        key: 'founder',
        label: 'Founder profile',
        type: 'group',
        fields: [
          { key: 'eyebrow', label: 'Small label', type: 'text' },
          { key: 'name', label: 'Large heading (short name)', type: 'text' },
          { key: 'fullName', label: 'Full name', type: 'text' },
          { key: 'role', label: 'Title / role', type: 'text' },
          { key: 'bio', label: 'Short bio', type: 'textarea', rows: 3, wide: true },
          { key: 'image', label: 'Portrait photo', type: 'image', aspect: '480 / 721', wide: true },
        ],
      },
      {
        key: 'founderMessage',
        label: 'Founder message',
        type: 'group',
        fields: [
          { key: 'title', label: 'Short quote', type: 'text', wide: true },
          { key: 'text', label: 'One-line message', type: 'textarea', rows: 2, wide: true },
          { key: 'signature', label: 'Sign-off', type: 'text', wide: true },
        ],
      },
      {
        key: 'featuredNews',
        label: 'Featured in',
        type: 'objectList',
        itemLabel: 'Article',
        hint: 'Compact press links shown below the founder message.',
        itemFields: [
          { key: 'source', label: 'Publication', type: 'text' },
          { key: 'title', label: 'Short headline', type: 'text', wide: true },
          { key: 'url', label: 'Article link', type: 'text', wide: true },
        ],
      },
      {
        key: 'stats',
        label: 'Key numbers',
        type: 'objectList',
        itemLabel: 'Number',
        itemFields: [
          { key: 'value', label: 'Number', type: 'number' },
          { key: 'suffix', label: 'Symbol after number (e.g. +)', type: 'text' },
          { key: 'label', label: 'Caption', type: 'text', wide: true },
        ],
      },
      {
        key: 'values',
        label: 'Core beliefs',
        type: 'objectList',
        itemLabel: 'Belief',
        itemFields: [
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'eyebrow', label: 'Small label', type: 'text' },
          { key: 'text', label: 'Description', type: 'textarea', rows: 3, wide: true },
          { key: 'img', label: 'Photo', type: 'image', aspect: '4 / 3', wide: true },
          { key: 'alt', label: 'Photo description', type: 'text', wide: true },
        ],
      },
      {
        key: 'team',
        label: 'Team members',
        type: 'objectList',
        itemLabel: 'Team member',
        hint: 'Leave the portrait photo empty to show words only for that member.',
        itemFields: [
          { key: 'name', label: 'Full name', type: 'text' },
          { key: 'role', label: 'Role', type: 'text' },
          { key: 'intro', label: 'Short bio', type: 'textarea', rows: 3, wide: true },
          { key: 'img', label: 'Portrait photo', type: 'image', aspect: '3 / 4', wide: true },
        ],
      },
    ],
  },

  ethical: {
    type: 'ethical',
    label: 'Ethical tourism',
    singular: 'Ethical tourism',
    description: 'Promises and responsible travel commitments.',
    icon: '✦',
    titleKey: 'title',
    slugKey: 'slug',
    singleton: true,
    defaults: () => JSON.parse(JSON.stringify(DEFAULT_ETHICAL)) as Record<string, unknown>,
    sections: [
      { id: 'media', title: 'Page photos', keys: ['heroImage', 'promisesImage'] },
      { id: 'commitments', title: 'Our promises', keys: ['commitments'] },
    ],
    fields: [
      { key: 'heroImage', label: 'Banner photo', type: 'image', aspect: '16 / 9', wide: true },
      { key: 'promisesImage', label: 'Promises photo', type: 'image', aspect: '3 / 4', wide: true },
      {
        key: 'commitments',
        label: 'Our promises',
        type: 'objectList',
        itemLabel: 'Promise',
        itemFields: [
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'text', label: 'Description', type: 'textarea', rows: 3, wide: true },
        ],
      },
    ],
  },

  pages: {
    type: 'pages',
    label: 'Contact page',
    singular: 'Contact details',
    description: 'Office email, phone, WhatsApp, address and opening hours.',
    icon: '◧',
    titleKey: 'title',
    slugKey: 'slug',
    defaults: () => JSON.parse(JSON.stringify(DEFAULT_CONTACT)) as Record<string, unknown>,
    sections: [
      {
        id: 'contact',
        title: 'Office & contact details',
        keys: ['title', 'email', 'phone', 'whatsapp', 'whatsappDisplay', 'addressLine1', 'addressLine2', 'addressLine3', 'hours', 'image'],
      },
    ],
    fields: [
      { key: 'title', label: 'Section title', type: 'text', required: true },
      { key: 'email', label: 'Contact email', type: 'text' },
      { key: 'phone', label: 'Phone number', type: 'text' },
      { key: 'whatsapp', label: 'WhatsApp link', type: 'text', placeholder: 'https://wa.me/...' },
      { key: 'whatsappDisplay', label: 'WhatsApp number shown on page', type: 'text' },
      { key: 'addressLine1', label: 'Street address', type: 'text' },
      { key: 'addressLine2', label: 'City / Province', type: 'text' },
      { key: 'addressLine3', label: 'Country', type: 'text' },
      { key: 'hours', label: 'Opening hours', type: 'text' },
      { key: 'image', label: 'Contact page photo', type: 'image', aspect: '4 / 3', wide: true },
    ],
  },

  legal: {
    type: 'legal',
    label: 'Legal pages',
    singular: 'Legal page',
    description: 'Privacy Policy (privacy) and Terms & Conditions (terms).',
    icon: '§',
    titleKey: 'title',
    slugKey: 'slug',
    defaults: () => ({
      slug: 'privacy',
      title: 'Privacy Policy',
      updated: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      intro: '',
      sections: [{ title: '', paragraphs: [''] }],
    }),
    sections: [
      { id: 'overview', title: 'Page header', keys: ['title', 'slug', 'updated', 'intro'] },
      { id: 'sections', title: 'Policy sections', keys: ['sections'] },
    ],
    fields: [
      { key: 'title', label: 'Page title', type: 'text', required: true },
      {
        key: 'slug',
        label: 'Which legal page?',
        type: 'select',
        options: [
          { value: 'privacy', label: 'Privacy Policy (#/privacy)' },
          { value: 'terms', label: 'Terms & Conditions (#/terms)' },
        ],
      },
      { key: 'updated', label: 'Last updated date', type: 'text', placeholder: 'e.g. 7 December 2026' },
      { key: 'intro', label: 'Introduction paragraph', type: 'textarea', rows: 3, wide: true },
      {
        key: 'sections',
        label: 'Sections',
        type: 'objectList',
        itemLabel: 'Section',
        itemFields: [
          { key: 'title', label: 'Section heading', type: 'text', wide: true },
          { key: 'paragraphs', label: 'Paragraphs', type: 'list', multiline: true, rows: 3, itemLabel: 'paragraph' },
        ],
      },
    ],
  },
}

export const navSchemas = Object.values(SCHEMAS).filter((s) => !s.hiddenFromNav)
