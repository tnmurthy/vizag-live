import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Showed four vessels with berths and ETAs that were made up. (VL-TL44)
const SOURCES: SourceLink[] = [];

export default function PortPage() {
  return (
    <OfficialSourcePage
      title="Visakhapatnam Port"
      intro="We don't track ship movements. Berthing and vessel schedules are published by the Visakhapatnam Port Authority."
      sources={SOURCES}
    />
  );
}
