import type { PublishingSchedule } from '@/types/calendar.types';
import type { ChannelId } from '@/types/channel.types';
import type { Content, ContentStatus } from '@/types/content.types';
import { dateKeyInZone } from './format';

export interface CalendarEvent {
  id: string; // schedule id or `pub_<contentId>`
  scheduleId: string | null;
  contentId: string;
  title: string;
  channel: ChannelId;
  at: string; // ISO
  dateKey: string; // in workspace zone
  status: ContentStatus;
  campaignId: string | null;
  thumbnail: string | null;
  draggable: boolean;
}

/** Calendar entries are derived from the shared content and schedule records — never stored separately. */
export function deriveCalendarEvents(contents: Content[], schedules: PublishingSchedule[], tz: string): CalendarEvent[] {
  const byId = new Map(contents.map((c) => [c.id, c]));
  const events: CalendarEvent[] = [];
  for (const s of schedules) {
    if (s.status !== 'scheduled' && s.status !== 'failed') continue;
    const c = byId.get(s.contentId);
    if (!c || c.status === 'archived') continue;
    events.push({
      id: s.id, scheduleId: s.id, contentId: c.id, title: c.title, channel: s.channel, at: s.scheduledAt, dateKey: dateKeyInZone(s.scheduledAt, tz),
      status: s.status === 'failed' ? 'failed' : c.status, campaignId: c.campaignId, thumbnail: c.thumbnail, draggable: s.status === 'scheduled',
    });
  }
  for (const c of contents) {
    if (c.status !== 'published' || !c.publishedAt) continue;
    events.push({
      id: `pub_${c.id}`, scheduleId: null, contentId: c.id, title: c.title, channel: c.channel, at: c.publishedAt, dateKey: dateKeyInZone(c.publishedAt, tz),
      status: 'published', campaignId: c.campaignId, thumbnail: c.thumbnail, draggable: false,
    });
  }
  return events.sort((a, b) => a.at.localeCompare(b.at));
}

export interface CalendarFilters {
  channels: ChannelId[]; // visible channels
  campaignId: string | null;
  statuses: ContentStatus[]; // empty = all
}

export function filterEvents(events: CalendarEvent[], f: CalendarFilters): CalendarEvent[] {
  return events.filter(
    (e) => f.channels.includes(e.channel) && (!f.campaignId || e.campaignId === f.campaignId) && (f.statuses.length === 0 || f.statuses.includes(e.status)),
  );
}
