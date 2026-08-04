import { test, expect } from '@playwright/test';

test.describe('News Route Regression Tests', () => {
  test('should load dynamic news article page without 404 (BUG-404)', async ({ page }) => {
    // Navigate to a mock article ID
    await page.goto('/news/mock2');

    // Verify it doesn't show the Vercel 404 (handled by Next.js if routing is correct)
    // If it's a 404, Playwright's goto will often throw or we'll see the "Article Not Found" UI 
    // instead of the raw 404 error.
    
    // Check for the "Article Not Found" UI or the actual article content
    // This proves the route is matched and the React component is rendering
    const notFoundHeader = page.locator('h2', { hasText: 'Article Not Found' });
    const articleHeader = page.locator('h1', { hasText: 'IMD issues yellow alert' });
    
    // One of these should be present, but NOT a system 404
    await expect(notFoundHeader.or(articleHeader)).toBeVisible();
  });

  test('React 18 Compatibility: news article page should not crash on load', async ({ page }) => {
    // This test catches regressions where React 19 features (like use()) are re-introduced
    await page.goto('/news/mock1');
    
    // If it crashes, the header won't be visible
    const backLink = page.locator('text=Back to Intelligence Feed');
    await expect(backLink).toBeVisible();
  });
});
