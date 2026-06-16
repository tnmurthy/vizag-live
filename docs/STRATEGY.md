# Vizag.live: Civic Portal Strategy & Roadmap

## Overview
This document outlines the strategic roadmap for transforming Vizag.live from a well-engineered dashboard into a high-adoption, daily-use civic portal for Visakhapatnam. Agents working on this repository MUST align feature development and architectural decisions with these principles.

## Core Product Philosophy
1.  **Utility First, Civic Action Second:** Daily active users (DAU) are driven by high-frequency needs (water timings, bus tracking, power cuts, market rates). Civic participation (reporting potholes, checking schemes) is a low-frequency action that piggybacks on the audience built by daily utility.
2.  **Closed-Loop Accountability:** If a user reports an issue, they must see a resolution. "Black hole" reporting kills trust.
3.  **Meet Users Where They Are:** Frictionless, vernacular, and mobile-first interfaces (and eventually WhatsApp integration) are prioritized over complex web-only features.

---

## Roadmap

### Phase 1: Dominate Daily Habits (Current Focus)
**Goal:** Build absolute trust in the daily utility data.
*   **Resilient Scrapers:** The Python scrapers in `backend/agents/` (GVMC, APCPDCL, Mandi) must be aggressively monitored for failures. Stale data destroys the product.
*   **Proactive Push Notifications:** Transition from users checking the dashboard to the dashboard alerting users. Implement Web Push (via VAPID keys) for localized alerts (e.g., "Water supply in Ward 65 starting in 15 mins").
*   **Vernacular & Voice:** Ensure full Telugu/Urdu localization. Integrate voice-to-text in the AI Assistant to lower the barrier for non-English speakers.

### Phase 2: Closed-Loop Accountability
**Goal:** Prove that using the portal results in real-world impact.
*   **Verified Auth:** Implement Supabase OTP (Phone/WhatsApp) to prevent spam in the `/report` grievance system, increasing the legitimacy of the data.
*   **Auto-Escalation Engine:** When a hyper-local grievance reaches a critical threshold of upvotes, automatically trigger formatting for a Twitter/X post tagging the specific Ward Corporator and GVMC officials.
*   **Proof of Impact:** Build a "Resolved Issues" feed on the homepage to highlight successful civic interventions.

### Phase 3: Omnichannel Distribution
**Goal:** Expand access beyond the web browser.
*   **WhatsApp Integration:** Build a Supabase-connected WhatsApp bot. Users should be able to text a ward number to get power updates or send a photo to log a grievance directly into the web dashboard.
*   **Dynamic Social Sharing:** Implement dynamic OpenGraph image generation for all `/news/[id]` and `/report/[id]` pages. When an issue is shared on WhatsApp, it must unfurl with a clear title, ward location, and urgency indicator.

---

## Directives for AI Agents

When executing tasks or planning new features in this repository, adhere to the following directives:

1.  **Mobile-First UI:** Assume 90%+ of traffic is mobile. Optimize touch targets, minimize typing, and utilize the `BottomNav` and `MobileMenu` paradigms.
2.  **Hyper-Local Context:** Features should always filter or adapt based on the user's `selectedArea` (Ward/Mandal). Avoid global data unless there is no local equivalent.
3.  **Data Resilience:** When writing backend scrapers or API routes, assume government endpoints will fail, timeout, or change structure. Implement robust error handling, caching, and fallback "stale" data mechanisms so the frontend never crashes.
4.  **Actionable Intelligence:** When generating content via the AI Assistant or News classifiers, prioritize *actionable* information (what the citizen should do) over generic summaries.
