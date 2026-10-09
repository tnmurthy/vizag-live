import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Listed named corporators, MLAs and the MP with mobile numbers that were made up and may belong to other people. (VL-TL45)
const SOURCES: SourceLink[] = [
  { name: "MyNeta (Association for Democratic Reforms)", href: "https://myneta.info/", what: "Affidavits of every MLA and MP: criminal cases, assets and education." },
  { name: "GVMC", href: "https://www.gvmc.gov.in/", what: "Greater Visakhapatnam Municipal Corporation, including the council." },
];

export default function CouncillorsPage() {
  return (
    <OfficialSourcePage
      title="Councillors & MLAs"
      intro="We don't publish contact details or scorecards for elected representatives. Their declared details are public on MyNeta, and GVMC lists its council."
      sources={SOURCES}
    />
  );
}
