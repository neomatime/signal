import { useMemo } from 'react';
import { filterRecords, lifetimeTotals, type RecordFilter } from '@/lib/analytics';
import { deriveCalendarEvents } from '@/lib/calendar-events';
import { dateKeyInZone } from '@/lib/format';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import { useTimeZone } from '@/stores/workspace-store';

/** Today's date key in the workspace time zone. */
export function useTodayKey() {
  const tz = useTimeZone();
  return dateKeyInZone(new Date(), tz);
}

/** Calendar events derived from shared content + schedule records. */
export function useCalendarEvents() {
  const contents = useContentStore((s) => s.contents);
  const schedules = useCalendarStore((s) => s.schedules);
  const tz = useTimeZone();
  return useMemo(() => deriveCalendarEvents(contents, schedules, tz), [contents, schedules, tz]);
}

/** Upcoming scheduled posts in chronological order. */
export function useUpcoming(limit = 5) {
  const events = useCalendarEvents();
  return useMemo(() => {
    const now = Date.now();
    return events.filter((e) => e.scheduleId && e.status === 'scheduled' && Date.parse(e.at) > now).slice(0, limit);
  }, [events, limit]);
}

export function useFilteredRecords(filter: RecordFilter) {
  const records = useAnalyticsStore((s) => s.records);
  const key = JSON.stringify(filter);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => filterRecords(records, filter), [records, key]);
}

/** Lifetime reach/engagement for a campaign — derived from analytics records linked to its content. */
export function useCampaignMetrics() {
  const records = useAnalyticsStore((s) => s.records);
  return useMemo(() => {
    const map = new Map<string, ReturnType<typeof lifetimeTotals>>();
    const grouped = new Map<string, typeof records>();
    for (const r of records) if (r.campaignId) grouped.set(r.campaignId, [...(grouped.get(r.campaignId) ?? []), r]);
    grouped.forEach((list, id) => map.set(id, lifetimeTotals(list)));
    return map;
  }, [records]);
}
