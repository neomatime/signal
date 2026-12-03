import { isApprovedForCurrentVersion, publishEligibility } from '@/lib/approval';
import { formatDateTime } from '@/lib/format';
import { assertCan } from '@/lib/permissions/effective-role';
import { uid } from '@/lib/utils';
import { useAgentStore } from '@/stores/agent-store';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import type { PublishingSchedule } from '@/types/calendar.types';
import type { SchedulingService } from '../contracts/scheduling-service';
import { ServiceError, actorId, log, notify, tz, workspace } from './context';
import { integrationService } from './mock-integration.service';
import { simulatePublish } from './mock-publishing.service';

const findSchedule = (id: string) => {
  const s = useCalendarStore.getState().schedules.find((x) => x.id === id);
  if (!s) throw new ServiceError('Schedule not found.');
  return s;
};

function assertFuture(iso: string) {
  if (new Date(iso).getTime() <= Date.now()) throw new ServiceError('Choose a date and time in the future.');
}

export const schedulingService: SchedulingService & { scheduleAs: (contentId: string, iso: string, actor: string) => PublishingSchedule } = {
  schedule(contentId, scheduledAt) {
    assertCan('content.schedule', 'Your role cannot schedule content.');
    return this.scheduleAs(contentId, scheduledAt, actorId());
  },

  scheduleAs(contentId, scheduledAt, actor) {
    assertFuture(scheduledAt);
    const content = useContentStore.getState().contents.find((c) => c.id === contentId);
    if (!content) throw new ServiceError('Content not found.');
    const eligible = publishEligibility(content, workspace());
    if (!eligible.ok) throw new ServiceError(eligible.reason);
    const channel = integrationService.canPublishTo(content.channel);
    if (!channel.ok) throw new ServiceError(channel.reason);
    const now = new Date().toISOString();
    const existing = useCalendarStore.getState().schedules.find((s) => s.contentId === contentId && s.status === 'scheduled');
    const schedule: PublishingSchedule = existing
      ? { ...existing, scheduledAt, channel: content.channel, updatedAt: now }
      : { id: uid('sch'), contentId, channel: content.channel, scheduledAt, status: 'scheduled', createdBy: actor, createdAt: now, updatedAt: now };
    useCalendarStore.getState().upsertSchedule(schedule);
    useContentStore.getState().patchContent(contentId, { status: 'scheduled', failureReason: null, updatedAt: now });
    log({ kind: existing ? 'content_rescheduled' : 'content_scheduled', title: `Scheduled: ${content.title}`, detail: formatDateTime(scheduledAt, tz()), entityType: 'content', entityId: contentId, actorId: actor });
    return schedule;
  },

  reschedule(scheduleId, scheduledAt) {
    assertCan('content.schedule', 'Your role cannot reschedule content.');
    assertFuture(scheduledAt);
    const s = findSchedule(scheduleId);
    if (s.status !== 'scheduled' && s.status !== 'failed') throw new ServiceError('Only upcoming or failed schedules can be rescheduled.');
    const content = useContentStore.getState().contents.find((c) => c.id === s.contentId);
    if (!content) throw new ServiceError('Content not found.');
    if (s.status === 'failed') {
      const channel = integrationService.canPublishTo(content.channel);
      if (!channel.ok) throw new ServiceError(channel.reason);
    }
    const next = { ...s, scheduledAt, status: 'scheduled' as const, updatedAt: new Date().toISOString() };
    useCalendarStore.getState().upsertSchedule(next);
    useContentStore.getState().patchContent(content.id, { status: 'scheduled', failureReason: null, updatedAt: next.updatedAt });
    log({ kind: 'content_rescheduled', title: `Rescheduled: ${content.title}`, detail: formatDateTime(scheduledAt, tz()), entityType: 'content', entityId: content.id, actorId: actorId() });
    return next;
  },

  cancel(scheduleId) {
    assertCan('content.schedule', 'Your role cannot cancel schedules.');
    const s = findSchedule(scheduleId);
    if (s.status !== 'scheduled') throw new ServiceError('Only upcoming schedules can be cancelled.');
    useCalendarStore.getState().patchSchedule(scheduleId, { status: 'cancelled', updatedAt: new Date().toISOString() });
    const content = useContentStore.getState().contents.find((c) => c.id === s.contentId);
    if (content && content.status === 'scheduled') {
      useContentStore.getState().patchContent(content.id, { status: isApprovedForCurrentVersion(content) ? 'approved' : 'draft', updatedAt: new Date().toISOString() });
    }
    log({ kind: 'content_unscheduled', title: `Schedule cancelled: ${content?.title ?? 'content'}`, detail: 'Removed from calendar', entityType: 'schedule', entityId: content?.id ?? null, actorId: actorId() });
  },

  remove(scheduleId) {
    assertCan('content.schedule', 'Your role cannot delete schedules.');
    const s = findSchedule(scheduleId);
    if (s.status === 'published') throw new ServiceError('Published schedule history cannot be deleted.');
    if (s.status === 'scheduled') this.cancel(scheduleId);
    const content = useContentStore.getState().contents.find((c) => c.id === s.contentId);
    if (content?.status === 'failed') useContentStore.getState().patchContent(content.id, { status: isApprovedForCurrentVersion(content) ? 'approved' : 'draft', failureReason: null });
    useCalendarStore.getState().removeSchedule(scheduleId);
  },

  /** Simulated scheduler: publishes due posts while the app is open. No background execution exists. */
  async processDue(now = new Date()) {
    let published = 0;
    let failed = 0;
    const paused = useAgentStore.getState().settings.publishingPaused;
    const due = useCalendarStore.getState().schedules.filter((s) => s.status === 'scheduled' && new Date(s.scheduledAt) <= now);
    for (const s of due) {
      const content = useContentStore.getState().contents.find((c) => c.id === s.contentId);
      if (!content) continue;
      if (content.source === 'agent' && paused) continue; // master pause holds autonomous publishing
      try {
        await simulatePublish(content.id, { actor: s.createdBy, latency: false });
        published += 1;
        notify({ kind: 'schedule', title: 'Published (simulated)', body: `${content.title} was published to ${content.channel}.`, href: `/content-studio/content/${content.id}`, clearable: true });
      } catch (err) {
        failed += 1;
        const stillDue = useCalendarStore.getState().schedules.find((x) => x.id === s.id && x.status === 'scheduled');
        if (stillDue) {
          const reason = err instanceof Error ? err.message : 'Publishing failed.';
          useCalendarStore.getState().patchSchedule(s.id, { status: 'failed', updatedAt: now.toISOString() });
          useContentStore.getState().patchContent(content.id, { status: 'failed', failureReason: reason });
          notify({ kind: 'failure', title: 'Publishing failed', body: `${content.title}: ${reason}`, href: `/content-studio/content/${content.id}`, clearable: true });
        }
      }
    }
    return { published, failed };
  },
};
