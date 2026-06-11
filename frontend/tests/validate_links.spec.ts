import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

async function getInternalLinks(page: any) {
  return await page.locator('a').evaluateAll((links, origin) => 
    links.map(link => (link as HTMLAnchorElement).href)
      .filter(href => href.startsWith(origin) && !href.includes('#')),
    BASE_URL
  );
}

test('validate all unique internal links on the site', async ({ page }) => {
  // 1. Collect all unique links from Homepage
  await page.goto(BASE_URL);

  // Complete onboarding
  const onboardingTitle = page.locator('h2', { hasText: 'Welcome to Vizag' });
  if (await onboardingTitle.isVisible()) {
    await page.click('button:has-text("Get Started")', { force: true });
    await page.click('button:has-text("Complete Setup")', { force: true });
    await expect(onboardingTitle).not.toBeVisible();
  }

  const homepageLinks = await getInternalLinks(page);
  
  // 2. Collect all unique links from /visakhapatnam
  await page.goto(`${BASE_URL}/visakhapatnam`);
  const vizagLinks = await getInternalLinks(page);

  const allLinks = new Set([...homepageLinks, ...vizagLinks]);
  console.log(`Found ${allLinks.size} unique internal links to validate.`);

  // 3. Validate in parallel
  const brokenLinks: string[] = [];
  const linkArray = Array.from(allLinks);
  
  // Process in batches to avoid overwhelming the dev server
  const BATCH_SIZE = 5;
  for (let i = 0; i < linkArray.length; i += BATCH_SIZE) {
    const batch = linkArray.slice(i, i + BATCH_SIZE);
    console.log(`Checking batch ${Math.floor(i / BATCH_SIZE) + 1}...`);
    
    await Promise.all(batch.map(async (link) => {
      try {
        const response = await page.request.get(link);
        if (response.status() !== 200) {
          brokenLinks.push(`${link} (Status: ${response.status()})`);
        }
      } catch (e: any) {
        brokenLinks.push(`${link} (Error: ${e.message})`);
      }
    }));
  }

  if (brokenLinks.length > 0) {
    console.error('Broken links found:');
    brokenLinks.forEach(l => console.error(l));
  } else {
    console.log('All links validated successfully.');
  }

  expect(brokenLinks).toHaveLength(0);
});
