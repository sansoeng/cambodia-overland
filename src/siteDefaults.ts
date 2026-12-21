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
    'Tell us when you’d like to travel and we’ll suggest a sample journey for those months. Open it to see the day-by-day plan, adjust the stops, nights and style, then send it to us for a tailored quote.',
  readyHeading: 'Ready to experience\nCambodia?',
  readyIntro:
    'Tell us when you’d like to travel and we’ll shape a private journey around you — temples, rainforest and coast, at your own pace.',
  readyCta: 'Customise your trip',
}

export const homeCopy = { ...DEFAULT_HOMEPAGE }

export const DEFAULT_ABOUT = {
  slug: 'home',
  title: 'About Cambodia Overland',
  statement:
    'We are a Cambodian team of guides, drivers and trip planners showing travellers the country we love.',
  heroImage: images.about.hero,
  founder: {
    eyebrow: 'Our founder',
    name: 'Lao',
    fullName: 'Hak Lao Chheuy',
    role: 'Founder & lead guide',
    bio: 'Lao grew up in a village near the Thai border, became a licensed Siem Reap tour guide and earned a Chevening Scholarship to study tourism in Bournemouth. He founded Cambodia Overland Travel to share the Cambodia he loves.',
    image: images.about.founder,
  },
  founderMessage: {
    eyebrow: 'A message from founder Lao',
    title: '“Travel with us, and you travel with Cambodia.”',
    text: 'Every trip is planned by locals, travels every route we sell, and gives back to the communities we visit.',
    signature: 'Lao — Founder',
  },
  featuredNews: [
    {
      source: 'Cambodianess',
      title: 'Social Media Trailblazer: Haklao’s digital campaign',
      url: 'https://cambodianess.com/article/social-media-trailblazer-haklaos-digital-campaign-to-showcase-cambodia-to-the-world',
    },
    {
      source: 'Good Morning Cambodia',
      title: 'Podcast: a tour guide’s Cambodia beyond Angkor Wat',
      url: 'https://gmcambodia.com/podcast-hub/haklao-chheuy/',
    },
    {
      source: 'Bournemouth University',
      title: 'From Angkor Wat to Bournemouth: a Chevening scholar’s story',
      url: 'https://microsites.bournemouth.ac.uk/student-blog/2022/04/14/from-angkor-wat-to-bournemouth-a-chevening-scholars-story/',
    },
  ],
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
      name: 'Seyha',
      role: 'Group leader & dirt bike operations specialist',
      intro:
        'Leads our group adventures and keeps our dirt bike fleet and routes running smoothly, from trail planning to day-to-day operations.',
      img: images.about.team[0],
    },
    {
      name: 'Borith',
      role: 'Group leader',
      intro:
        'Leads travellers across Cambodia’s temples, countryside and communities, making sure every journey runs smoothly from start to finish.',
      img: '',
    },
    {
      name: 'JoJo',
      role: 'IT specialist',
      intro:
        'Looks after our website, booking systems and digital tools so travellers can plan and book their Cambodia adventure with ease.',
      img: '',
    },
    {
      name: 'Driver',
      role: 'Local driver',
      intro:
        'Gets our travellers safely from airports, towns and trailheads to the places in between — and always knows the best roadside stop for lunch.',
      img: '',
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
