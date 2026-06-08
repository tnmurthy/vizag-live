import { test, expect } from '@playwright/test';

test('homepage loads successfully without crashing', async ({ page }) => {
  // Go to the local development server
  await page.goto('http://localhost:3000');

  // Verify the page title
  await expect(page).toHaveTitle(/Telangana.live/);

  // Check that the Onboarding Modal appears
  const onboardingTitle = page.locator('h2', { hasText: 'Welcome to Telangana' });
  await expect(onboardingTitle).toBeVisible();

  // Complete onboarding
  await page.click('button:has-text("Get Started")', { force: true });
  await page.click('button:has-text("Start Exploring")', { force: true });

  // Wait for the modal to disappear
  await expect(onboardingTitle).not.toBeVisible();

  // Check that key elements of the page are rendered
  await expect(page.locator('text=Daily Essentials')).toBeVisible();
  await expect(page.locator('text=Quick Access')).toBeVisible();

  // Ensure no "Failed to fetch" or generic error screens are visible
  const errorElement = page.locator('text=Failed to fetch');
  await expect(errorElement).toHaveCount(0);
});
