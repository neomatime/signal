import { createSeedContext } from './seed/context';
import { seedCampaigns } from './seed/campaigns';
import { seedContent } from './seed/content';
import { seedTemplates } from './seed/templates';
import { seedBrandAssets } from './seed/brand-assets';
import { seedAnalytics, seedAudience } from './seed/analytics';
import { seedIntegrations } from './seed/integrations';
import { seedAgentSettings, seedExecutions, seedRules } from './seed/agent-activity';
import { seedActivity, seedNotifications } from './seed/notifications';
import { seedPreferences, seedSessions, seedTeam, seedUser } from './seed/users';
import { seedWorkspace } from './seed/workspace';

export function buildDemoData(now = new Date()) {
  const ctx = createSeedContext(now);
  const campaigns = seedCampaigns(ctx);
  const { contents, schedules } = seedContent(ctx, campaigns);
  return {
    workspace: seedWorkspace(ctx),
    team: seedTeam(ctx),
    user: seedUser(),
    preferences: seedPreferences(),
    sessions: seedSessions(ctx),
    campaigns,
    contents,
    schedules,
    templates: seedTemplates(ctx),
    assets: seedBrandAssets(ctx),
    analytics: seedAnalytics(ctx, contents),
    audience: seedAudience(),
    integrations: seedIntegrations(ctx),
    agentSettings: seedAgentSettings(),
    rules: seedRules(ctx),
    executions: seedExecutions(ctx),
    notifications: seedNotifications(ctx),
    activity: seedActivity(ctx),
  };
}

export type DemoData = ReturnType<typeof buildDemoData>;

let cached: DemoData | null = null;
/** Seed shared by every store on first load (stores hydrate from localStorage afterwards). */
export function getInitialDemo(): DemoData {
  if (!cached) cached = buildDemoData();
  return cached;
}
