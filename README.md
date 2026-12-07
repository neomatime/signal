# SIGNAL by HIMARK — functional frontend prototype

SIGNAL is an AI-assisted marketing workspace: create content, plan it on a calendar, run campaigns, let a governed AI agent help, and read performance — all in one place.

This repository is a **functional frontend prototype**. Every feature works end to end against **mock services and local browser storage**. Nothing is published to a real platform, and no passwords, API keys or OAuth tokens exist anywhere in the code. Simulated data is labelled as simulated in the interface.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Strict type-check, then production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint (TypeScript + React Hooks rules) |
| `npm test` | Vitest unit and service tests |
| `npm run e2e` | Playwright end-to-end specs (builds and serves on port 4173) |

Requires Node 20+.

## User journey

`/` landing page → **Get Started** → `/login` (simulated sign-in) → `/overview`.

Signing out from the avatar menu returns to `/login`. The app routes are wrapped in a demonstration route guard, which is UX only and **not** security.

The demo sign-in accepts any email address with a password of 8 or more characters. The password is never stored. **Sign in with Microsoft** is simulated and does not contact Microsoft.

## What's inside

- **Landing page** (`/`) and **sign-in** (`/login`): a dark navy public identity built on the supplied background artwork.
  - Navigation menus that open real pages, a simulated demo request form and a Pricing notice (no prices are published).
  - Below the hero: an Overview preview, a SIGNAL AI introduction, the connected workflow, a closing call to action and the global footer.
  - The two backgrounds crossfade when moving between the pages.

- **Public website** (light, ivory): 15 supporting pages plus guide and release detail pages, `/privacy` and `/terms` notices.
  - Product: `/product/{content-studio,content-calendar,ai-agent,campaign-management,analytics,integrations}`
  - Solutions: `/solutions/{marketing-teams,corporate-communications,brand-management,marketing-automation,content-management}`
  - Resources: `/resources/{getting-started,product-guides,faq,whats-new}`, `/resources/guides/:slug`, `/resources/releases/:slug`
  - Content is plain data in `src/features/marketing/content/` (no React), so the build can reuse it for per-page metadata and `sitemap.xml` (`vite-plugin-seo.ts`).
  - Previews are real captures of the app with illustrative data: `node scripts/capture-previews.mjs` then `scripts/encode-previews.sh`. Release notes come from git history, identified by build (commit), never invented version numbers.
  - Design references live in `design-references/` (not shipped). `node scripts/measure-performance.mjs` reports LCP, CLS and transfer size against a running preview.

- **Overview**: KPIs, cumulative reach, channel performance, upcoming content and recent activity.
- **Content Studio**: an AI composer, a content library with search, filters, sorting and pagination, an editor with an approval workflow, a brand library and templates.
- **Calendar**: month, week and list views, drag-and-drop rescheduling, filters, and channel visibility.
- **AI Agent**:
  - chat with intent chips
  - automation rules and runs with a step-by-step progress drawer
  - an activity log
  - settings: autonomy modes (Assisted, Controlled — recommended, Full) and guardrails
- **Campaigns**: list, create and edit, AI-drafted content plans, linked content, and lifecycle actions.
- **Analytics**:
  - period, channel and campaign filters
  - % changes versus percentage-point changes
  - summed versus estimated unique reach
  - CSV export
- **Integrations**: simulated connect, test, reconnect and disconnect. A disconnected channel blocks publishing.
- **Settings**:
  - workspace, publishing defaults, AI controls and notifications
  - team and roles
  - billing (illustrative)
  - security
  - Danger Zone (local data only)
- **Profile** (from the avatar menu): personal info, photo, preferences (language, light/dark/system theme, calendar view, motion), role and permissions, activity, and sessions.

A light/dark toggle also sits in the top navigation next to search.

**Reset demo data** (Settings → Danger Zone) restores the seeded workspace.

## Documentation

- [Frontend architecture](docs/FRONTEND_ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Motion guidelines](docs/MOTION_GUIDELINES.md)
- [Mock data model](docs/MOCK_DATA_MODEL.md)
- [Integration readiness](docs/INTEGRATION_READINESS.md)

## Conventions

- **Locale:** South African English (`en-ZA`). Workspace time zone: `Africa/Johannesburg`.
- **Imagery:** placeholder photography in `public/images` is cropped from the design references. Replace it with licensed originals before any external use.
- **Brand:** the SIGNAL wordmark and icon in `public/brand` are used as supplied and are never redrawn.
