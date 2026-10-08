import type { Metadata } from "next";
import DistrictDashboard from "@/components/DistrictDashboard";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const areaName = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return {
    title: `${areaName} News & Local Updates | Vizag.live`,
    description: `Get real-time civic updates, water timings, power alerts, and local news for ${areaName}, Vizag. Pulse-monitored hyper-local intelligence.`,
    openGraph: {
      title: `${areaName} Local Command Center`,
      description: `Live civic dashboard for ${areaName} citizens.`,
      url: `https://www.vizag.live/${slug}`,
      images: [
        {
          url: `https://www.vizag.live/api/og?title=${encodeURIComponent(areaName + ' Civic Command Center')}&subtitle=${encodeURIComponent('Live water timings, power maintenance alerts, and local ward updates')}&tag=${encodeURIComponent('WARD ' + slug.toUpperCase())}&category=${encodeURIComponent('Hyper-Local Portal')}`,
          width: 1200,
          height: 630,
          alt: `${areaName} Local Command Center`,
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: `${areaName} Local Command Center | Vizag.live`,
      description: `Live civic dashboard for ${areaName} citizens.`,
      images: [`https://www.vizag.live/api/og?title=${encodeURIComponent(areaName + ' Civic Command Center')}&subtitle=${encodeURIComponent('Live water timings, power maintenance alerts, and local ward updates')}&tag=${encodeURIComponent('WARD ' + slug.toUpperCase())}`],
    }
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DistrictDashboard slug={slug} />;
}
