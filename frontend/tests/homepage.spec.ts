import { test, expect } from '@playwright/test';

test('homepage loads successfully without crashing', async ({ page }) => {
  // Go to the local development server
  await page.goto('http://localhost:3000');

  // Verify the page title
  await expect(page).toHaveTitle(/Vizag.live/);

  // Check that the Onboarding Modal appears
  const onboardingTitle = page.locator('h2', { hasText: 'Welcome to Vizag' });
  await expect(onboardingTitle).toBeVisible();

  // Complete onboarding
  await page.click('button:has-text("Get Started")', { force: true });
  await page.click('button:has-text("Complete Setup")', { force: true });

  // Wait for the modal to disappear
  await expect(onboardingTitle).not.toBeVisible();

  // Check that key elements of the page are rendered
  await expect(page.locator('main').locator('text=Daily Essentials').first()).toBeVisible();
  await expect(page.locator('main').locator('text=Quick Access').first()).toBeVisible();

  // Ensure no "Failed to fetch" or generic error screens are visible
  const errorElement = page.locator('text=Failed to fetch');
  await expect(errorElement).toHaveCount(0);

});
