import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Showed projects with budgets, spend and progress that were made up. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "GVMC", href: "https://www.gvmc.gov.in/", what: "Works, tenders and project notices." },
];

export default function PublicWorksPage() {
  return (
    <OfficialSourcePage
      title="Public Works"
      intro="We don't track public works projects. GVMC publishes works and tenders."
      sources={SOURCES}
    />
  );
}
