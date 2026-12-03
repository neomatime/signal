import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { useNotificationStore } from '@/stores/notification-store';

export const actorId = () => useUserStore.getState().user.id;
export const workspace = () => useWorkspaceStore.getState().workspace;
export const tz = () => useWorkspaceStore.getState().workspace.timeZone;
export const log = (...args: Parameters<ReturnType<typeof useNotificationStore.getState>['log']>) => useNotificationStore.getState().log(...args);
export const notify = (...args: Parameters<ReturnType<typeof useNotificationStore.getState>['notify']>) => {
  const prefs = useUserStore.getState().preferences.notifications;
  const n = args[0];
  if (n.kind === 'campaign' && !prefs.campaignUpdates) return;
  if (n.kind === 'schedule' && !prefs.calendarReminders && n.clearable) return;
  useNotificationStore.getState().notify(n);
};

export class ServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceError';
  }
}

/** Simulated network latency for operations that would hit an external service. */
export const LATENCY = { auth: 700, publish: 650, ai: 550, connect: 900, test: 600, report: 500 };
