import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = process.cwd()
const server = await createServer({
  root,
  logLevel: 'silent',
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})

try {
  const [
    { DEFAULT_ABOUT, DEFAULT_CONTACT, DEFAULT_ETHICAL, DEFAULT_HOMEPAGE },
    {
      DEFAULT_DISCOVERY_DETAILS,
      DEFAULT_KULEN_MEKONG_DETAILS,
      DEFAULT_ANGKOR_SUNRISE_DETAILS,
      DEFAULT_KULEN_JEEP_DETAILS,
      DEFAULT_KULEN_DIRT_BIKE_DETAILS,
      DEFAULT_SIEM_REAP_CLOSE_UP_DETAILS,
      DEFAULT_NIGHT_ON_KULEN_DETAILS,
      DEFAULT_STONE_AND_STORY_DETAILS,
      DEFAULT_CARDAMOM_PASSAGE_DETAILS,
    },
    { images },
    { regions },
    { blogPosts },
    { reviews },
    { faqs },
    { privacy, terms },
  ] = await Promise.all([
    server.ssrLoadModule('/src/siteDefaults.ts'),
    server.ssrLoadModule('/src/packageDefaults.ts'),
    server.ssrLoadModule('/src/siteImages.ts'),
    server.ssrLoadModule('/src/regions.ts'),
    server.ssrLoadModule('/src/blogPosts.ts'),
    server.ssrLoadModule('/src/Reviews.tsx'),
    server.ssrLoadModule('/src/Faq.tsx'),
    server.ssrLoadModule('/src/LegalPage.tsx'),
  ])

  const slugify = (v) =>
    String(v)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60)

  const flattenLegal = (doc, slug) => ({
    slug,
    title: doc.title,
    updated: doc.updated,
    intro: doc.intro,
    sections: doc.sections.map((s) => ({
      id: s.id,
      title: s.title,
      paragraphs: s.body.flatMap((b) => (Array.isArray(b) ? b.map((li) => `• ${li}`) : [b])),
    })),
  })

  const defaultTours = [
    { slug: 'angkor-sunrise', image: images.tours.angkorSunrise, type: 'Day Tour', title: 'Angkor Wat Sunrise\nTour by Tuk Tuk', price: '$45', dates: 'Daily departures', days: 1, style: 'day', featured: true, badge: 'Best Seller Tour', ...DEFAULT_ANGKOR_SUNRISE_DETAILS },
    { slug: 'discovery', image: images.tours.discovery, type: 'Adventure', title: 'Cambodia Discovery:\nTemples to Rainforests', price: '$1,350', dates: '29 Nov – 8 Dec 2026', days: 10, style: 'group', featured: true, ...DEFAULT_DISCOVERY_DETAILS },
    { slug: 'kulen-mekong', image: images.tours.kulenMekong, type: 'Culture & Nature', title: 'Kulen & Mekong\nAdventure', price: '$485', dates: 'Nov 2026 – Mar 2027', days: 4, style: 'group', featured: true, ...DEFAULT_KULEN_MEKONG_DETAILS },
    { slug: 'phnom-kulen-jeep', image: images.tours.kulenJeep, type: 'Adventure', title: 'Phnom Kulen\nby Vintage Jeep', price: 'On request', dates: 'On request', days: 2, style: 'group', featured: true, ...DEFAULT_KULEN_JEEP_DETAILS },
    { slug: 'phnom-kulen-dirt-bike', image: images.tours.kulenDirtBike, type: 'Dirt Bike', title: 'Phnom Kulen\nDirt Bike Adventure', price: '$245', dates: 'Every weekend', days: 2, style: 'dirt-bike', featured: true, ...DEFAULT_KULEN_DIRT_BIKE_DETAILS },
    { slug: 'siem-reap-close-up', image: images.tours.siemReapCloseUp, type: 'Motorcycle', title: 'Siem Reap,\nClose Up', price: 'On request', dates: 'On request', days: 1, style: 'dirt-bike', featured: true, ...DEFAULT_SIEM_REAP_CLOSE_UP_DETAILS },
    { slug: 'a-night-on-kulen', image: images.tours.nightOnKulen, type: 'Motorcycle', title: 'A Night on\nKulen', price: 'On request', dates: 'On request', days: 2, style: 'dirt-bike', featured: true, ...DEFAULT_NIGHT_ON_KULEN_DETAILS },
    { slug: 'stone-and-story', image: images.tours.stoneAndStory, type: 'Heritage Expedition', title: 'Stone &\nStory', price: 'On request', dates: 'On request', days: 6, style: 'dirt-bike', featured: true, ...DEFAULT_STONE_AND_STORY_DETAILS },
    { slug: 'the-cardamom-passage', image: images.tours.cardamomPassage, type: 'Signature Expedition', title: 'The Cardamom\nPassage', price: 'On request', dates: 'On request', days: 13, style: 'dirt-bike', featured: true, ...DEFAULT_CARDAMOM_PASSAGE_DETAILS },
    { slug: 'photography', image: images.tours.photography, type: 'Photography', title: 'Siem Reap – Photography\n& Cultural Tour', price: '$980', dates: 'Apr 18–24, 2027', days: 7, style: 'group', featured: true },
    { slug: 'secret-siem-reap', image: images.tours.secretSiemReap, type: 'Active', title: 'Secret Siem Reap: 3-Day Hidden\nTrails & Remote Ruins', price: '$620', dates: 'Jun 6–8, 2027', days: 3, style: 'group', featured: true },
    { slug: 'tonle-sap', image: images.tours.tonleSap, type: 'Community', title: 'Tonlé Sap: Floating\nVillages & Homestays', price: '$540', dates: 'Jul 11–13, 2027', days: 3, style: 'group', featured: true },
    { slug: 'phnom-penh', image: images.tours.phnomPenh, type: 'City & Culture', title: 'Phnom Penh & the\nMekong Riverside', price: '$760', dates: 'Aug 22–26, 2027', days: 5, style: 'group', featured: true },
    { slug: 'cardamom', image: images.tours.cardamom, type: 'Trekking', title: 'Cardamom Mountains:\nRainforest Trek', price: '$1,120', dates: 'Oct 3–9, 2027', days: 7, style: 'group', featured: true },
    { slug: 'northern-trails', image: images.tours.northernTrails, type: 'Dirt Bike', title: 'Northern Trails:\nDirt Bike Adventure', price: '$890', dates: 'Jan 10–14, 2027', days: 5, style: 'dirt-bike', featured: false },
    { slug: 'cardamom-enduro', image: images.tours.cardamomEnduro, type: 'Dirt Bike', title: 'Cardamom Enduro:\nJungle Dirt Bike Tour', price: '$760', dates: 'Feb 14–17, 2027', days: 4, style: 'dirt-bike', featured: false },
    { slug: 'banteay-srei', image: images.tours.banteaySrei, type: 'Day Tour', title: 'Banteay Srei &\nCountryside Day Tour', price: '$75', dates: 'Daily departures', days: 1, style: 'day', featured: false },
  ]

  const storySummaries = [
    { slug: 'cambodia-travel-guide', img: images.stories[0], tag: 'Travel Guide', title: 'Cambodia Travel Guide: The 4 Iconic Destinations Ranked Among Asia’s Best', excerpt: 'Angkor Wat, Bayon, Ta Prohm and the Tuol Sleng Genocide Museum have been named among Asia’s Top 25 attractions in Tripadvisor’s 2026 Travelers’ Choice Awards. Here is why each one matters.', date: '2025-09-06', read: 7 },
    { slug: 'pagodas-of-siem-reap', img: images.stories[1], tag: 'Culture', title: 'Inside the Pagodas: Daily Life With the Monks of Siem Reap', excerpt: 'Alms rounds, chanting and saffron robes drying in the sun: a morning spent alongside the novice monks of Siem Reap.', date: '2026-02-26', read: 5 },
    { slug: 'phnom-penh-48-hours', img: images.stories[2], tag: 'City Guides', title: '48 Hours in Phnom Penh, From the Royal Palace to the Riverside', excerpt: 'Palaces, markets and riverside sunsets: how to spend two unhurried days in Cambodia’s capital.', date: '2026-02-09', read: 8 },
    { slug: 'remote-ruins', img: images.stories[3], tag: 'Hidden Temples', title: 'Where the Jungle Won: Exploring Remote Ruins Beyond the Crowds', excerpt: 'Beyond the crowds of Angkor, forest-swallowed ruins reward travellers who are willing to venture a little further.', date: '2026-01-21', read: 7 },
    { slug: 'tonle-sap-homestay', img: images.stories[4], tag: 'Community', title: 'A Night on the Water: Homestays of the Tonlé Sap', excerpt: 'Life on the Tonlé Sap rises and falls with the lake. We spent a night with a floating-village family to see it up close.', date: '2026-01-04', read: 6 },
    { slug: 'replanting-the-cardamoms', img: images.stories[5], tag: 'Conservation', title: 'Replanting the Cardamoms, One Seedling at a Time', excerpt: 'Meet the rangers and village volunteers restoring one of Southeast Asia’s last great rainforests.', date: '2025-12-15', read: 5 },
  ]

  const documents = [
    { type: 'homepage', slug: 'home', sort: 0, data: DEFAULT_HOMEPAGE },
    { type: 'about', slug: 'home', sort: 0, data: DEFAULT_ABOUT },
    { type: 'ethical', slug: 'home', sort: 0, data: DEFAULT_ETHICAL },
    { type: 'pages', slug: 'contact', sort: 0, data: DEFAULT_CONTACT },
    ...defaultTours.map((tour, i) => ({ type: 'tours', slug: tour.slug, sort: i, data: tour })),
    ...regions.map((region, i) => ({ type: 'regions', slug: region.slug, sort: i, data: region })),
    ...storySummaries.map((story, i) => ({
      type: 'stories',
      slug: story.slug,
      sort: i,
      data: { ...story, ...(blogPosts[story.slug] ?? {}) },
    })),
    ...reviews.map((review, i) => ({
      type: 'reviews',
      slug: slugify(review.name) || `review-${i + 1}`,
      sort: i,
      data: { slug: slugify(review.name) || `review-${i + 1}`, ...review },
    })),
    ...faqs.map((item, i) => ({
      type: 'faq',
      slug: slugify(item.q) || `faq-${i + 1}`,
      sort: i,
      data: { slug: slugify(item.q) || `faq-${i + 1}`, question: item.q, answer: item.a },
    })),
    { type: 'legal', slug: 'privacy', sort: 0, data: flattenLegal(privacy, 'privacy') },
    { type: 'legal', slug: 'terms', sort: 1, data: flattenLegal(terms, 'terms') },
  ]

  const payload = JSON.stringify({ exportedAt: new Date().toISOString(), documents }, null, 2)
  fs.mkdirSync(path.join(root, 'public'), { recursive: true })
  fs.mkdirSync(path.join(root, 'server/seed'), { recursive: true })
  fs.writeFileSync(path.join(root, 'public/content-seed.json'), payload)
  fs.writeFileSync(path.join(root, 'server/seed/content.json'), payload)
  console.log(`[export-content] wrote ${documents.length} documents to public/content-seed.json and server/seed/content.json`)
} finally {
  await server.close()
}
