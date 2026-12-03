# Frontend architecture

## Stack

| Concern | Choice |
| --- | --- |
| Build / dev | Vite 8 |
| UI | React 19 + TypeScript 6 (`strict`) |
| Routing | React Router (`createBrowserRouter`, lazy route modules, `useBlocker` for unsaved-change guards) |
| Styling | Tailwind CSS v4 (`@theme inline` over CSS custom properties) |
| Primitives | Radix UI (dialog, dropdown, select, switch, checkbox, radio, tabs, popover) |
| Motion | Motion for React (`motion/react`), tokens in `src/config/motion.config.ts` |
| State | Zustand 5 with `persist` (localStorage); media blobs in IndexedDB via `idb-keyval` |
| Forms | react-hook-form + zod |
| Charts | Recharts |
| Drag and drop | @dnd-kit/core (pointer + keyboard sensors) |
| Tests | Vitest + Testing Library (jsdom), Playwright |

## Folder layout

```
src/
  app/            router, providers (MotionConfig, toasts, theme), app shell bootstrap
  components/
    layout/       top navigation, profile & notification dropdowns, page container/header
    ui/           design-system primitives (button, card, dialog, drawer, select, input…)
    shared/       brand (wordmark, avatar, dune art), feedback (empty/error states, confirm dialog)
    charts/       AreaChart, DonutChart, Sparkline wrappers
    motion/       Stagger / StaggerItem, page transitions
  config/         app, channels, navigation, permissions, motion tokens
  data/           seed builders (deterministic demo data relative to "today")
  features/<area>/{pages,components}   one folder per product area
  hooks/          shared hooks (permissions, theme, media URLs, derived data)
  lib/            pure logic: approval, analytics, calendar-events, format, permissions, storage
  services/       contracts/ (interfaces) + mock/ (implementations) + index.ts registry
  stores/         Zustand stores, one per domain
  styles/         design tokens + global CSS
  tests/          unit and service tests
e2e/              Playwright specs
```

## Data flow

```
Component ──calls──▶ services (index.ts) ──▶ mock service ──▶ Zustand store ──▶ localStorage / IndexedDB
    ▲                                                     │
    └──────────────── subscribes (selectors) ─────────────┘
```

- Components never write to stores directly for domain changes. They call a service, which:
  - enforces permissions (`assertCan`)
  - enforces business rules (approval, integrations, validation)
  - writes to the store
  - logs activity and raises notifications
- `withToast()` wraps service calls so that success and error feedback is consistent.
- **Single source of truth.** Calendar events, campaign metrics and analytics are *derived* from content, schedules and analytics records (`lib/calendar-events.ts`, `lib/analytics.ts`). They are never stored twice, which keeps every screen consistent.
- **Selector rule.** Zustand selectors must return stable references. Filter arrays in `useMemo`, not inside the selector.

## Permissions

- Roles and their permissions live in `config/permissions.config.ts`.
- `getEffectiveRole()` returns the assigned role, or a *lower* preview role ("Preview as" in Settings). Previews can never raise privileges.
- Services re-check permissions, so hiding a button is never the only safeguard.
- Users cannot change their own role. Nobody can assign a role above their own. The workspace always keeps at least one owner.

## Public pages and demo authentication

- **Shared public layout.** `/` and `/login` share `components/layout/public-layout.tsx`.
  - Both supplied backgrounds stay mounted and crossfade, so the landing-to-login move is one continuous scene.
  - While it is mounted, `ui-store.publicSurface` forces the dark theme for dialogs and toasts. The user's app theme preference is untouched.
- **Demo session.** `stores/authentication-store.ts` holds a `DemoSession` (method, email, start time), never a credential.
  - `services/mock/mock-auth.service.ts` implements `contracts/auth-service.ts`.
  - A real backend swaps in server-side credential checks and a Microsoft Entra ID (OIDC) redirect.
- **Route guard.** `features/authentication/components/demo-route-guard.tsx` sends visitors without a session to `/login` and remembers their destination. It demonstrates the journey only and is not a security boundary.
- **Hand-off into the app.** After sign-in, the page fades to the app's own background colour, then navigates. The Overview then plays its usual entrance animation.

## Routing and code splitting

Each feature page is a lazy route module, so every area loads as its own chunk. Unknown routes fall back to a not-found page. Profile and Settings are reachable only from the avatar menu.

## Persistence

- Stores persist under `signal.v1.*` keys.
- Uploaded media (content attachments, brand assets, profile photos) is stored as blobs in IndexedDB and referenced by key. Avatars use the `idb:` prefix.
- "Reset demo data" clears both stores and rebuilds the seed.

## Testing

- `src/tests/*.test.ts` covers:
  - approval rules and mandatory categories
  - analytics maths (accrual, % vs pp)
  - calendar derivation and time zones
  - service workflows: approval invalidation, scheduling, disconnect blocking, role changes, preview roles, owner-only delete
- `e2e/*.spec.ts` covers navigation and the account menu, the theme toggle, content creation and auto-flagging, campaign validation and creation, calendar views and scheduling, and agent settings and runs.
