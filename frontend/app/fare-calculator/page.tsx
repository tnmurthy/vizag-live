import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Returned a base fare plus a random amount. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "Transport Department, Andhra Pradesh", href: "https://aptransport.org/", what: "Fare notifications and permits." },
];

export default function FareCalculatorPage() {
  return (
    <OfficialSourcePage
      title="Auto & Cab Fares"
      intro="We don't calculate fares. Meter fares for autos and taxis are notified by the Transport Department."
      sources={SOURCES}
    />
  );
}
