import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Listed drives by organisations that may not exist. (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "Tell us about your drive", href: "/advertise", what: "Free listings for non-profit civic drives." },
];

export default function VolunteersPage() {
  return (
    <OfficialSourcePage
      title="Volunteer in Vizag"
      intro="We don't list volunteer drives yet. Organisations that want to post one can get in touch."
      sources={SOURCES}
    />
  );
}
