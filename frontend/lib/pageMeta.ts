import type { Metadata } from 'next';

// Title and description per route, so each page is listed in search under
// its own name instead of the site-wide default. Descriptions say what the
// page offers, without promising live data a page may not have.
const PAGES = {
  'ai-assistant': ['AI Assistant', 'Ask questions about Visakhapatnam civic services, schemes and local information.'],
  aqi: ['Air Quality (AQI) in Visakhapatnam', 'Air quality readings for Visakhapatnam and what the AQI levels mean for your health.'],
  'beach-safety': ['Beach Safety in Vizag', 'Safety guidance for RK Beach, Rushikonda and other Visakhapatnam beaches.'],
  budget: ['GVMC Ward Budget', 'How Greater Visakhapatnam Municipal Corporation budgets are allocated across wards.'],
  'bus-tracker': ['Vizag Bus Routes', 'APSRTC city bus routes in Visakhapatnam, with route numbers and where to check official timetables and fares.'],
  businesses: ['Local Businesses in Vizag', 'Directory of local businesses and services in Visakhapatnam.'],
  certificates: ['Certificates in Visakhapatnam', 'How to apply for birth, death, caste, income and other certificates in Visakhapatnam.'],
  councillors: ['Councillors & MLAs: Visakhapatnam', 'Where to find official details of GVMC councillors, MLAs and MPs for Visakhapatnam.'],
  court: ['Court Cases', 'Civic court cases and legal updates relevant to Visakhapatnam.'],
  'fare-calculator': ['Auto & Cab Fares: Visakhapatnam', 'Where to find notified auto-rickshaw and taxi fares for Visakhapatnam.'],
  farmers: ['Farmers Portal: Visakhapatnam', 'Mandi prices, schemes and farming resources for farmers in Visakhapatnam district.'],
  hospitals: ['Hospitals in Visakhapatnam', 'Government and private hospitals in Visakhapatnam, with blood bank links.'],
  jobs: ['Jobs in Visakhapatnam', 'Government and private job openings and career resources for Visakhapatnam.'],
  'labour-rates': ['Minimum Wages: Andhra Pradesh', 'Where to find the minimum wages notified by the Andhra Pradesh Labour Department.'],
  'market-rates': ['Mandi Prices in Andhra Pradesh', 'Wholesale prices for onion, tomato, dals, grains and cotton in Andhra Pradesh markets, with MSPs, from Agmarknet.'],
  news: ['Visakhapatnam News', 'Local civic news from Visakhapatnam, gathered from verified sources.'],
  noc: ['Data Source Status', 'Health of the data feeds behind Vizag.live: what updated and when.'],
  notices: ['Official Alerts for Visakhapatnam', 'IMD, CWC and AP SDMA disaster and weather alerts for Visakhapatnam from NDMA SACHET.'],
  panchang: ["Today's Panchang: Visakhapatnam", 'Daily Telugu panchang for Visakhapatnam: tithi, nakshatra, sunrise and sunset.'],
  participate: ['Take Part: Visakhapatnam', 'Ways to raise civic problems in Visakhapatnam: report issues, join polls and reach the right GVMC office.'],
  pharmacy: ['Pharmacy Finder', 'Find pharmacies in Visakhapatnam, including medical shops near you and where to check opening hours.'],
  pollution: ['Pollution Watch: Visakhapatnam', 'Industrial and environmental pollution information for Visakhapatnam.'],
  port: ['Visakhapatnam Port', 'Visakhapatnam Port information and maritime updates.'],
  power: ['Power Supply in Visakhapatnam', 'APEPDCL power supply updates, tariffs and outage information for Visakhapatnam.'],
  'property-tax': ['GVMC Property Tax', 'How to check and pay GVMC property tax in Visakhapatnam.'],
  'public-works': ['Public Works', 'Public works and infrastructure projects in Visakhapatnam.'],
  report: ['Report a Civic Issue', 'Report potholes, garbage, water and streetlight problems in Visakhapatnam.'],
  representatives: ['Your Representatives', 'MLAs, MPs and corporators for Visakhapatnam constituencies.'],
  rti: ['RTI Assistant', 'How to file a Right to Information request in Andhra Pradesh.'],
  schemes: ['Government Schemes Finder', 'Central and Andhra Pradesh government schemes you may be eligible for.'],
  schools: ['Schools in Visakhapatnam', 'Schools in Visakhapatnam district: government and private schools and where to find official details.'],
  sos: ['Emergency Numbers: Visakhapatnam', 'Police, ambulance, fire, women and disaster helplines for Visakhapatnam.'],
  tenders: ['GVMC & Government Tenders', 'Open government and GVMC tenders in Visakhapatnam, with links to the official tender portals.'],
  tidal: ['Sea & Tide Conditions: Visakhapatnam', 'Where to find official tide, wave and fishermen warnings for the Visakhapatnam coast.'],
  tourism: ['Visakhapatnam Tourism', 'Places to visit in and around Vizag: beaches, Araku, Kailasagiri, Borra Caves and more.'],
  traffic: ['Traffic & Roads: Vizag', 'Traffic and road information for Visakhapatnam, including police advisories and road works.'],
  transport: ['Vizag Transport', 'Buses, trains and transport options in Visakhapatnam.'],
  volunteers: ['Volunteer in Vizag', 'Volunteer opportunities in Visakhapatnam: find civic, community and environmental causes to support.'],
  water: ['Water Supply Schedule: Vizag', 'GVMC water supply timings and updates for Visakhapatnam.'],
  sources: ['Data Sources', 'Where every live figure on Vizag.live comes from, how often it updates, and our corrections.'],
  'water-bill': ['GVMC Water Bill', 'How to check and pay your GVMC water bill online, with links to the official payment portal.'],
  'water-quality': ['Water Quality: Visakhapatnam', 'Drinking water quality information for Visakhapatnam.'],
} as const satisfies Record<string, readonly [string, string]>;

export const OG_IMAGE = { url: 'https://www.vizag.live/og-image.png', width: 1200, height: 630, alt: 'Vizag.live: Visakhapatnam at a glance' };

export type PageKey = keyof typeof PAGES;

export function pageMeta(key: PageKey): Metadata {
  const [title, description] = PAGES[key];
  const url = `https://www.vizag.live/${key}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // Child openGraph replaces the root's, so the share image is repeated here.
    openGraph: { title: `${title} | Vizag.live`, description, url, siteName: 'Vizag.live', type: 'website', images: [OG_IMAGE] },
  };
}

export const PAGE_KEYS = Object.keys(PAGES) as PageKey[];
