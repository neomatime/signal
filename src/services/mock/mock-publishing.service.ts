import { simulateRecord } from '@/data/seed/analytics';
import { MANDATORY_CATEGORIES, publishEligibility } from '@/lib/approval';
import { sleep } from '@/lib/utils';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import type { Content } from '@/types/content.types';
import { LATENCY, ServiceError, actorId, log, notify, tz, workspace } from './context';
import { integrationService } from './mock-integration.service';

/**
 * Simulated publishing. Nothing is sent to any external platform.
 * Approval rules and integration state are enforced exactly as a real backend would.
 */
export async function simulatePublish(contentId: string, opts: { actor?: string; latency?: boolean } = {}): Promise<Content> {
  const store = useContentStore.getState();
  const content = store.contents.find((c) => c.id === contentId);
  if (!content) throw new ServiceError('Content not found.');
  const eligibility = publishEligibility(content, workspace());
  if (!eligibility.ok) throw new ServiceError(eligibility.reason);
  if (opts.latency !== false) await sleep(LATENCY.publish);

  const actor = opts.actor ?? actorId();
  const channelCheck = integrationService.canPublishTo(content.channel);
  const now = new Date().toISOString();
  const activeSchedules = useCalendarStore.getState().schedules.filter((s) => s.contentId === contentId && s.status === 'scheduled');

  if (!channelCheck.ok) {
    useContentStore.getState().patchContent(contentId, { status: 'failed', failureReason: channelCheck.reason, updatedAt: now });
    activeSchedules.forEach((s) => useCalendarStore.getState().patchSchedule(s.id, { status: 'failed', updatedAt: now }));
    log({ kind: 'content_failed', title: `Failed: ${content.title}`, detail: channelCheck.reason, entityType: 'content', entityId: contentId, actorId: actor });
    notify({ kind: 'failure', title: 'Publishing failed', body: `${content.title}: ${channelCheck.reason}`, href: `/content-studio/content/${contentId}`, clearable: true });
    throw new ServiceError(channelCheck.reason);
  }

  const published: Content = { ...content, status: 'published', publishedAt: now, failureReason: null, updatedAt: now };
  useContentStore.getState().upsertContent(published);
  activeSchedules.forEach((s) => useCalendarStore.getState().patchSchedule(s.id, { status: 'published', updatedAt: now }));
  useAnalyticsStore.getState().upsertRecord(simulateRecord(published, tz(), Math.random, 1.05));
  log({ kind: 'content_published', title: `Published: ${content.title}`, detail: `Simulated publish to ${content.channel}`, entityType: 'content', entityId: contentId, actorId: actor });
  return published;
}

export function describeCategory(c: Content) {
  return c.sensitiveCategory ? MANDATORY_CATEGORIES[c.sensitiveCategory].label : null;
}
