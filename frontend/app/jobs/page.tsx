import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Showed invented tech news, hiring figures, salary trends and layoffs at named companies (credited to press rooms and SEC filings), a canned "AI assistant" and a pretend admin panel. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "National Career Service", href: "https://www.ncs.gov.in/", what: "Government of India job portal, with openings in Andhra Pradesh." },
];

export default function JobsPage() {
  return (
    <OfficialSourcePage
      title="Jobs in Visakhapatnam"
      intro="Search government and private openings on the National Career Service portal. We don't run a job board."
      sources={SOURCES}
    />
  );
}
