import { CHANNELS } from '@/config/channels.config';
import { filterRecords, periodRanges } from '@/lib/analytics';
import { dateKeyInZone } from '@/lib/format';
import { downloadText, sleep, toCsv } from '@/lib/utils';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useContentStore } from '@/stores/content-store';
import type { AnalyticsService } from '../contracts/analytics-service';
import { LATENCY, ServiceError, tz } from './context';

export const analyticsService: AnalyticsService = {
  async exportCsv({ period, channels, campaignId, metrics }) {
    if (metrics.length === 0) throw new ServiceError('Select at least one metric.');
    await sleep(LATENCY.report);
    const today = dateKeyInZone(new Date(), tz());
    const { current } = periodRanges(period, today);
    const records = filterRecords(useAnalyticsStore.getState().records, { channels, campaignId });
    const contents = new Map(useContentStore.getState().contents.map((c) => [c.id, c]));
    const rows = records
      .filter((r) => r.publishedOn >= current.start && r.publishedOn <= current.end)
      .sort((a, b) => a.publishedOn.localeCompare(b.publishedOn))
      .map((r) => {
        const row: Record<string, string | number | null> = {
          published_on: r.publishedOn,
          content: contents.get(r.contentId)?.title ?? '(deleted local record)',
          channel: CHANNELS[r.channel].label,
          campaign_id: r.campaignId,
        };
        if (metrics.includes('reach')) row.reach = r.reach;
        if (metrics.includes('impressions')) row.impressions = r.impressions;
        if (metrics.includes('engagements')) {
          row.engagements = r.engagements;
          row.engagement_rate = r.reach ? +(r.engagements / r.reach).toFixed(4) : 0;
        }
        if (metrics.includes('followers')) row.followers_gained = r.followers;
        row.data_source = 'SIGNAL prototype (simulated)';
        return row;
      });
    const filename = `signal-report-${period}-${today}.csv`;
    downloadText(filename, rows.length ? toCsv(rows) : 'No records match the selected filters.');
    return { filename, rows: rows.length };
  },
};
