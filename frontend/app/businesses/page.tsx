import OfficialSourcePage, { type SourceLink } from '@/components/OfficialSourcePage';

// Listed two businesses with made-up phone numbers (+91 99999 11111 / 22222). (VL-TL44)
const SOURCES: SourceLink[] = [
  { name: "List or promote your business", href: "/advertise", what: "Send us your details and we will get back to you." },
];

export default function BusinessesPage() {
  return (
    <OfficialSourcePage
      title="Local Businesses"
      intro="We don't have a business directory yet. Local businesses can ask to be listed or to sponsor a page."
      sources={SOURCES}
    />
  );
}
