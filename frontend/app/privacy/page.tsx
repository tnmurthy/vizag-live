import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | Vizag.live',
  description: 'What Vizag.live collects, why, and the third parties (Google Analytics, Google AdSense, Vercel) involved.',
  alternates: { canonical: 'https://www.vizag.live/privacy' },
};

const UPDATED = '5 October 2026';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="text-sm text-slate-500 mt-2">Last updated: {UPDATED}</p>
      </header>

      <Section title="What we collect">
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Usage data.</strong> Pages visited, device and browser type, and approximate location, through Vercel Web Analytics (no cookies) and Google Analytics (uses cookies).</li>
          <li><strong>Preferences on your device.</strong> Your chosen area, language and theme are kept in your browser&apos;s local storage and are not sent to us.</li>
          <li><strong>Advertising enquiries.</strong> If you use the form on <Link href="/advertise" className="underline">/advertise</Link>, we store your name, business, contact details and message so we can reply.</li>
        </ul>
      </Section>

      <Section title="Advertising (Google AdSense)">
        <p>We show ads served by Google AdSense. Google and its partners use cookies to serve ads based on your visits to this and other websites.</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>You can turn off personalised ads in <a href="https://adssettings.google.com" className="underline" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>.</li>
          <li>Google explains how it uses this data at <a href="https://policies.google.com/technologies/partner-sites" className="underline" rel="noopener noreferrer" target="_blank">policies.google.com/technologies/partner-sites</a>.</li>
          <li>We do not show ads on emergency pages, and paid placements from local businesses are always labelled <strong>Sponsored</strong>.</li>
        </ul>
      </Section>

      <Section title="How we use it">
        <p>To run and improve the site, to understand which pages are useful, to show ads that pay for the service, and to answer enquiries. We do not sell personal data.</p>
      </Section>

      <Section title="Where it is stored">
        <p>The site is hosted on Vercel. Enquiries are stored in Supabase (Mumbai region) and are readable only by the site operator.</p>
      </Section>

      <Section title="Contact">
        <p>For privacy questions or to have an enquiry deleted, use the form on <Link href="/advertise" className="underline">/advertise</Link> and choose &ldquo;Something else&rdquo;.</p>
      </Section>
    </article>
  );
}
