import { describe, expect, it } from 'vitest';
import { deriveCalendarEvents, filterEvents } from '@/lib/calendar-events';
import { dateKeyInZone, zonedToIso } from '@/lib/format';
import type { PublishingSchedule } from '@/types/calendar.types';
import { makeContent } from './helpers';

const TZ = 'Africa/Johannesburg';
const schedule = (o: Partial<PublishingSchedule>): PublishingSchedule =>
  ({ id: 'sch_1', contentId: 'ct_test', channel: 'linkedin', scheduledAt: '2026-12-10T08:00:00.000Z', status: 'scheduled', createdBy: 'u', createdAt: '', updatedAt: '', ...o }) as PublishingSchedule;

describe('calendar events', () => {
  it('places events on the workspace-zone date (late UTC evening is the next day in Johannesburg)', () => {
    expect(dateKeyInZone('2026-12-10T22:30:00.000Z', TZ)).toBe('2026-12-11');
    expect(zonedToIso('2026-12-11', '00:30', TZ)).toBe('2026-12-10T22:30:00.000Z');
  });

  it('derives events from schedules and published content only', () => {
    const contents = [
      makeContent({ id: 'ct_test', status: 'scheduled' }),
      makeContent({ id: 'ct_pub', status: 'published', publishedAt: '2026-12-01T09:00:00.000Z' }),
      makeContent({ id: 'ct_draft' }),
    ];
    const events = deriveCalendarEvents(contents, [schedule({}), schedule({ id: 'sch_x', contentId: 'ct_draft', status: 'cancelled' })], TZ);
    expect(events.map((e) => e.id)).toEqual(['pub_ct_pub', 'sch_1']);
    expect(events[1].draggable).toBe(true);
    expect(events[0].draggable).toBe(false);
  });

  it('hides archived content and filters by channel, campaign and status', () => {
    const contents = [makeContent({ id: 'ct_test', status: 'archived' })];
    expect(deriveCalendarEvents(contents, [schedule({})], TZ)).toHaveLength(0);

    const events = deriveCalendarEvents([makeContent({ id: 'ct_test', status: 'scheduled', campaignId: 'cp_1' })], [schedule({})], TZ);
    expect(filterEvents(events, { channels: ['instagram'], campaignId: null, statuses: [] })).toHaveLength(0);
    expect(filterEvents(events, { channels: ['linkedin'], campaignId: 'cp_2', statuses: [] })).toHaveLength(0);
    expect(filterEvents(events, { channels: ['linkedin'], campaignId: 'cp_1', statuses: ['scheduled'] })).toHaveLength(1);
  });
});
