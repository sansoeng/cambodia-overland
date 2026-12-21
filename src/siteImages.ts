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
    a('a40d9.webp'), // Sunrise over Angkor Wat
    a('7563c.webp'), // The North Side Tonlé Sap
    a('cc9ad.webp'), // Lanterns along the Siem Reap River
  ],

  /* Home — "Ready to experience Cambodia?" pinned CTA (corner photos: top-left, top-right, bottom-left, bottom-right) */
  readyCta: [
    a('cam-monks-angkor.webp'),  // Monks walking towards Angkor Wat
    a('cam-cardamom.webp'),      // Sugar palms and forested hills in the Cardamom Mountains
    a('trip/day9-kampot.webp'),  // Sunset over the river at Kampot
    a('day8-mekong.webp'),       // Boats on the Mekong River near Kratie
  ],

  /* Home — Explore our Tour cards */
  tours: {
    discovery: a('83bf1.webp'),          // Cambodia Discovery: Temples to Rainforests
    photography: a('7563c.webp'),        // Siem Reap – Photography & Cultural Tour
    secretSiemReap: a('b351f.webp'),     // Secret Siem Reap
    tonleSap: a('cam-stilt-village.webp'), // Tonlé Sap: Floating Villages
    phnomPenh: a('cam-phnom-penh.webp'), // Phnom Penh & the Mekong Riverside
    cardamom: a('cam-cardamom.webp'),    // Cardamom Mountains: Rainforest Trek
    kulenMekong: a('trip/kulen-mekong-waterfall-aerial.webp'), // Kulen & Mekong Adventure
    kulenJeep: a('trip/day8-cloud-river.webp'), // Phnom Kulen by Vintage Jeep
    /* Tour Packages page only (placeholders) */
    northernTrails: a('cam-rice-field.webp'),   // Northern Trails: Dirt Bike Adventure
    cardamomEnduro: a('cam-river-homes.webp'),  // Cardamom Enduro: Jungle Dirt Bike Tour
    angkorSunrise: a('25a6c.webp'),             // Angkor Wat Sunrise Tour by Tuk Tuk
    banteaySrei: a('cam-banteay-srei.webp'),    // Banteay Srei & Countryside Day Tour
  },

  /* Home — Community image cloud (6 photos) */
  community: [
    a('cam-bicycles.webp'),
    a('cam-river-homes.webp'),
    a('cam-rice-field.webp'),
    a('cam-stilt-village.webp'),
    a('cam-cardamom.webp'),
    a('cam-banteay-srei.webp'),
  ],

  /* Home — "Our purpose" scrolling photo row under Community (6 photos) */
  purpose: [
    a('people-1.webp'),
    a('people-2.webp'),
    a('people-3.webp'),
    a('people-4.webp'),
    a('people-5.webp'),
    a('people-6.webp'),
  ],

  /* Home — Latest Stories cards (in order) */
  stories: [
    a('blog-guide-hero.webp'), // Cambodia Travel Guide
    a('cam-pagoda.webp'),      // Inside the Pagodas
    a('cam-phnom-penh.webp'),  // 48 Hours in Phnom Penh
    a('cc9ad.webp'),           // Where the Jungle Won
    a('cam-river-homes.webp'), // A Night on the Water
    a('cam-cardamom.webp'),    // Replanting the Cardamoms
  ],

  /* Blog article: Cambodia Travel Guide (in-article photos) */
  blogGuide: {
    angkorPark: a('blog-guide-angkor-park.webp'),
    angkorWat: a('blog-guide-angkor-wat.webp'),
    bayon: a('blog-guide-bayon.webp'),
    taProhm: a('blog-guide-ta-prohm.webp'),
    tuolSleng: a('blog-guide-tuol-sleng.webp'),
  },

  /* Home — Plan a trip full-width cover: muted looping video over a poster photo (poster shown while it loads) */
  planVideo: {
    preview: a('video/plan-preview.mp4'),
    previewMobile: a('video/plan-preview-mobile.mp4'),
  },
  planCover: a('plan-cover.webp'),

  /* Tour packages page (#/tours) — banner photo */
  toursPage: { hero: a('83bf1.webp') },

  /* About us page */
  about: {
    hero: a('cam-monks-angkor.webp'),   // Full-screen photo behind the page title
    values: [
      a('cam-bicycles.webp'),           // What we believe: Local first
      a('cam-river-homes.webp'),        // What we believe: Travel slowly
      a('cam-cardamom.webp'),           // What we believe: Leave it better
    ],
    responsible: a('cam-rice-field.webp'), // "Travel with integrity" highlight
    /* Meet the team portraits (Lao uses his real photo; team-2–4 are placeholders until real portraits are uploaded) */
    team: [
      a('leader-lao.webp'), // Lao, founder
      a('team-2.webp'), // Seyha, group leader & dirt bike operations specialist (placeholder)
      a('team-3.webp'), // Borith, group leader (placeholder)
      a('team-4.webp'), // JoJo, IT specialist (placeholder)
    ],
  },

  /* Contact page (#/contact) */
  contact: a('cam-river-homes.webp'),     // Photo beside the contact details

  /* Ethical tourism page (#/ethical-tourism) */
  ethical: {
    hero: a('cam-banteay-srei.webp'),     // Full-screen photo behind "Travel with integrity"
    promises: a('cam-monks-angkor.webp'), // Tall photo beside "Our promises"
    guide: [
      a('cam-bicycles.webp'),             // Be mindful of people
      a('cam-pagoda.webp'),               // Be mindful of culture
      a('cam-rice-field.webp'),           // Be mindful of the land
      a('cam-cardamom.webp'),             // Be mindful of wildlife
      a('cam-stilt-village.webp'),        // Be mindful of children
    ],
  },

  /* Trip details page */
  tripGallery: [a('cc9ad.webp'), a('25a6c.webp'), a('a40d9.webp'), a('7563c.webp'), a('83bf1.webp')],
  /* Tour leaders — "Meet your guides" switcher on every package page */
  leaders: {
    lao: a('leader-lao.webp'),         // Lao, lead guide & host
    veasna: a('leader-veasna.webp'),   // Veasna, local guide & host
    muniz: a('leader-muniz.webp'),     // Muniz, local guide (monogram placeholder until a portrait is uploaded)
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
    monks: a('cam-monks-angkor.webp'),            // Monks walking towards Angkor Wat
    explore: a('cc9ad.webp'),                     // Exploring the galleries of Angkor Wat
    aerial: a('blog-guide-angkor-park.webp'),     // Aerial view of Angkor park at dawn
    forestTemple: a('a40d9.webp'),                // Temple in the forest near Angkor Thom
  },

  /* Phnom Kulen by Vintage Jeep package */
  kulenJeep: {
    cover: a('trip/day8-cloud-river.webp'),       // Sunrise over the forested hills from camp
    waterfall: a('trip/hl-waterfall.webp'),       // Kulen Waterfall in the early evening
    bengMealea: a('a40d9.webp'),                  // Jungle temple near Beng Mealea
    campsite: a('trip/day7-cabin.webp'),          // Cliffside campsite hut and lantern
    forest: a('trip/day5-cardamoms.webp'),        // Forest trails and river valley
    countryside: a('trip/day4-battambang.webp'),  // Vintage Jeep return through the countryside
  },

  /* Trip details — day-by-day itinerary */
  itineraryIntro: a('cc9ad.webp'),
  itineraryDays: [
    { main: a('25a6c.webp') },                                               // Day 01 Arrival in Siem Reap
    { main: a('83bf1.webp'), second: a('a40d9.webp') },                       // Day 02 Angkor Wat and quiet temples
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
    [a('25a6c.webp'), a('cc9ad.webp'), a('trip/stay-siem-reap.webp')],                                          // Day 01
    [a('83bf1.webp'), a('a40d9.webp'), a('blog-guide-angkor-wat.webp'), a('blog-guide-bayon.webp'), a('blog-guide-ta-prohm.webp')], // Day 02
    [a('trip/day3-boat.webp'), a('7563c.webp'), a('cam-stilt-village.webp'), a('cam-river-homes.webp')],          // Day 03
    [a('trip/day4-battambang.webp'), a('trip/day4-colonial.webp'), a('cam-bicycles.webp'), a('trip/hl-bats.webp')], // Day 04
    [a('trip/day5-cardamoms.webp'), a('cam-cardamom.webp'), a('trip/stay-tatai.webp')],                          // Day 05
    [a('trip/day6-kayak.webp'), a('trip/hl-waterfall.webp'), a('trip/day6-mangrove.webp')],                      // Day 06
    [a('trip/day7-bungalow.webp'), a('trip/day7-cabin.webp'), a('trip/stay-phum-teuk-sre.webp'), a('cam-rice-field.webp')], // Day 07
    [a('trip/day8-cloud-river.webp'), a('trip/hl-cloud-sunrise.webp'), a('trip/day8-ridge.webp')],               // Day 08
    [a('trip/day9-kampot.webp'), a('trip/day9-pepper.webp'), a('trip/stay-kampot.webp')],                        // Day 09
    [a('trip/day10-road.webp'), a('cam-phnom-penh.webp'), a('day7-palace.webp')],                                // Day 10
  ],
  itineraryEnd: a('149a7.webp'),     // Photo behind the final "book" call to action
  /* Customise trip page — suggested journey photos */
  sampleTrips: {
    mekong: a('day8-mekong.webp'), // The Mekong River near Kratie
  },
}
