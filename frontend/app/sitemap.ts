import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.vizag.live';
  
  const staticRoutes = [
    '',
    '/news',
    '/jobs',
    '/tech-pulse',
    '/sos',
    '/market-rates',
    '/farmers',
    '/schemes',
    '/water',
    '/power',
    '/transport',
    '/panchang',
    '/public-works',
    '/ai-assistant',
    '/report',
    '/visakhapatnam',
    '/aqi',
    '/beach-safety',
    '/budget',
    '/bus-tracker',
    '/businesses',
    '/certificates',
    '/councillors',
    '/court',
    '/fare-calculator',
    '/hospitals',
    '/labour-rates',
    '/noc',
    '/notices',
    '/participate',
    '/pharmacy',
    '/pollution',
    '/port',
    '/property-tax',
    '/representatives',
    '/rti',
    '/tenders',
    '/tidal',
    '/tourism',
    '/traffic',
    '/volunteers',
    '/water-bill',
    '/water-quality',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  return [...staticRoutes];
}
