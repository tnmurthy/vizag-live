#!/usr/bin/env node

/**
 * Vizag.live Fast SEO Audit Agent (Node.js ESM)
 * Runs natively in frontend CI/CD environments without python dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.SEO_TARGET_URL || 'https://www.vizag.live';

const ROUTES = [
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
];

async function checkUrl(route) {
  const url = `${BASE_URL}${route}`;
  const start = Date.now();
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'VizagLiveSEOBot/1.0 (+https://www.vizag.live/llms.txt)',
      },
    });
    const duration = Date.now() - start;
    const text = await res.text();

    const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch = text.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
    const jsonLdMatch = text.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);

    return {
      route: route || '/',
      status: res.status,
      durationMs: duration,
      title: titleMatch ? titleMatch[1].trim() : null,
      hasDescription: !!descMatch,
      jsonLdCount: jsonLdMatch ? jsonLdMatch.length : 0,
      ok: res.status === 200,
    };
  } catch (err) {
    return {
      route: route || '/',
      status: 0,
      durationMs: Date.now() - start,
      error: err.message,
      ok: false,
    };
  }
}

async function run() {
  console.log(`Starting SEO Audit on ${BASE_URL}...`);
  const results = [];

  for (const route of ROUTES) {
    const res = await checkUrl(route);
    results.push(res);
    console.log(`[${res.ok ? 'OK' : 'ERR'}] ${res.route} (${res.status}) - ${res.durationMs}ms`);
  }

  const outputDir = path.resolve(__dirname, '../public/data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    totalRoutes: ROUTES.length,
    passed: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    routes: results,
  };

  fs.writeFileSync(path.join(outputDir, 'seo_report.json'), JSON.stringify(report, null, 2));
  console.log(`Report generated successfully at frontend/public/data/seo_report.json`);
}

run().catch(console.error);
