import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Answered any door number with a placeholder owner, dues of Rs 4,800 and an invented payment history. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "GVMC", href: "https://www.gvmc.gov.in/", what: "Greater Visakhapatnam Municipal Corporation services." },
  { name: "CDMA Andhra Pradesh", href: "https://cdma.ap.gov.in/", what: "Property tax search and online payment for urban local bodies." },
];

export default function PropertyTaxPage() {
  return (
    <OfficialSourcePage
      title="Property Tax"
      intro="Look up and pay GVMC property tax on the official portals. We don't hold assessment records."
      sources={SOURCES}
    />
  );
}
