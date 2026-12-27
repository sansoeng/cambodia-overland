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
    a('unsplash-angkor-dawn.jpg'), // Angkor Wat sunrise (Unsplash)
    a('unsplash-tonle-sap.jpg'),   // Wooden boat on Tonlé Sap lake (Unsplash)
    a('unsplash-bayon-dawn.jpg'),  // Angkor Thom South Gate & tuk-tuk (Unsplash)
  ],

  /* Home — "Ready to experience Cambodia?" pinned CTA (corner photos: top-left, top-right, bottom-left, bottom-right) */
  readyCta: [
    a('unsplash-ta-prohm.jpg'),  // Ta Prohm sandstone ruins & silk-cotton roots (Unsplash)
    a('trip/day5-cardamoms.webp'), // Flooded rainforest river in the Cardamoms
    a('trip/day9-kampot.webp'),  // Sunset over the river at Kampot
    a('day9-riverside.webp'),    // Golden-hour Phnom Penh riverside silhouette
  ],

  /* Home — Explore our Tour cards (each card unique, real photos, zero monks/children/AI) */
  tours: {
    discovery: a('unsplash-angkor-dawn.jpg'),          // Cambodia Discovery: Temples to Rainforests
    photography: a('unsplash-bayon-dawn.jpg'),         // Siem Reap – Photography & Cultural Tour
    secretSiemReap: a('unsplash-ta-prohm.jpg'),        // Secret Siem Reap
    tonleSap: a('unsplash-tonle-sap.jpg'),             // Tonlé Sap: Floating Villages
    phnomPenh: a('unsplash-phnom-penh-dusk.jpg'),      // Phnom Penh & the Mekong Riverside
    cardamom: a('trip/day5-cardamoms.webp'),           // Cardamom Mountains: Rainforest Trek
    kulenMekong: a('trip/kulen-mekong-waterfall-aerial.webp'), // Kulen & Mekong Adventure
    kulenJeep: a('unsplash-kulen-jeep.jpg'),           // Phnom Kulen by Vintage Jeep
    kulenDirtBike: a('trip/kulen-dirtbike-waterfall-ledge.webp?v=1.12.0'), // Phnom Kulen Dirt Bike Adventure
    siemReapCloseUp: a('trip/kulen-dirtbike-trail.webp?v=1.12.0'),         // Siem Reap, Close Up (1-day motorcycle)
    nightOnKulen: a('trip/db-kulen-night-lookout.webp?v=1.12.0'),          // A Night on Kulen (2-day motorcycle camp)
    stoneAndStory: a('trip/kulen-dirtbike-temple.webp?v=1.12.0'),          // Stone & Story (6-day heritage motorcycle)
    cardamomPassage: a('trip/db-cardamom-ridge-road.webp?v=1.12.0'),       // The Cardamom Passage (13-day expedition)
    /* Tour Packages page only */
    northernTrails: a('unsplash-northern-trails.jpg'), // Northern Trails: Dirt Bike Adventure
    cardamomEnduro: a('unsplash-cardamom-trail.jpg'),  // Cardamom Enduro: Jungle Dirt Bike Tour
    angkorSunrise: a('25a6c.webp'),                    // Angkor Wat Sunrise Tour by Tuk Tuk
    banteaySrei: a('unsplash-banteay-srei.jpg'),       // Banteay Srei & Countryside Day Tour
  },

  /* Home — Community image cloud (6 unique real photos) */
  community: [
    a('unsplash-rice-trail.jpg'),
    a('cam-river-homes.webp'),
    a('cam-rice-field.webp'),
    a('trip/day3-boat.webp'),
    a('trip/stay-tatai.webp'),
    a('unsplash-kampot-spices.jpg'),
  ],

  /* Home — "Our purpose" scrolling photo row under Community (6 unique real photos) */
  purpose: [
    a('unsplash-khmer-craft.jpg'),
    a('unsplash-kampot-spices.jpg'),
    a('people-3.webp'),
    a('unsplash-rice-trail.jpg'),
    a('people-5.webp'),
    a('people-6.webp'),
  ],

  /* Home — Latest Stories cards (in order) */
  stories: [
    a('blog-guide-angkor-park.webp'), // Cambodia Travel Guide
    a('a40d9.webp'),                  // Inside the Pagodas
    a('cam-phnom-penh.webp'),         // 48 Hours in Phnom Penh
    a('unsplash-ta-prohm.jpg'),       // Where the Jungle Won
    a('day10-farewell.webp'),         // A Night on the Water
    a('cam-cardamom.webp'),           // Replanting the Cardamoms
  ],

  /* Blog article: Cambodia Travel Guide (in-article photos — clean, zero baked-in text) */
  blogGuide: {
    angkorPark: a('blog-guide-angkor-park.webp'),
    angkorWat: a('unsplash-angkor-dawn.jpg'),
    bayon: a('unsplash-bayon-dawn.jpg'),
    taProhm: a('unsplash-ta-prohm.jpg'),
    tuolSleng: a('blog-guide-tuol-sleng.webp'),
  },

  /* Home — Plan a trip full-width cover: muted looping video over a poster photo (poster shown while it loads) */
  planVideo: {
    preview: a('video/plan-preview.mp4'),
    previewMobile: a('video/plan-preview-mobile.mp4'),
  },
  planCover: a('plan-cover.webp'),

  /* Tour packages page (#/tours) — banner photo */
  toursPage: { hero: a('unsplash-angkor-dawn.jpg') },

  /* About us page */
  about: {
    hero: a('blog-guide-angkor-park.webp'), // Misty Angkor Wat rising above the jungle canopy
    values: [
      a('unsplash-khmer-craft.jpg'),        // What we believe: Local first
      a('trip/day5-cardamoms.webp'),        // What we believe: Travel slowly
      a('trip/day8-cloud-river.webp'),      // What we believe: Leave it better
    ],
    responsible: a('unsplash-rice-trail.jpg'), // "Travel with integrity" highlight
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
    hero: a('unsplash-banteay-srei.jpg'),  // Full-screen photo behind "Travel with integrity"
    promises: a('unsplash-ta-prohm.jpg'),  // Tall photo beside "Our promises"
    guide: [
      a('unsplash-khmer-craft.jpg'),       // Respect local communities & craft
      a('a40d9.webp'),                     // Be mindful of culture
      a('cam-rice-field.webp'),            // Be mindful of the land
      a('trip/stay-tatai.webp'),           // Be mindful of wildlife
      a('unsplash-tonle-sap.jpg'),         // Be mindful along waterways & villages
    ],
  },

  /* Trip details page */
  tripGallery: [
    a('unsplash-angkor-dawn.jpg'),
    a('25a6c.webp'),
    a('unsplash-ta-prohm.jpg'),
    a('unsplash-tonle-sap.jpg'),
    a('trip/day5-cardamoms.webp'),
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
    monks: a('unsplash-bayon-dawn.jpg'),          // Angkor Thom South Gate & tuk-tuk
    explore: a('unsplash-ta-prohm.jpg'),          // Ta Prohm sandstone ruins & silk-cotton roots
    aerial: a('blog-guide-angkor-park.webp'),     // Aerial view of Angkor park at dawn
    forestTemple: a('a40d9.webp'),                // Temple in the forest near Angkor Thom
  },

  /* Phnom Kulen by Vintage Jeep package */
  kulenJeep: {
    cover: a('unsplash-kulen-jeep.jpg'),          // Jungle temple reflection in Siem Reap
    waterfall: a('trip/hl-waterfall.webp'),       // Kulen Waterfall in the early evening
    bengMealea: a('unsplash-ta-prohm.jpg'),       // Jungle temple near Beng Mealea
    campsite: a('trip/day7-cabin.webp'),          // Cliffside campsite hut and lantern
    forest: a('trip/day5-cardamoms.webp'),        // Forest trails and river valley
    countryside: a('trip/day4-battambang.webp'),  // Aerial countryside valley
  },

  /* Phnom Kulen Dirt Bike Adventure package */
  kulenDirtBike: {
    waterfallLedge: a('trip/kulen-dirtbike-waterfall-ledge.webp?v=1.12.0'),   // Honda XR250 on the rock ledge above a cascading waterfall
    sunset: a('trip/kulen-dirtbike-sunset.webp?v=1.12.0'),                    // Two dirt bikers silhouetted at golden sunset
    waterCrossing: a('trip/kulen-dirtbike-water-crossing.webp?v=1.12.0'),     // Dirt biker splashing through a jungle stream at dusk
    spray: a('trip/kulen-dirtbike-spray.webp?v=1.12.0'),                      // KTM kicking up water spray on a trail crossing
    waterfallRiders: a('trip/kulen-dirtbike-waterfall-riders.webp?v=1.12.0'), // Riders standing below Phnom Kulen Waterfall
    carvings: a('trip/kulen-dirtbike-carvings.webp?v=1.12.0'),                // Honda XR250s parked below ancient Phnom Kulen stone carvings
    singletrack: a('trip/kulen-dirtbike-singletrack.webp?v=1.12.0'),          // Riding narrow forest singletrack beneath towering trees
    temple: a('trip/kulen-dirtbike-temple.webp?v=1.12.0'),                    // Rider walking past a moss-covered jungle temple ruin
    cafe: a('trip/kulen-dirtbike-cafe.webp?v=1.12.0'),                        // Rider resting beside a KTM at a thatched roadside coffee stall
    trail: a('trip/kulen-dirtbike-trail.webp?v=1.12.0'),                      // Dirt bike on a dusty red countryside trail beside rice fields
    ridge: a('trip/kulen-dirtbike-ridge.webp?v=1.12.0'),                      // Rider celebrating on a Honda XR250 along a mountain ridge
    xrMeadow: a('trip/kulen-dirtbike-xr-meadow.webp?v=1.12.0'),               // Two riders on Honda XR250s in a green Cambodian meadow
    waterfallSit: a('trip/kulen-dirtbike-waterfall-sit.webp?v=1.12.0'),       // Two riders resting on rocks in front of roaring Kulen Waterfall
  },

  /* Unique photo sets for each additional dirt bike & motorcycle tour (zero duplicates across packages) */
  dirtBikePhotos: {
    // Siem Reap, Close Up
    srSupportTrack: a('trip/db-sr-support-track.webp?v=1.12.0'),
    srWaterSplash: a('trip/db-sr-water-splash.webp?v=1.12.0'),
    srGroupBreak: a('trip/db-sr-group-break.webp?v=1.12.0'),
    // A Night on Kulen
    kulenNightLookout: a('trip/db-kulen-night-lookout.webp?v=1.12.0'),
    kulenSunsetDusk: a('trip/db-kulen-sunset-dusk.webp?v=1.12.0'),
    kulenStream: a('trip/db-kulen-stream.webp?v=1.12.0'),
    kulenCarvingRider: a('trip/db-kulen-carving-rider.webp?v=1.12.0'),
    kulenHuskyForest: a('trip/db-kulen-husky-forest.webp?v=1.12.0'),
    kulenFallsSwim: a('trip/db-kulen-falls-swim.webp?v=1.12.0'),
    // Stone & Story
    stoneRidersSanctuary: a('trip/db-stone-riders-sanctuary.webp?v=1.12.0'),
    stoneTrailPack: a('trip/db-stone-trail-pack.webp?v=1.12.0'),
    stoneRedPov: a('trip/db-stone-red-pov.webp?v=1.12.0'),
    stoneRavine: a('trip/db-stone-ravine.webp?v=1.12.0'),
    stoneBoatLake: a('trip/db-stone-boat-lake.webp?v=1.12.0'),
    // The Cardamom Passage
    cardamomRidgeRoad: a('trip/db-cardamom-ridge-road.webp?v=1.12.0'),
    cardamomFerryAerial: a('trip/db-cardamom-ferry-aerial.webp?v=1.12.0'),
    cardamomBlueRange: a('trip/db-cardamom-blue-range.webp?v=1.12.0'),
    cardamomEmeraldHills: a('trip/db-cardamom-emerald-hills.webp?v=1.12.0'),
    cardamomFerryShore: a('trip/db-cardamom-ferry-shore.webp?v=1.12.0'),
    cardamomMistyLedge: a('trip/db-cardamom-misty-ledge.webp?v=1.12.0'),
    cardamomCrest: a('trip/db-cardamom-crest.webp?v=1.12.0'),
    cardamomPeaks: a('trip/db-cardamom-peaks.webp?v=1.12.0'),
    cardamomSprayAction: a('trip/db-cardamom-spray-action.webp?v=1.12.0'),
  },

  /* Dirt bike highlight videos (sourced from WildHuskypack clips) */
  dirtBikeVideos: {
    trail: { src: a('video/dirtbike/trail.mp4?v=1.12.0'), poster: a('video/dirtbike/trail.webp?v=1.12.0') },
    filmKulen: { src: a('video/dirtbike/film-kulen.mp4?v=1.12.0'), poster: a('video/dirtbike/film-kulen.webp?v=1.12.0') },
    filmSiemReap: { src: a('video/dirtbike/film-siem-reap.mp4?v=1.12.0'), poster: a('video/dirtbike/film-siem-reap.webp?v=1.12.0') },
    filmJungle: { src: a('video/dirtbike/film-jungle.mp4?v=1.12.0'), poster: a('video/dirtbike/film-jungle.webp?v=1.12.0') },
    falls: { src: a('video/dirtbike/falls.mp4?v=1.12.0'), poster: a('video/dirtbike/falls.webp?v=1.12.0') },
    temple: { src: a('video/dirtbike/temple.mp4?v=1.12.0'), poster: a('video/dirtbike/temple.webp?v=1.12.0') },
  },

  /* Trip details — day-by-day itinerary */
  itineraryIntro: a('unsplash-angkor-dawn.jpg'),
  itineraryDays: [
    { main: a('25a6c.webp') },                                               // Day 01 Arrival in Siem Reap
    { main: a('unsplash-bayon-dawn.jpg'), second: a('a40d9.webp') },         // Day 02 Angkor Wat and quiet temples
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
    [a('25a6c.webp'), a('unsplash-angkor-dawn.jpg'), a('trip/stay-siem-reap.webp')],                                      // Day 01
    [a('unsplash-bayon-dawn.jpg'), a('a40d9.webp'), a('unsplash-ta-prohm.jpg'), a('unsplash-banteay-srei.jpg')],            // Day 02
    [a('trip/day3-boat.webp'), a('unsplash-tonle-sap.jpg'), a('cam-river-homes.webp')],                                   // Day 03
    [a('trip/day4-battambang.webp'), a('trip/day4-colonial.webp'), a('unsplash-rice-trail.jpg'), a('trip/hl-bats.webp')], // Day 04
    [a('trip/day5-cardamoms.webp'), a('unsplash-cardamom-trail.jpg'), a('trip/stay-tatai.webp')],                         // Day 05
    [a('trip/day6-kayak.webp'), a('trip/hl-waterfall.webp'), a('trip/day6-mangrove.webp')],                               // Day 06
    [a('trip/day7-bungalow.webp'), a('trip/day7-cabin.webp'), a('trip/stay-phum-teuk-sre.webp'), a('cam-rice-field.webp')], // Day 07
    [a('trip/day8-cloud-river.webp'), a('trip/hl-cloud-sunrise.webp'), a('trip/day8-ridge.webp')],                        // Day 08
    [a('trip/day9-kampot.webp'), a('trip/day9-pepper.webp'), a('trip/stay-kampot.webp')],                                 // Day 09
    [a('trip/day10-road.webp'), a('unsplash-phnom-penh-dusk.jpg'), a('day7-palace.webp')],                                // Day 10
  ],
  itineraryEnd: a('149a7.webp'),     // Photo behind the final "book" call to action
  /* Customise trip page — suggested journey photos */
  sampleTrips: {
    mekong: a('day8-mekong.webp'), // The Mekong River near Kratie
  },
}
