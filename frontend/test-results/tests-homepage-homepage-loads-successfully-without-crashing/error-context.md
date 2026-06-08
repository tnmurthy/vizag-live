# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\homepage.spec.ts >> homepage loads successfully without crashing
- Location: tests\homepage.spec.ts:3:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button:has-text("Start Exploring")')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e4]:
    - generic [ref=e5]: 🔔
    - generic [ref=e6]:
      - heading "Enable Ward Alerts" [level=3] [ref=e7]
      - paragraph [ref=e8]: Get instant notifications for water arrival and safety alerts in your area.
    - button "Subscribe Now" [ref=e9]
  - generic [ref=e11]:
    - generic [ref=e12]:
      - generic [ref=e13]:
        - text: 🏛️
        - img [ref=e15]
      - heading "Welcome to Telangana" [level=2] [ref=e18]
      - paragraph [ref=e19]: The next-generation civic portal
    - generic [ref=e21]:
      - generic [ref=e22]:
        - img [ref=e24]
        - generic [ref=e27]:
          - heading "Hyperlocal Data" [level=3] [ref=e28]
          - paragraph [ref=e29]: Live updates on water, power, and transport for your exact district.
      - generic [ref=e30]:
        - img [ref=e32]
        - generic [ref=e35]:
          - heading "AI-Verified News" [level=3] [ref=e36]
          - paragraph [ref=e37]: A clean, verified civic intelligence feed with no clickbait.
      - button "Get Started" [ref=e38]
  - banner [ref=e39]:
    - generic [ref=e40]:
      - link "TLTELANGANA.LIVE" [ref=e41] [cursor=pointer]:
        - /url: /
      - navigation [ref=e42]:
        - link "Intelligence" [ref=e43] [cursor=pointer]:
          - /url: /news
        - link "Daily Life" [ref=e44] [cursor=pointer]:
          - /url: /water
        - link "Civic Action" [ref=e45] [cursor=pointer]:
          - /url: /schemes
        - link "My Area" [ref=e46] [cursor=pointer]:
          - /url: /district
    - generic [ref=e47]:
      - generic [ref=e48]:
        - textbox "Search..." [ref=e49]
        - img [ref=e50]
      - button "Toggle theme" [ref=e53]:
        - img [ref=e54]
      - generic [ref=e56]:
        - button "EnglishEN" [ref=e57]
        - button "తెలుగుతె" [ref=e58]
        - button "اردواردو" [ref=e59]
  - main [ref=e60]:
    - generic [ref=e61]:
      - generic [ref=e62]:
        - paragraph [ref=e64]: "Now Viewing: Telangana (State)"
        - button "Select Your Area" [ref=e65]:
          - img [ref=e66]
          - text: Select Your Area
      - generic [ref=e69]:
        - generic [ref=e70]:
          - img [ref=e72]
          - generic [ref=e74]:
            - heading "Good afternoon, Telangana" [level=2] [ref=e75]
            - paragraph [ref=e76]:
              - img [ref=e77]
              - text: Live Environment Pulse
        - generic [ref=e80]:
          - generic [ref=e81]:
            - img [ref=e82]
            - generic [ref=e88]: 34°C
            - text: Partly Cloudy
          - generic [ref=e89]:
            - img [ref=e90]
            - generic [ref=e94]: AQI142
            - text: Moderate
      - generic [ref=e95]:
        - heading "District Updates" [level=3] [ref=e96]
        - generic [ref=e97]:
          - generic [ref=e98]:
            - img "Hyderabad" [ref=e99]
            - text: Hyderabad
          - generic [ref=e100]:
            - img "Warangal" [ref=e101]
            - text: Warangal
          - generic [ref=e102]:
            - img "Karimnagar" [ref=e103]
            - text: Karimnagar
          - generic [ref=e104]:
            - img "Nizamabad" [ref=e105]
            - text: Nizamabad
          - generic [ref=e106]:
            - img "Khammam" [ref=e107]
            - text: Khammam
        - generic [ref=e108]:
          - button [ref=e110]:
            - img [ref=e111]
          - generic [ref=e114]:
            - generic [ref=e115]: Khammam Update
            - heading "New Metro Line Extension Approved" [level=2] [ref=e116]
            - paragraph [ref=e117]: The cabinet has approved the 12km extension connecting major IT corridors to the existing network.
            - button "Read Full Story" [ref=e118]:
              - img [ref=e119]
              - text: Read Full Story
      - generic [ref=e124]:
        - generic [ref=e125]:
          - img [ref=e127]
          - generic [ref=e129]:
            - generic [ref=e130]: criticalTelangana
            - paragraph [ref=e131]: "HEAVY RAIN WARNING: Flash flood risk in GHMC area. Avoid low-lying areas."
        - button [ref=e132]:
          - img [ref=e133]
      - generic [ref=e136]:
        - generic [ref=e137]:
          - generic [ref=e138]:
            - heading "Quick Access" [level=3] [ref=e140]
            - generic [ref=e142]:
              - link "Water Status" [ref=e143] [cursor=pointer]:
                - /url: /water
                - img [ref=e145]
                - text: Water Status
              - link "Power Cuts" [ref=e148] [cursor=pointer]:
                - /url: /power
                - img [ref=e150]
                - text: Power Cuts
              - link "Transport" [ref=e152] [cursor=pointer]:
                - /url: /transport
                - img [ref=e154]
                - text: Transport
              - link "Report Issue" [ref=e158] [cursor=pointer]:
                - /url: /report
                - img [ref=e160]
                - text: Report Issue
              - link "Schemes" [ref=e162] [cursor=pointer]:
                - /url: /schemes
                - img [ref=e164]
                - text: Schemes
              - link "AI Assistant" [ref=e167] [cursor=pointer]:
                - /url: /ai-assistant
                - img [ref=e169]
                - text: AI Assistant
              - link "Jobs Portal" [ref=e172] [cursor=pointer]:
                - /url: /jobs
                - img [ref=e174]
                - text: Jobs Portal
              - link "Public Works" [ref=e177] [cursor=pointer]:
                - /url: /public-works
                - img [ref=e179]
                - text: Public Works
              - link "Emergency SOS" [ref=e183] [cursor=pointer]:
                - /url: /sos
                - img [ref=e185]
                - text: Emergency SOS
          - generic [ref=e187]:
            - heading "Daily Essentials" [level=3] [ref=e189]
            - generic [ref=e190]:
              - generic [ref=e191]:
                - generic [ref=e192]:
                  - img [ref=e194]
                  - generic [ref=e197]: ↑ 1.2%
                - text: Gold 24K₹72,450
              - generic [ref=e198]:
                - img [ref=e201]
                - text: Petrol₹109.66
              - generic [ref=e203]:
                - generic [ref=e204]:
                  - img [ref=e206]
                  - generic [ref=e208]: ↓ 0.4%
                - text: Diesel₹97.82
              - generic [ref=e209]:
                - img [ref=e212]
                - text: LPG (14kg)₹905.00
              - generic [ref=e214]:
                - generic [ref=e215]:
                  - img [ref=e217]
                  - generic [ref=e220]: ↑ 2.1%
                - text: Silver₹91,200
          - generic [ref=e221]:
            - generic [ref=e222]:
              - heading "Intelligence Feed" [level=2] [ref=e223]
              - link "View All →" [ref=e224] [cursor=pointer]:
                - /url: /news
            - generic [ref=e225]:
              - link "📰 civic•03:17 PM Metro Phase III Extension Approved The state cabinet has cleared the budget for the new metro lines. AI Score 85%" [ref=e226] [cursor=pointer]:
                - /url: /news/c36643f5-bf71-4b12-992e-d7cdc638b78a
                - generic [ref=e228]:
                  - generic [ref=e229]: 📰
                  - generic [ref=e230]:
                    - generic [ref=e231]: civic•03:17 PM
                    - heading "Metro Phase III Extension Approved" [level=3] [ref=e232]
                    - paragraph [ref=e233]: The state cabinet has cleared the budget for the new metro lines.
                  - generic [ref=e235]: AI Score 85%
              - link "⛅ weather•03:17 PM Heavy Rain Warning for Hyderabad Red alert issued for the next 24 hours. AI Score 85%" [ref=e236] [cursor=pointer]:
                - /url: /news/f9e0decb-aa9a-48a0-af57-886537258847
                - generic [ref=e238]:
                  - generic [ref=e239]: ⛅
                  - generic [ref=e240]:
                    - generic [ref=e241]: weather•03:17 PM
                    - heading "Heavy Rain Warning for Hyderabad" [level=3] [ref=e242]
                    - paragraph [ref=e243]: Red alert issued for the next 24 hours.
                  - generic [ref=e245]: AI Score 85%
              - link "📰 civic•03:17 PM Rythu Bandhu Funds Released Farmers will receive funds in their accounts starting tomorrow. AI Score 85%" [ref=e246] [cursor=pointer]:
                - /url: /news/60e58b5d-8566-4e99-9f7d-a88190bb0478
                - generic [ref=e248]:
                  - generic [ref=e249]: 📰
                  - generic [ref=e250]:
                    - generic [ref=e251]: civic•03:17 PM
                    - heading "Rythu Bandhu Funds Released" [level=3] [ref=e252]
                    - paragraph [ref=e253]: Farmers will receive funds in their accounts starting tomorrow.
                  - generic [ref=e255]: AI Score 85%
        - generic [ref=e256]:
          - generic [ref=e257]:
            - heading "Your Ward Updates" [level=3] [ref=e259]
            - generic [ref=e260]:
              - generic [ref=e261]:
                - img [ref=e263]
                - generic [ref=e266]:
                  - paragraph [ref=e267]: M. Raghunandan
                  - paragraph [ref=e268]: MLA • Local
              - generic [ref=e269]:
                - heading "Local Sentiment" [level=4] [ref=e270]
                - generic [ref=e271]:
                  - generic [ref=e272]:
                    - heading "Citizen Poll" [level=3] [ref=e273]
                    - paragraph [ref=e274]: Local Voice
                  - generic [ref=e276]:
                    - paragraph [ref=e277]: Should the new ward park feature a community composting zone?
                    - generic [ref=e278]:
                      - button "Yes, Absolutely" [ref=e279]
                      - button "No Need" [ref=e280]
              - link "Full District Dashboard" [ref=e281] [cursor=pointer]:
                - /url: /district
          - button "Interactive Civic Map" [ref=e284]:
            - generic [ref=e285]:
              - img [ref=e286]
              - text: Interactive Civic Map
            - img [ref=e288]
          - generic [ref=e290]:
            - generic [ref=e291]:
              - heading "Mee Seva Centers" [level=3] [ref=e292]
              - paragraph [ref=e293]: Official Government Service Points
            - generic [ref=e296]:
              - generic [ref=e297]:
                - generic [ref=e298]:
                  - generic [ref=e299]:
                    - heading "Jubilee Hills Mee Seva" [level=4] [ref=e300]
                    - paragraph [ref=e301]: Plot 45, Road No 36, Jubilee Hills
                  - text: Open
                - generic [ref=e302]: AadharIncomeCaste
                - generic [ref=e303]:
                  - link "📞 040-23456789" [ref=e304] [cursor=pointer]:
                    - /url: tel:040-23456789
                  - button "📍 Get Directions" [ref=e305]
              - generic [ref=e306]:
                - generic [ref=e307]:
                  - generic [ref=e308]:
                    - heading "Banjara Hills Service Point" [level=4] [ref=e309]
                    - paragraph [ref=e310]: Road No 12, Banjara Hills
                  - text: Open
                - generic [ref=e311]: Property TaxDriving License
                - generic [ref=e312]:
                  - link "📞 040-98765432" [ref=e313] [cursor=pointer]:
                    - /url: tel:040-98765432
                  - button "📍 Get Directions" [ref=e314]
          - generic [ref=e315]:
            - generic [ref=e316]:
              - heading "Local Healthcare" [level=3] [ref=e317]
              - paragraph [ref=e318]: Nearby Basthi Dawakhanas
            - generic [ref=e321]:
              - generic [ref=e322]:
                - generic [ref=e323]:
                  - generic [ref=e324]:
                    - heading "Jubilee Hills Basthi Dawakhana" [level=4] [ref=e325]
                    - paragraph [ref=e326]: Near Road No 45, Jubilee Hills
                  - text: Free
                - generic [ref=e327]:
                  - paragraph [ref=e328]: 🕐 09:00 AM - 04:00 PM
                  - link "📞 Call Clinic" [ref=e329] [cursor=pointer]:
                    - /url: tel:040-12345678
              - generic [ref=e330]:
                - generic [ref=e331]:
                  - generic [ref=e332]:
                    - heading "Banjara Hills Wellness Center" [level=4] [ref=e333]
                    - paragraph [ref=e334]: Lane 12, Banjara Hills
                  - text: Free
                - generic [ref=e335]:
                  - paragraph [ref=e336]: 🕐 08:00 AM - 08:00 PM
                  - link "📞 Call Clinic" [ref=e337] [cursor=pointer]:
                    - /url: tel:040-87654321
      - generic [ref=e338]:
        - generic [ref=e339]:
          - heading "Explore More Services" [level=2] [ref=e340]
          - button "Show All" [ref=e341]:
            - text: Show All
            - img [ref=e343]
        - generic [ref=e346]:
          - generic [ref=e347]:
            - heading "Telugu Panchangam" [level=3] [ref=e348]
            - paragraph [ref=e349]: Sunday, June 7, 2026
          - generic [ref=e350]:
            - generic [ref=e351]:
              - generic [ref=e352]:
                - generic [ref=e353]:
                  - paragraph [ref=e354]: Tithi
                  - paragraph [ref=e355]: Shukla Paksha Dashami
                - generic [ref=e356]:
                  - paragraph [ref=e357]: Nakshatra
                  - paragraph [ref=e358]: Chitra
              - generic [ref=e359]:
                - generic [ref=e360]:
                  - paragraph [ref=e361]: Rahu Kaalam
                  - paragraph [ref=e362]: 10:30 AM - 12:00 PM
                - generic [ref=e363]:
                  - paragraph [ref=e364]: Sunrise / Sunset
                  - paragraph [ref=e365]: 05:52 AM / 06:42 PM
            - generic [ref=e366]:
              - paragraph [ref=e367]: Upcoming Festivals
              - generic [ref=e369]: ✨ Shukla Dashami
  - contentinfo [ref=e370]:
    - generic [ref=e371]:
      - generic [ref=e372]:
        - generic [ref=e373]:
          - link "TLTELANGANA.LIVE" [ref=e374] [cursor=pointer]:
            - /url: /
          - paragraph [ref=e375]: The official hyper-local civic intelligence portal for Telangana citizens. Real-time data, news, and services.
          - generic [ref=e376]: Powered by AI + 45 Sources
        - generic [ref=e377]:
          - heading "Daily Essentials" [level=4] [ref=e378]
          - list [ref=e379]:
            - listitem [ref=e380]:
              - link "Water Supply" [ref=e381] [cursor=pointer]:
                - /url: /water
            - listitem [ref=e382]:
              - link "Power Status" [ref=e383] [cursor=pointer]:
                - /url: /power
            - listitem [ref=e384]:
              - link "Transport" [ref=e385] [cursor=pointer]:
                - /url: /transport
            - listitem [ref=e386]:
              - link "Market Rates" [ref=e387] [cursor=pointer]:
                - /url: /rates
        - generic [ref=e388]:
          - heading "Civic Services" [level=4] [ref=e389]
          - list [ref=e390]:
            - listitem [ref=e391]:
              - link "Report Issue" [ref=e392] [cursor=pointer]:
                - /url: /report
            - listitem [ref=e393]:
              - link "Public Works" [ref=e394] [cursor=pointer]:
                - /url: /public-works
            - listitem [ref=e395]:
              - link "Schemes" [ref=e396] [cursor=pointer]:
                - /url: /schemes
            - listitem [ref=e397]:
              - link "Jobs Portal" [ref=e398] [cursor=pointer]:
                - /url: /jobs
        - generic [ref=e400]:
          - generic [ref=e401]:
            - img [ref=e402]
            - text: Emergency Services
          - paragraph [ref=e404]: One-tap access to police, medical, and civic emergency response.
          - link "Open SOS Dashboard" [ref=e405] [cursor=pointer]:
            - /url: /sos
      - generic [ref=e406]:
        - paragraph [ref=e407]: © 2026 Telangana.live. Not an official government website.
        - generic [ref=e408]:
          - link "Privacy Policy" [ref=e409] [cursor=pointer]:
            - /url: /privacy
          - link "Terms of Service" [ref=e410] [cursor=pointer]:
            - /url: /terms
          - link "About" [ref=e411] [cursor=pointer]:
            - /url: /about
  - navigation [ref=e412]:
    - generic [ref=e413]:
      - link "Home" [ref=e414] [cursor=pointer]:
        - /url: /
        - img [ref=e416]
        - text: Home
      - link "News" [ref=e419] [cursor=pointer]:
        - /url: /news
        - img [ref=e421]
        - text: News
      - link "Services" [ref=e424] [cursor=pointer]:
        - /url: /schemes
        - img [ref=e426]
        - text: Services
      - link "Report" [ref=e428] [cursor=pointer]:
        - /url: /report
        - img [ref=e430]
        - text: Report
      - link "Menu" [ref=e432] [cursor=pointer]:
        - /url: "#menu"
        - img [ref=e434]
        - text: Menu
  - button "Open Next.js Dev Tools" [ref=e443] [cursor=pointer]:
    - img [ref=e444]
  - alert [ref=e447]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('homepage loads successfully without crashing', async ({ page }) => {
  4  |   // Go to the local development server
  5  |   await page.goto('http://localhost:3000');
  6  | 
  7  |   // Verify the page title
  8  |   await expect(page).toHaveTitle(/Telangana.live/);
  9  | 
  10 |   // Check that the Onboarding Modal appears
  11 |   const onboardingTitle = page.locator('h2', { hasText: 'Welcome to Telangana' });
  12 |   await expect(onboardingTitle).toBeVisible();
  13 | 
  14 |   // Complete onboarding
  15 |   await page.click('button:has-text("Get Started")', { force: true });
> 16 |   await page.click('button:has-text("Start Exploring")', { force: true });
     |              ^ Error: page.click: Test timeout of 30000ms exceeded.
  17 | 
  18 |   // Wait for the modal to disappear
  19 |   await expect(onboardingTitle).not.toBeVisible();
  20 | 
  21 |   // Check that key elements of the page are rendered
  22 |   await expect(page.locator('text=Daily Essentials')).toBeVisible();
  23 |   await expect(page.locator('text=Quick Access')).toBeVisible();
  24 | 
  25 |   // Ensure no "Failed to fetch" or generic error screens are visible
  26 |   const errorElement = page.locator('text=Failed to fetch');
  27 |   await expect(errorElement).toHaveCount(0);
  28 | });
  29 | 
```