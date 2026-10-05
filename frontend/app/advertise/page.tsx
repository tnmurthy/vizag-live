import type { Metadata } from 'next';
import CivicCard from '@/components/ui/CivicCard';
import AdvertiseForm from './AdvertiseForm';

// Sponsorship slots and an enquiry form. Enquiries are stored privately in
// vizag.ad_enquiries. No audience figures are claimed here: they are shared
// on request from the site's analytics.

export const metadata: Metadata = {
  title: { absolute: 'Advertise on Vizag.live' },
  description: 'Reach Visakhapatnam residents who check Vizag.live for rates, weather, transport and local news. Sponsor a banner, sidebar card or area page.',
  alternates: { canonical: 'https://www.vizag.live/advertise' },
};

const SLOT_DETAILS = [
  { key: 'top_banner', title: 'Top banner', where: 'One line above every page on desktop.' },
  { key: 'sidebar', title: 'Sidebar card', where: 'Beside the home page feed and market rates.' },
  { key: 'area_spotlight', title: 'Area page spotlight', where: 'On the page for the locality you serve, e.g. Gajuwaka or MVP Colony.' },
];

export default function AdvertisePage() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 dark:text-white">Advertise on Vizag.live</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-3 max-w-2xl">
          People across Visakhapatnam use this site to check market rates, weather, transport and local news.
          Put your business in front of them, in the area you serve.
        </p>
      </header>

      <section aria-labelledby="slots" className="grid gap-4 md:grid-cols-3">
        <h2 id="slots" className="sr-only">Available slots</h2>
        {SLOT_DETAILS.map((slot) => (
          <CivicCard key={slot.key} animateIn={false}>
            <h3 className="font-bold text-slate-900 dark:text-white">{slot.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{slot.where}</p>
          </CivicCard>
        ))}
      </section>

      <CivicCard animateIn={false}>
        <h2 className="font-bold text-base text-slate-900 dark:text-white mb-2">How sponsorship works here</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400">
          <li>Every paid placement is labelled <strong className="text-slate-900 dark:text-white">Sponsored</strong>.</li>
          <li>We share current visitor figures for the pages you are interested in before you pay.</li>
          <li>No ads on emergency pages, and no ads made to look like government notices.</li>
        </ul>
      </CivicCard>

      <CivicCard animateIn={false} size="expanded">
        <h2 id="enquiry" className="text-xl font-bold text-slate-900 dark:text-white">Send an enquiry</h2>
        <AdvertiseForm />
      </CivicCard>
    </div>
  );
}
