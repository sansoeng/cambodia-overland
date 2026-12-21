import { images } from './siteImages'

export const DEFAULT_HOMEPAGE = {
  slug: 'home',
  title: 'Cambodia Overland — Home',
  heroLine1: 'Explore Cambodia,',
  heroLine2: 'beyond the ordinary',
  heroDescription:
    'From jungles and rugged dirt trails to ancient wonders temples, through unforgettable dirt bike path adventures all over Cambodia.',
  heroCta: 'Explore tour packages',
  heroPoster: images.hero,
  heroVideoPreview: images.heroVideo.preview,
  heroVideoFull: images.heroVideo.full,
  aboutEyebrow: 'About us',
  aboutStatement:
    'Proudly locally owned, Cambodia Overland Travel offers carefully crafted adventures off the beaten path, shaped around you.',
  aboutCta: 'About Us',
  toursEyebrow: 'Tourpackage',
  toursHeading: 'A travel tour.\nbut a living story.',
  toursCta: 'View all tour packages',
  communityEyebrow: 'Community & Conservation',
  communityHeading: 'Travel That\nGives Back',
  purposeStatement:
    "Our purpose extends beyond the temples – it's about people. We work hand-in-hand with village families, local guides and community-based tourism partners across Cambodia to create lasting social and economic impact.",
  purposeCta: 'Travel with integrity',
  storiesEyebrow: 'Journal',
  storiesHeading: 'Stories from the road',
  planTitle: 'Plan a trip',
  planIntro:
    'Our Siem Reap–based travel specialists craft every journey with care, shaping seamless experiences from the first conversation to your return home.',
  planCover: images.planCover,
  planVideo: images.planVideo.preview,
  customEyebrow: 'Sample private journey',
  customHeading: 'Cambodia Discovery,\nmade yours.',
  customIntro:
    'A thoughtfully paced 13-day private journey from Phnom Penh to Siem Reap — rivers, rainforests, rural life and Angkor. Open it to adjust the stops, nights and style, then send us your version for a tailored plan and quote.',
}

export const homeCopy = { ...DEFAULT_HOMEPAGE }

export const DEFAULT_ABOUT = {
  slug: 'home',
  title: 'About Cambodia Overland',
  statement:
    'We are a Cambodian team of guides, drivers and trip planners showing travellers the country we love.',
  heroImage: images.about.hero,
  stats: [
    { value: 12, suffix: '+', label: 'Years guiding travellers across Cambodia' },
    { value: 40, suffix: '', label: 'Local guides, drivers and trip specialists' },
    { value: 25, suffix: '', label: 'Partner villages and family homestays' },
  ],
  values: [
    {
      img: images.about.values[0],
      alt: 'Two children with bicycles on a village road',
      eyebrow: 'What we believe',
      title: 'Local first.',
      text: 'Every guide, driver and host we work with is Cambodian. They lead the way, set the pace and share the stories only locals know.',
    },
    {
      img: images.about.values[1],
      alt: 'Stilt homes and boats along the Tonlé Sap',
      eyebrow: 'What we believe',
      title: 'Travel slowly.',
      text: 'We leave room in every day for long lunches, quiet temples and unplanned conversations, because that is where the best moments happen.',
    },
    {
      img: images.about.values[2],
      alt: 'Rainforest hills of the Cardamom Mountains',
      eyebrow: 'What we believe',
      title: 'Leave it better.',
      text: 'A share of every booking supports village schools, forest protection in the Cardamoms and the families who welcome us into their homes.',
    },
  ],
  team: [
    {
      name: 'Sokha Chan',
      role: 'Founder & lead guide',
      intro:
        'Grew up in a village outside Siem Reap and began guiding at Angkor as a teenager. Twelve years on, he still knows the quietest path to every temple.',
      img: images.about.team[0],
    },
    {
      name: 'Sreymom Kim',
      role: 'Trip specialist',
      intro:
        'Plans every route and answers every message herself. She knows each homestay family by name, and exactly which dishes to ask them for.',
      img: images.about.team[1],
    },
    {
      name: 'Dara Pich',
      role: 'Driver & dirt-bike guide',
      intro:
        'Knows the red-dirt back roads to the Cardamom Mountains better than any map, and keeps every bike and van running perfectly.',
      img: images.about.team[2],
    },
    {
      name: 'Channary Ouk',
      role: 'Community & homestays',
      intro:
        'Works with our partner villages so every visit is fair and welcome, from school mornings to evening meals with host families.',
      img: images.about.team[3],
    },
  ],
}

export const DEFAULT_ETHICAL = {
  slug: 'home',
  title: 'Ethical Tourism',
  heroImage: images.ethical.hero,
  promisesImage: images.ethical.promises,
  commitments: [
    {
      title: 'Fair pay, always',
      text: 'Guides, drivers and homestay hosts are paid fairly and on time, and every tip goes straight to the person who earned it.',
    },
    {
      title: 'Wildlife stays wild',
      text: 'No elephant rides, animal shows or captive wildlife. We only visit sanctuaries and forests that put animals first.',
    },
    {
      title: 'Children are not attractions',
      text: 'We never visit orphanages or schools during lessons, and follow child-safe travel guidance in every community.',
    },
    {
      title: 'A lighter footprint',
      text: 'Small groups, refillable water on every vehicle, locally owned stays and meals that keep money in Cambodian hands.',
    },
  ],
}

export const DEFAULT_CONTACT = {
  slug: 'contact',
  title: 'Contact details',
  email: 'hi@cambodiaoverlandtravel.com',
  phone: '+855 81 254 836',
  whatsapp: 'https://wa.me/447398898675',
  whatsappDisplay: '+44 7398 898675',
  addressLine1: 'No. 24, Sivatha Boulevard',
  addressLine2: 'Svay Dangkum, Siem Reap',
  addressLine3: 'Cambodia',
  hours: 'Mon – Sat, 8:00 – 18:00 (GMT+7)',
  image: images.contact,
}
