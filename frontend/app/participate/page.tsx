import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Showed petitions with invented authors, residents associations and signature counts. (VL-TL45)
const SOURCES: SourceLink[] = [
  { name: "Report a civic issue", href: "/report", what: "Potholes, garbage, water and streetlight problems." },
];

export default function ParticipatePage() {
  return (
    <OfficialSourcePage
      title="Participate"
      intro="We don't host petitions yet. To raise a civic problem, report it and we will pass it on."
      sources={SOURCES}
    />
  );
}
