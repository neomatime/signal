# Mock data model

Seed data is built by `src/data/initialise-demo.ts` from builders in `src/data/seed/`. Dates are generated relative to *today*, so the demo always has recent history and upcoming work. Types live in `src/types/`.

## Entities

| Entity | Store | Key fields |
| --- | --- | --- |
| `Workspace` | workspace | name, timeZone (`Africa/Johannesburg`), locale, publishing (approvalRequired, postingWindows), notifications, security, plan (illustrative) |
| `TeamMember` | workspace | id, name, email, role (`owner`…`viewer`), status (active/invited), teams |
| `User`, `UserPreferences`, `SessionRecord` | user | profile, language/theme/calendarView/motion/notifications, simulated sessions; `previewRole` |
| `Content` | content | title, body, type, channel, status, version, approvals[], sensitiveCategory, campaignId, mediaKeys (IndexedDB), createdBy, publishedAt, failureReason |
| `Template`, `BrandAsset` | content | reusable copy; colours/logos/images/fonts/guidelines |
| `PublishingSchedule` | calendar | contentId, channel, scheduledAt (UTC ISO), status (scheduled/published/failed/cancelled) |
| `Campaign` | campaign | name, objective, audience, start/end (date keys), channels, memberIds, status, plan[] |
| `AgentSettings`, `AutomationRule`, `AgentExecution`, chat messages | agent | autonomy mode, guardrails, limits; rules; run steps/outcomes |
| `Integration` | integration | status, account, permissions {publish, readAnalytics, importContacts}, sync, health |
| `AnalyticsRecord`, audience | analytics | per published item: reach, impressions, engagements, followers, profileVisits, publishedOn |
| `Notification`, `ActivityRecord` | notification | inbox items; audit-style activity (kind, title, detail, entity, actor, at) |

## Content lifecycle

```
draft ─submit─▶ awaiting_approval ─approve─▶ approved ─schedule─▶ scheduled ─publish─▶ published
  ▲                    │ request changes                                │ channel disconnected
  └──── changes_requested ◀┘                                             ▼
                                                                       failed ─reschedule─▶ scheduled
any (except published) ─archive─▶ archived ─restore─▶ previous status
```

- A **substantive edit** to approved or scheduled content increments `version`, returns it to `draft`, supersedes pending approvals and cancels active schedules. Substantive fields are title, body, channel, type, hashtags, assets, media and sensitive category.
- **Mandatory categories always require human approval**, whatever the autonomy mode:
  - financial
  - safety
  - legal
  - crisis
  - confidential
  - unverified environmental claim
  - unverified community claim

## Analytics maths

- Each record's lifetime metrics accrue over 7 days after publishing. The weights in `ACCRUAL` sum to 1, so period totals are the share accrued inside the range.
- **Engagement rate** = engagements ÷ reach.
  - Changes in counts are shown as **%**.
  - Changes in rates are shown as **percentage points (pp)**.
- **Reach summed across channels** is labelled as summed. An **estimated unique reach** applies an audience-overlap factor and is labelled as an estimate.

## Storage

- **localStorage keys:** `signal.v1.<store>`.
- **IndexedDB:** media blobs, keyed by `media_*`.
- **Reset Demo Data** clears both and rebuilds the seed.
- **Delete workspace** (owner only) does the same and signs out. It never affects anything outside this browser.
