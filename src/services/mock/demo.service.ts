import { buildDemoData } from '@/data/initialise-demo';
import { clearMedia } from '@/lib/storage/media-db';
import { clearPersistedData } from '@/lib/storage/persist';
import { useAgentStore } from '@/stores/agent-store';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useAuthenticationStore } from '@/stores/authentication-store';
import { useCalendarStore } from '@/stores/calendar-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useIntegrationStore } from '@/stores/integration-store';
import { useNotificationStore } from '@/stores/notification-store';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';

/** Restore every store to fresh demonstration data. Affects only this browser. */
export async function resetDemoData(opts: { signedIn?: boolean } = {}) {
  const session = useAuthenticationStore.getState().session;
  clearPersistedData();
  await clearMedia().catch(() => undefined);
  const d = buildDemoData(new Date());
  useWorkspaceStore.setState({ workspace: d.workspace, team: d.team });
  useUserStore.setState({ user: d.user, preferences: d.preferences, sessions: d.sessions, previewRole: null });
  // Keep the current demo session unless the caller signs out (e.g. deleting the local workspace).
  useAuthenticationStore.setState({ session: opts.signedIn === false ? null : session });
  useContentStore.setState({ contents: d.contents, templates: d.templates, assets: d.assets });
  useCalendarStore.setState({ schedules: d.schedules });
  useCampaignStore.setState({ campaigns: d.campaigns });
  useAgentStore.setState({ settings: d.agentSettings, rules: d.rules, executions: d.executions, messages: [] });
  useIntegrationStore.setState({ integrations: d.integrations });
  useNotificationStore.setState({ notifications: d.notifications, activity: d.activity });
  useAnalyticsStore.setState({ records: d.analytics, audience: d.audience });
}
