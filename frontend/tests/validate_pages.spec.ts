import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:3000';

function getRoutes(dir: string, base: string = ''): string[] {
  const routes: string[] = [];
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // Skip route groups (e.g., (district))
      if (item.startsWith('(') && item.endsWith(')')) {
        routes.push(...getRoutes(fullPath, base));
      } else if (item.startsWith('[') && item.endsWith(']')) {
        // Skip dynamic routes for now or handle specifically
        if (item === '[slug]') routes.push(`${base}/visakhapatnam`);
        if (item === '[id]') routes.push(`${base}/1`);
      } else {
        routes.push(...getRoutes(fullPath, `${base}/${item}`));
      }
    } else if (item === 'page.tsx') {
      routes.push(base === '' ? '/' : base);
    }
  }
  return Array.from(new Set(routes));
}

test('validate all pages in the app directory', async ({ page }) => {
  const appDir = path.join(__dirname, '../app');
  const allRoutes = getRoutes(appDir);
  console.log(`Found ${allRoutes.length} routes to validate.`);

  const brokenLinks: string[] = [];
  
  // Process in batches
  const BATCH_SIZE = 5;
  for (let i = 0; i < allRoutes.length; i += BATCH_SIZE) {
    const batch = allRoutes.slice(i, i + BATCH_SIZE);
    console.log(`Checking batch ${Math.floor(i / BATCH_SIZE) + 1}...`);
    
    await Promise.all(batch.map(async (route) => {
      const url = `${BASE_URL}${route}`;
      try {
        const response = await page.request.get(url);
        if (response.status() !== 200) {
          brokenLinks.push(`${url} (Status: ${response.status()})`);
        }
      } catch (e: any) {
        brokenLinks.push(`${url} (Error: ${e.message})`);
      }
    }));
  }

  if (brokenLinks.length > 0) {
    console.error('Broken pages found:');
    brokenLinks.forEach(l => console.error(l));
  } else {
    console.log('All pages validated successfully.');
  }

  expect(brokenLinks).toHaveLength(0);
});
