import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Showed a fixed wind and wave warning telling fishermen not to venture out, every day. (VL-TL45)
const SOURCES: SourceLink[] = [
  { name: "INCOIS ocean state forecast", href: "https://incois.gov.in/", what: "Wave height, tides and high-wave alerts for the Andhra coast." },
  { name: "India Meteorological Department", href: "https://mausam.imd.gov.in/", what: "Cyclone and fishermen warnings." },
];

export default function TidalPage() {
  return (
    <OfficialSourcePage
      title="Sea & Tide Conditions"
      intro="We don't issue sea-state warnings. Fishermen and beachgoers should follow INCOIS and IMD."
      sources={SOURCES}
    />
  );
}
