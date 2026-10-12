import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

const SOURCES: SourceLink[] = [
  {
    name: 'Visakhapatnam Port Authority (VPA)',
    href: 'https://vpt.shipping.gov.in/',
    what: 'Official portal of the Visakhapatnam Port Authority under the Ministry of Ports, Shipping and Waterways, Government of India.',
  },
  {
    name: 'VPA Daily Berthing Programme & Infrastructure',
    href: 'https://vpt.shipping.gov.in/',
    what: 'Official daily berthing schedules, permissible draft limits, and cargo traffic operations.',
  },
  {
    name: 'MarineTraffic (Port of Visakhapatnam AIS Live)',
    href: 'https://www.marinetraffic.com/en/ais/details/ports/1971?name=VISAKHAPATNAM',
    what: 'Live AIS vessel traffic, expected arrivals, departures, and anchorage tracking.',
  },
];

export default function PortPage() {
  return (
    <OfficialSourcePage
      title="Visakhapatnam Port"
      intro="We don't track ship movements. Berthing schedules and cargo operations are published by the Visakhapatnam Port Authority and marine tracking systems."
      sources={SOURCES}
    />
  );
}
