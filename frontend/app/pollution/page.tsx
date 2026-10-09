import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Listed fines against two named companies, credited to "TSPCB / GVMC"; none of it was real. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "Andhra Pradesh Pollution Control Board", href: "https://pcb.ap.gov.in/", what: "Consent orders, directions and notices for industries in Andhra Pradesh." },
  { name: "Central Pollution Control Board", href: "https://cpcb.nic.in/", what: "National air-quality data and directions." },
];

export default function PollutionPage() {
  return (
    <OfficialSourcePage
      title="Pollution Watch"
      intro="We don't publish violation records. Consent orders, closure directions and air-quality data come from the pollution control boards."
      sources={SOURCES}
    />
  );
}
