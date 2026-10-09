import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Answered any consumer number with a bill of Rs 750. (VL-TL45)
const SOURCES: SourceLink[] = [
  { name: "GVMC", href: "https://www.gvmc.gov.in/", what: "Water charges, connections and online payment." },
];

export default function WaterBillPage() {
  return (
    <OfficialSourcePage
      title="Water Bill"
      intro="Look up and pay your GVMC water charges on the corporation's site. We don't hold billing records."
      sources={SOURCES}
    />
  );
}
