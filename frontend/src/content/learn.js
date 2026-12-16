// Public-facing text about vertical farming. Every factual statement here is taken from one of
// the sources below and kept qualitative on purpose: the sources give no single reliable number.

export const sources = [
  {
    id: 'vt',
    cite: 'Doss, M. & South, K. A. (2026). What are Indoor Vertical Farms? (SPES-818NP). Virginia Cooperative Extension, Virginia Tech.',
    url: 'https://www.pubs.ext.vt.edu/SPES/spes-818-what-are-indoor-vertical-farms.html',
  },
  {
    id: 'embo',
    cite: 'Harbinson, J. & Taylor, C. R. (2025). Food for thought: Perspectives on the current state of Vertical Farming. EMBO Reports, 26(16), 3982–3990.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12373847',
  },
]

export const video = {
  id: 'DrK9bm4jujs',
  title: 'CAN-Agri – Vertical Farming. Amazing Modern Farming Technology',
  channel: 'Africa Luxury Travel and Wildlife',
  watchUrl: 'https://www.youtube.com/watch?v=DrK9bm4jujs',
}

export const articles = [
  {
    slug: 'what-is-vertical-farming',
    category: 'The basics',
    image: { src: '/images/verticalfarming00-1600.webp', pos: '30% 50%' },
    title: 'What is vertical farming?',
    summary: 'Growing crops in stacked layers, indoors, with light, humidity and temperature under control.',
    minutes: 3,
    sources: ['vt', 'embo'],
    sections: [
      {
        heading: 'Growing up instead of out',
        paragraphs: [
          'In ordinary farming a crop grows on one level, across a field. In vertical farming the crop grows in stacked layers, so the same floor area holds several levels of plants.',
          'Most vertical farms are indoors. The growers control light, humidity and temperature in the enclosed space, which is why this kind of production is often described as controlled-environment agriculture.',
        ],
      },
      {
        heading: 'What the building can look like',
        paragraphs: [
          'The extension guide from Virginia Tech lists several layouts: stacked racks, vertical towers, vertical walls and A-frame gutters. The most common arrangement in the research literature is independent layers stacked inside a building, usually lit by artificial light alone.',
        ],
      },
      {
        heading: 'Why the word “indoor” matters',
        paragraphs: [
          'Because the plants do not depend on the sun, the weather outside matters less. That is the source of many of the claimed benefits, and also of the main cost: the light has to be paid for.',
        ],
      },
    ],
  },
  {
    slug: 'how-a-vertical-farm-grows-food',
    category: 'The basics',
    image: { src: '/images/login-signup-bg.webp', pos: '50% 60%' },
    title: 'How a vertical farm grows food',
    summary: 'Soilless growing, LED light and recycled water: the three ideas behind most indoor systems.',
    minutes: 4,
    sources: ['vt', 'embo'],
    sections: [
      {
        heading: 'Roots without soil',
        paragraphs: [
          'Many indoor farms use soilless substrates and hydroponics, where the roots take nutrients from water. The Virginia Tech guide names three hydroponic approaches used indoors: nutrient film technique (NFT), ebb-and-flow, and aeroponics, where a fine mist is delivered to the roots. Aquaponics, which combines fish and plants, is used less often.',
        ],
      },
      {
        heading: 'Light from LEDs',
        paragraphs: [
          'When the farm has no window light, the lamps do the work of the sun. LEDs are the standard choice. The 2025 review in EMBO Reports explains that red LEDs near 660 nm are a technical compromise, and that blue light is also needed so the plants stay healthy.',
          'Lighting is often the largest operating cost of an indoor farm, which is why the efficiency of the lamps and the price of electricity decide so much.',
        ],
      },
      {
        heading: 'Water, nutrients and air',
        paragraphs: [
          'The system manages water, nutrients, carbon dioxide and air together. Humidity from the plants has to be removed, and the review notes that the condensate can be routed back into the nutrient solution, which is one reason water use can be very efficient.',
        ],
      },
    ],
  },
  {
    slug: 'benefits-and-limits',
    category: 'Honest view',
    image: { src: '/images/verticalfarming00-1600.webp', pos: '62% 40%' },
    title: 'Benefits and limits, side by side',
    summary: 'What vertical farming may offer, and why many farms struggle to make it pay.',
    minutes: 4,
    sources: ['vt', 'embo'],
    sections: [
      {
        heading: 'Potential benefits',
        paragraphs: [
          'The Virginia Tech guide lists these as potential benefits: year-round local production, shorter transport distances, less use of water and fertilizer, protection from some extreme weather and pests, stable yields, and in some cases more yield per unit of ground area.',
          'The word “potential” matters. The EMBO Reports review presents several of these as claims made by advocates and discusses how well they hold up, so they are not guaranteed results for any single farm.',
        ],
      },
      {
        heading: 'Real limits',
        paragraphs: [
          'Both sources agree on the difficulties. Start-up costs are high. Energy use is high, and lighting is a major share of it. Removing humidity (dehumidification) adds a considerable energy load, and efficiency may drop as a farm grows larger.',
          'Profitability depends on matching the crop to the market. Most commercial vertical farms grow leafy greens, herbs and microgreens; fruiting crops need more light and longer cycles. The 2025 review notes that many vertical farms have gone bankrupt or are struggling to compete.',
        ],
      },
      {
        heading: 'A fair summary',
        paragraphs: [
          'Vertical farming is a useful way to grow certain high-value crops close to where they are eaten, under tight control. It is not a replacement for field agriculture, and its results depend heavily on energy cost, crop choice and good day-to-day management.',
        ],
      },
    ],
  },
  {
    slug: 'what-this-project-keeps-track-of',
    category: 'This project',
    image: { src: '/images/login-signup-bg.webp', pos: '18% 60%' },
    title: 'What Vertical Farming Web keeps track of',
    summary: 'The records behind a planting: batches, growers, towers, cycles and harvests.',
    minutes: 3,
    sources: [],
    sections: [
      {
        heading: 'The six things it records',
        paragraphs: [
          'A crop batch is a lot of seed for one crop, with a unique batch code. A grow tower is a physical tower. A crop family is a category such as leafy greens or herbs. A grower is a person who is assigned to one grow tower and skilled in one or more crop families.',
          'A planting cycle is the dated job for one crop batch and one grower. A harvest record is written afterwards, with the kilograms and quality grade.',
        ],
      },
      {
        heading: 'The rules it enforces',
        paragraphs: [
          'A cycle starts as PLANNED, moves to GROWING, and ends as HARVESTED or FAILED. A cycle can also fail from PLANNED. Harvested and failed cycles never change again.',
          'A planting date cannot be in the past, a grower cannot start two active cycles on the same day, and a harvest record can only be written for a harvested cycle. A cycle that still has harvest records cannot be deleted.',
        ],
      },
      {
        heading: 'Who can do what',
        paragraphs: [
          'Signed-in users see the farm’s records inside the dashboard. Administrators manage everything. Grower accounts can see the records and do the daily production work: planning cycles, moving them through their status and writing harvest records.',
        ],
      },
    ],
  },
  {
    slug: 'following-one-planting-cycle',
    category: 'This project',
    image: { src: '/images/verticalfarming00-1600.webp', pos: '8% 70%' },
    title: 'Following one planting cycle, from batch to harvest',
    summary: 'How a crop batch, a grower and a tower come together, and what is recorded at each step.',
    minutes: 3,
    sources: [],
    sections: [
      {
        heading: 'Before anything is planted',
        paragraphs: [
          'An administrator first records the farm itself: the crop families, the grow towers, and the growers. Each grower can be given a tower and the crop families they are skilled in. Crop batches come next, each with its own batch code.',
        ],
      },
      {
        heading: 'Planning the cycle',
        paragraphs: [
          'A planting cycle joins one crop batch to one grower and has a planting date. The date cannot be in the past, and a new cycle starts with the status planned.',
        ],
      },
      {
        heading: 'Growing, and how it ends',
        paragraphs: [
          'When planting happens, the cycle moves to growing. It then ends as harvested or failed. Both are final, so a finished cycle is never quietly changed afterwards.',
        ],
      },
      {
        heading: 'What is written down at harvest',
        paragraphs: [
          'For a harvested cycle, a harvest record stores the weight in kilograms and a quality grade. A crop batch page then lists every harvest record written for that batch, which gives the batch a history.',
        ],
      },
    ],
  },
]

export const getArticle = (slug) => articles.find((a) => a.slug === slug)

export const categories = [...new Set(articles.map((a) => a.category))]
