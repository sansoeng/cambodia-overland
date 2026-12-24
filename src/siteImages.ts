/* ================================================================
   SITE IMAGES — every photo on the site in one place.
   To change an image, either:
     • upload the file to public/assets/ and write a('your-file.webp'), or   (WebP loads fastest; JPG/PNG also work)
     • paste a full web address: 'https://…/photo.jpg'
   Small icons (arrows, calendar, ticks) are not listed here.
   ================================================================ */
const a = (file: string) => `/assets/${file}`

export const images = {
  /* Header */
  logo: a('brand/logo.svg'),            // Wordmark, dark green (light backgrounds)
  logoLight: a('brand/logo-light.svg'),  // Wordmark, cream (photos and dark backgrounds)
  comingSoonBg: a('coming-soon-bg.jpg'), // Great Hornbill flying across jungle canopy

  /* Home — top of page */
  hero: a('149a7.webp'),          // Poster shown while the banner video loads
  /* Banner video (Cambodia footage — 3 aerial clips, 25 fps, no audio).
     preview = 40s muted loop behind the title; full = flooded-lake aerial opened by "Play Video". */
  heroVideo: {
    preview: a('video/hero-preview.mp4'),
    previewMobile: a('video/hero-preview-mobile.mp4'),
    full: a('video/hero-play.mp4'),
    fullMobile: a('video/hero-play-mobile.mp4'),
  },

  /* Home — scrolling "Cambodia Travel" panels (dark section) */
  homePanels: [
    a('cinema-angkor-dawn.jpg'), // Angkor Wat emerging through morning mist
    a('cinema-tonle-sap.jpg'),   // Wooden stilt houses & boats on Tonlé Sap at golden hour
    a('cinema-bayon-dawn.jpg'),  // Bayon temple towers in misty morning light
  ],

  /* Home — "Ready to experience Cambodia?" pinned CTA (corner photos: top-left, top-right, bottom-left, bottom-right) */
  readyCta: [
    a('cinema-ta-prohm.jpg'),       // Mossy sandstone ruins of Ta Prohm embraced by tree roots
    a('cinema-cardamom-lodge.jpg'), // Misty riverfront eco-lodge in the Cardamom Mountains
    a('trip/day9-kampot.webp'),     // Sunset over the river at Kampot
    a('day9-riverside.webp'),       // Golden-hour Phnom Penh riverside silhouette
  ],

  /* Home — Explore our Tour cards (each card unique, zero monks/children/template leftovers) */
  tours: {
    discovery: a('cinema-angkor-dawn.jpg'),            // Cambodia Discovery: Temples to Rainforests
    photography: a('cinema-bayon-dawn.jpg'),           // Siem Reap – Photography & Cultural Tour
    secretSiemReap: a('cinema-ta-prohm.jpg'),          // Secret Siem Reap
    tonleSap: a('cinema-tonle-sap.jpg'),               // Tonlé Sap: Floating Villages
    phnomPenh: a('cinema-phnom-penh-dusk.jpg'),        // Phnom Penh & the Mekong Riverside
    cardamom: a('cinema-cardamom-lodge.jpg'),          // Cardamom Mountains: Rainforest Trek
    kulenMekong: a('trip/kulen-mekong-waterfall-aerial.webp'), // Kulen & Mekong Adventure
    kulenJeep: a('cinema-kulen-jeep.jpg'),             // Phnom Kulen by Vintage Jeep
    /* Tour Packages page only */
    northernTrails: a('cinema-northern-trails.jpg'),   // Northern Trails: Dirt Bike Adventure
    cardamomEnduro: a('cinema-cardamom-trail.jpg'),    // Cardamom Enduro: Jungle Dirt Bike Tour
    angkorSunrise: a('25a6c.webp'),                    // Angkor Wat Sunrise Tour by Tuk Tuk
    banteaySrei: a('cinema-banteay-srei.jpg'),         // Banteay Srei & Countryside Day Tour
  },

  /* Home — Community image cloud (6 unique photos) */
  community: [
    a('cinema-rice-trail.jpg'),
    a('cam-river-homes.webp'),
    a('cam-rice-field.webp'),
    a('trip/day3-boat.webp'),
    a('trip/day5-cardamoms.webp'),
    a('cinema-kampot-spices.jpg'),
  ],

  /* Home — "Our purpose" scrolling photo row under Community (6 unique photos) */
  purpose: [
    a('cinema-khmer-craft.jpg'),
    a('cinema-kampot-spices.jpg'),
    a('people-3.webp'),
    a('cinema-rice-trail.jpg'),
    a('people-5.webp'),
    a('people-6.webp'),
  ],

  /* Home — Latest Stories cards (in order) */
  stories: [
    a('blog-guide-angkor-park.webp'), // Cambodia Travel Guide
    a('a40d9.webp'),                  // Inside the Pagodas
    a('cam-phnom-penh.webp'),         // 48 Hours in Phnom Penh
    a('cinema-ta-prohm.jpg'),         // Where the Jungle Won
    a('day10-farewell.webp'),         // A Night on the Water
    a('cam-cardamom.webp'),           // Replanting the Cardamoms
  ],

  /* Blog article: Cambodia Travel Guide (in-article photos — clean, zero baked-in text) */
  blogGuide: {
    angkorPark: a('blog-guide-angkor-park.webp'),
    angkorWat: a('cinema-angkor-dawn.jpg'),
    bayon: a('cinema-bayon-dawn.jpg'),
    taProhm: a('cinema-ta-prohm.jpg'),
    tuolSleng: a('blog-guide-tuol-sleng.webp'),
  },

  /* Home — Plan a trip full-width cover: muted looping video over a poster photo (poster shown while it loads) */
  planVideo: {
    preview: a('video/plan-preview.mp4'),
    previewMobile: a('video/plan-preview-mobile.mp4'),
  },
  planCover: a('plan-cover.webp'),

  /* Tour packages page (#/tours) — banner photo */
  toursPage: { hero: a('cinema-angkor-dawn.jpg') },

  /* About us page */
  about: {
    hero: a('blog-guide-angkor-park.webp'), // Misty Angkor Wat rising above the jungle canopy
    values: [
      a('cinema-khmer-craft.jpg'),          // What we believe: Local first
      a('trip/day5-cardamoms.webp'),        // What we believe: Travel slowly
      a('trip/day8-cloud-river.webp'),      // What we believe: Leave it better
    ],
    responsible: a('cinema-rice-trail.jpg'), // "Travel with integrity" highlight
    founder: a('leader-lao.webp'),       // Lao, founder — portrait for the founder section
    /* Meet the team portraits */
    team: [
      a('team-2.webp'),       // Seyha, group leader & dirt bike operations specialist
      a('team-borith.jpg'),   // Borith, group leader
    ],
  },

  /* Contact page (#/contact) */
  contact: a('cam-river-homes.webp'),     // Photo beside the contact details

  /* Ethical tourism page (#/ethical-tourism) */
  ethical: {
    hero: a('cinema-banteay-srei.jpg'),    // Full-screen photo behind "Travel with integrity"
    promises: a('cinema-ta-prohm.jpg'),    // Tall photo beside "Our promises"
    guide: [
      a('cinema-khmer-craft.jpg'),         // Respect local communities & craft
      a('a40d9.webp'),                     // Be mindful of culture
      a('cam-rice-field.webp'),            // Be mindful of the land
      a('trip/stay-tatai.webp'),           // Be mindful of wildlife
      a('cinema-tonle-sap.jpg'),           // Be mindful along waterways & villages
    ],
  },

  /* Trip details page */
  tripGallery: [
    a('cinema-angkor-dawn.jpg'),
    a('25a6c.webp'),
    a('cinema-ta-prohm.jpg'),
    a('cinema-tonle-sap.jpg'),
    a('cinema-cardamom-lodge.jpg'),
  ],
  /* Tour leaders — "Meet your guides" switcher on every package page */
  leaders: {
    lao: a('leader-lao.webp'),         // Lao, lead guide & host
    veasna: a('leader-veasna.webp'),   // Veasna, local guide & host
    muniz: a('leader-muniz.jpg'),      // Muniz, local guide
  },
  tripHighlights: [
    a('trip/hl-bats.webp'),          // Phnom Sampov bats at dusk
    a('trip/hl-waterfall.webp'),     // Tatai River waterfall
    a('trip/hl-cloud-sunrise.webp'), // Cloud River Mountain sunrise
  ],

  /* Trip details — "Where you'll stay" cards (one per stay, in trip order) */
  tripStays: {
    siemReap: a('trip/stay-siem-reap.webp'),
    battambang: a('trip/day4-colonial.webp'),
    tatai: a('trip/stay-tatai.webp'),
    phumTeukSre: a('trip/stay-phum-teuk-sre.webp'),
    kampot: a('trip/stay-kampot.webp'),
  },

  /* Kulen & Mekong Adventure package */
  kulenMekong: {
    waterfallAerial: a('trip/kulen-mekong-waterfall-aerial.webp'), // Kulen Waterfall seen from above
    waterfall: a('trip/kulen-mekong-waterfall.webp'),              // Kulen Waterfall cascading into its pool
    waterfallClose: a('trip/kulen-mekong-waterfall-close.webp'),   // Close-up of Kulen Waterfall
    kayak: a('trip/kulen-mekong-kayak.webp'),                      // Kayaks lined up at the Koh Han sandbar camp
    river: a('trip/kulen-mekong-river.webp'),                      // The Mekong River winding past sandy banks
    campAerial: a('trip/kulen-mekong-camp-aerial.webp'),           // Aerial view of the Koh Han camp and boats
    campTents: a('trip/kulen-mekong-camp-tents.webp'),             // Tents lined up on the Koh Han sandbar
    floodedForest: a('trip/kulen-mekong-flooded-forest.webp'),     // Flooded forest along the Mekong
    birds: a('trip/kulen-mekong-birds.webp'),                      // Waterbirds roosting in flooded trees
    sandbarCamp: a('trip/kulen-mekong-sandbar-camp.webp'),         // Sandbar camp between two river channels
    campLife: a('trip/kulen-mekong-camp-life.webp'),               // Campers relaxing on the sandbar
    campSunset: a('trip/kulen-mekong-camp-sunset.webp'),           // Late light over the sandbar camp
  },

  /* Angkor Wat Sunrise Tour by Tuk Tuk package */
  angkorSunriseTour: {
    cover: a('25a6c.webp'),                       // Angkor Wat sunrise reflected in the lotus pond
    sunrise: a('149a7.webp'),                     // First light behind Angkor Wat
    monks: a('cinema-bayon-dawn.jpg'),            // Bayon temple towers in misty morning light
    explore: a('cinema-ta-prohm.jpg'),            // Ta Prohm sandstone ruins embraced by roots
    aerial: a('blog-guide-angkor-park.webp'),     // Aerial view of Angkor park at dawn
    forestTemple: a('a40d9.webp'),                // Temple in the forest near Angkor Thom
  },

  /* Phnom Kulen by Vintage Jeep package */
  kulenJeep: {
    cover: a('cinema-kulen-jeep.jpg'),            // Vintage Jeep overlooking misty Phnom Kulen hills
    waterfall: a('trip/hl-waterfall.webp'),       // Kulen Waterfall in the early evening
    bengMealea: a('cinema-ta-prohm.jpg'),         // Jungle temple near Beng Mealea
    campsite: a('trip/day7-cabin.webp'),          // Cliffside campsite hut and lantern
    forest: a('trip/day5-cardamoms.webp'),        // Forest trails and river valley
    countryside: a('trip/day4-battambang.webp'),  // Aerial countryside valley
  },

  /* Trip details — day-by-day itinerary */
  itineraryIntro: a('cinema-angkor-dawn.jpg'),
  itineraryDays: [
    { main: a('25a6c.webp') },                                               // Day 01 Arrival in Siem Reap
    { main: a('cinema-bayon-dawn.jpg'), second: a('a40d9.webp') },           // Day 02 Angkor Wat and quiet temples
    { main: a('trip/day3-boat.webp') },                                      // Day 03 Boat to Battambang
    { main: a('trip/day4-battambang.webp'), second: a('trip/day4-colonial.webp') }, // Day 04 Battambang and the bat cave
    { main: a('trip/day5-cardamoms.webp') },                                 // Day 05 Into the Cardamoms
    { main: a('trip/day6-kayak.webp') },                                     // Day 06 Tatai River and rainforest
    { main: a('trip/day7-bungalow.webp'), second: a('trip/day7-cabin.webp') }, // Day 07 Phum Teuk Sre
    { main: a('trip/day8-cloud-river.webp') },                               // Day 08 Cloud River Mountain to Kampot
    { main: a('trip/day9-kampot.webp') },                                    // Day 09 Kampot at leisure
    { main: a('trip/day10-road.webp') },                                     // Day 10 Onward to Vietnam or Phnom Penh
  ],
  /* Trip details — photos shown when a day is opened in "What you'll do" (first = the day's main photo) */
  itineraryGallery: [
    [a('25a6c.webp'), a('cinema-angkor-dawn.jpg'), a('trip/stay-siem-reap.webp')],                                        // Day 01
    [a('cinema-bayon-dawn.jpg'), a('a40d9.webp'), a('cinema-ta-prohm.jpg'), a('cinema-banteay-srei.jpg')],                // Day 02
    [a('trip/day3-boat.webp'), a('cinema-tonle-sap.jpg'), a('cam-river-homes.webp')],                                     // Day 03
    [a('trip/day4-battambang.webp'), a('trip/day4-colonial.webp'), a('cinema-rice-trail.jpg'), a('trip/hl-bats.webp')],   // Day 04
    [a('trip/day5-cardamoms.webp'), a('cinema-cardamom-trail.jpg'), a('trip/stay-tatai.webp')],                           // Day 05
    [a('trip/day6-kayak.webp'), a('trip/hl-waterfall.webp'), a('trip/day6-mangrove.webp')],                               // Day 06
    [a('trip/day7-bungalow.webp'), a('trip/day7-cabin.webp'), a('trip/stay-phum-teuk-sre.webp'), a('cam-rice-field.webp')], // Day 07
    [a('trip/day8-cloud-river.webp'), a('trip/hl-cloud-sunrise.webp'), a('trip/day8-ridge.webp')],                        // Day 08
    [a('trip/day9-kampot.webp'), a('trip/day9-pepper.webp'), a('trip/stay-kampot.webp')],                                 // Day 09
    [a('trip/day10-road.webp'), a('cinema-phnom-penh-dusk.jpg'), a('day7-palace.webp')],                                  // Day 10
  ],
  itineraryEnd: a('149a7.webp'),     // Photo behind the final "book" call to action
  /* Customise trip page — suggested journey photos */
  sampleTrips: {
    mekong: a('day8-mekong.webp'), // The Mekong River near Kratie
  },
}
