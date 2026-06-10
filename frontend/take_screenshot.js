const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 1800 });
  
  console.log('Navigating to http://localhost:3000');
  await page.goto('http://localhost:3000');
  
  try {
    await page.click('button:has-text("Get Started")', { timeout: 5000 });
    await page.click('button:has-text("Complete Setup")', { timeout: 5000 });
    await page.waitForTimeout(2000);
    console.log('Onboarding modal completed');
  } catch (e) {
    console.log('Onboarding modal error or already closed:', e.message);
  }
  
  const screenshotPath = 'C:\\Users\\Sriad\\.gemini\\antigravity\\brain\\ad147ea3-a2c8-4f9d-b167-b844b4d8232d\\scratch\\page_screenshot.png';
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log('Screenshot saved to ' + screenshotPath);
  
  await browser.close();
}

run().catch(console.error);
