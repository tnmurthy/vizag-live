# Vizag.live Repository Instructions

## Strategic Alignment
When working in this repository, you must align all feature development and architectural decisions with the strategic roadmap outlined in `docs/STRATEGY.md`.

## Core Development Directives

1.  **Mobile-First UI:** Assume 90%+ of traffic is mobile. Optimize touch targets, minimize typing, and utilize the `BottomNav` and `MobileMenu` paradigms.
2.  **Hyper-Local Context:** Features should always filter or adapt based on the user's `selectedArea` (Ward/Mandal). Avoid global data unless there is no local equivalent. Use the `AreaContext` provider to access local state.
3.  **Data Resilience:** When writing backend scrapers or API routes, assume government endpoints will fail, timeout, or change structure. Implement robust error handling, caching, and fallback "stale" data mechanisms so the frontend never crashes.
4.  **Actionable Intelligence:** When generating content via the AI Assistant or News classifiers, prioritize *actionable* information (what the citizen should do) over generic summaries.
5.  **Tech Stack & Conventions:**
    *   **Frontend:** Next.js (App Router), React, Tailwind CSS, Lucide Icons. Use `clsx` and `tailwind-merge` (via `cn()` utility) for conditional classes.
    *   **Backend:** Python (FastAPI/Supabase). Use Google Generative AI for content classification and processing.
    *   **Database:** Supabase (PostgreSQL).

6.  **Knowledge Graph Navigation:** Before starting any refactoring, structural edits, pathfinding, or multi-component features, consult [GRAPH_REPORT.md](file:///C:/tt-ai-stack/01_projects/vizag-live/graphify-out/GRAPH_REPORT.md) and [graph.json](file:///C:/tt-ai-stack/01_projects/vizag-live/graphify-out/graph.json) to understand relevant boundaries and import/data flows.
