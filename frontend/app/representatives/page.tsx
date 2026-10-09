import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Fell back to an MP and MLA with invented Twitter handles and email addresses. (VL-TL45)
const SOURCES: SourceLink[] = [
  { name: "MyNeta (Association for Democratic Reforms)", href: "https://myneta.info/", what: "Affidavits of every MLA and MP." },
  { name: "Election Commission of India: results", href: "https://results.eci.gov.in/", what: "Official constituency-wise results." },
];

export default function RepresentativesPage() {
  return (
    <OfficialSourcePage
      title="Your Representatives"
      intro="We don't publish representatives' contact details yet. Declared details and election results come from these official records."
      sources={SOURCES}
    />
  );
}
