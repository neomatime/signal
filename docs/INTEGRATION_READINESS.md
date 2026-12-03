# Integration readiness

The prototype is built so a real backend can replace the mocks without touching components.

## Seams

1. **Service contracts** (`src/services/contracts/*.ts`) define what each domain API must do: content, scheduling, campaigns, agent, integrations and analytics. The workspace service follows the same shape.
2. **Registry** (`src/services/index.ts`) is the only place components import services from. To go live, swap each mock export for an HTTP implementation of the same contract.
3. **Stores** become client caches. Services write server responses into them, and components keep subscribing as they do now.

## Swap plan per domain

| Domain | Real implementation needs |
| --- | --- |
| Sign-in (`AuthService`) | Server-side credential check over HTTPS; Microsoft Entra ID via server-side OIDC redirect; httpOnly session cookie replacing the demo session; server-enforced route authorisation |
| Auth & team | OIDC/SAML sign-in; server-side role checks (mirror `config/permissions.config.ts`); invitation emails |
| Content & approvals | REST/GraphQL CRUD; server-side version + approval invalidation (`lib/approval.ts` is the reference); media upload to object storage (replace `lib/storage/media-db.ts`) |
| Scheduling & publishing | Job queue (scheduled publish at UTC instant); per-platform publishers; webhook-driven status updates (published/failed) |
| Integrations | OAuth per platform **handled server-side** — tokens never reach the browser; health checks; publish-permission scopes |
| AI agent | LLM calls server-side with the same guardrails: mandatory categories always routed to human approval; daily/weekly limits; audit log of every run |
| Analytics | Platform insights ingestion; daily aggregates; de-duplicated unique reach from platform data instead of the overlap estimate |

## Rules a backend must keep

- Never trust the client: re-check permissions, approval state and integration status on every write.
- Publishing is blocked when a channel's integration is disconnected or lacks publish permission. Scheduled posts then fail with a clear reason and can be rescheduled.
- Users cannot raise their own privileges. Roles above the actor's rank cannot be assigned. At least one owner must always exist.
- Times are stored as UTC instants. Display and day-bucketing use the workspace time zone.
- The Danger Zone actions must require server-side confirmation and owner rights.

## Not included (by design)

- Real API calls, credentials, API keys and OAuth tokens.
- Real email, push or SMS delivery.
- Payments: billing screens are illustrative.
