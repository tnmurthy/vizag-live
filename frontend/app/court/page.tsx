import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Listed two cases, one naming a private person, with hearing dates that were made up. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "eCourts Services", href: "https://services.ecourts.gov.in/", what: "Case status, hearing dates and orders for district courts in Visakhapatnam." },
  { name: "High Court of Andhra Pradesh", href: "https://aphc.gov.in/", what: "Case status, cause lists and judgments of the High Court." },
];

export default function CourtPage() {
  return (
    <OfficialSourcePage
      title="Court Cases"
      intro="We don't list court cases. Case status, cause lists and orders are published by the courts themselves."
      sources={SOURCES}
    />
  );
}
