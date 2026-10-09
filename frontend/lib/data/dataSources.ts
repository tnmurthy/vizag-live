// Where every live figure on vizag.live comes from. Keep this in step with
// backend/main_ingestion.py, backend/scripts and .github/workflows: a dataset
// is listed only if the site shows it, and the notes say when it doesn't.

export interface DataSource {
  dataset: string;
  source: string;
  sourceUrl?: string;
  refresh: string;
  notes: string;
}

export const DATA_SOURCES: DataSource[] = [
  {
    dataset: 'News headlines',
    source: 'The Hindu (Visakhapatnam), Times of India, New Indian Express and The Hans India RSS feeds',
    refresh: 'Twice a day',
    notes: 'We show the headline and link to the publisher; an AI model sorts stories by topic.',
  },
  {
    dataset: 'Official alerts',
    source: 'NDMA SACHET (IMD, CWC and AP State Disaster Management Authority)',
    sourceUrl: 'https://sachet.ndma.gov.in/',
    refresh: 'Every 30 minutes',
    notes: 'Shown as issued, until the issuer\'s own end time. The banner shows nothing when no alert is active.',
  },
  {
    dataset: 'Rainfall',
    source: 'AP Development Planning Society real-time rainfall',
    sourceUrl: 'http://desweather.ap.gov.in/',
    refresh: 'Twice a day',
    notes: '24-hour rainfall at stations in and around Visakhapatnam.',
  },
  {
    dataset: 'Power outages',
    source: 'APEPDCL (Eastern Power Distribution Company)',
    sourceUrl: 'https://www.apeasternpower.com/',
    refresh: 'Twice a day',
    notes: 'Shown only when APEPDCL publishes planned outages.',
  },
  {
    dataset: 'Mandi prices and MSPs',
    source: 'Agmarknet (Directorate of Marketing & Inspection, Ministry of Agriculture)',
    sourceUrl: 'https://agmarknet.gov.in/',
    refresh: 'Twice a day',
    notes: 'Andhra Pradesh wholesale averages per quintal over the last three days (Visakhapatnam-area markets report too few sales to quote). The market price of an MSP crop is shown only when at least 5 tonnes were traded. If a fetch fails, the last snapshot stays with its date, and nothing is shown once it is a week old.',
  },
  {
    dataset: 'Tenders',
    source: 'AP eProcurement',
    sourceUrl: 'https://tender.ap.gov.in/',
    refresh: 'Twice a day',
    notes: 'Open tenders for Visakhapatnam departments.',
  },
  {
    dataset: 'Schools',
    source: 'School report cards on data.gov.in',
    sourceUrl: 'https://data.gov.in/',
    refresh: 'Twice a day',
    notes: 'As published; check admissions with the school.',
  },
  {
    dataset: 'Tech and AI pulse',
    source: 'Hacker News, Hugging Face, OpenRouter model pricing, Google News',
    refresh: 'Three times a day',
    notes: 'Headlines link to the original posts.',
  },
  {
    dataset: 'Gold, fuel, traffic, bus arrivals, panchang',
    source: 'Not published yet',
    refresh: '—',
    notes: 'No reliable source is connected, so these pages show nothing rather than an estimate.',
  },
];

export const CORRECTIONS: { date: string; what: string }[] = [
  { date: '2026-10-02', what: 'Beach flags, hospital stock, AQI, traffic and daily gold and fuel prices were derived from a hash of the date, not read from any source. Removed on 2 and 4 October.' },
  { date: '2026-10-09', what: 'Court cases, pollution fines, ship movements, property-tax and water-bill lookups, jobs and layoff reports, invented SOS numbers, a daily flood warning, made-up news, and fare, wage and budget figures were shown as real. All removed (VL-TL44).' },
  { date: '2026-10-09', what: 'Bus arrivals, landmark crowd levels, MeeSeva centres, job matches, a simulated budget, a fixed daily panchang, councillors\' phone numbers, petitions and a daily fishermen warning were invented. All removed (VL-TL45).' },
];
