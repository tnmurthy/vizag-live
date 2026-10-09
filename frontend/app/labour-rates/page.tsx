import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Showed daily and weekly wages credited to "GVMC & Dept of Labour" that were made up. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "Labour Department, Andhra Pradesh", href: "https://labour.ap.gov.in/", what: "Minimum wage notifications by employment category." },
];

export default function LabourRatesPage() {
  return (
    <OfficialSourcePage
      title="Minimum Wages"
      intro="Minimum wages are notified by the Andhra Pradesh Labour Department. We don't publish our own rates."
      sources={SOURCES}
    />
  );
}
