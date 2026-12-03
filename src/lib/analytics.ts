import type { AnalyticsRecord, MetricKey, ReportingPeriod } from '@/types/analytics.types';
import type { ChannelId } from '@/types/channel.types';

/** Share of a post's lifetime metrics accrued on each day after publishing (sums to 1). */
export const ACCRUAL = [0.38, 0.22, 0.14, 0.1, 0.07, 0.05, 0.04];

export const PERIOD_DAYS: Record<ReportingPeriod, number> = { '7d': 7, '30d': 30, '90d': 90, '12m': 365 };
export const PERIOD_LABEL: Record<ReportingPeriod, string> = { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', '12m': 'Last 12 months' };

const DAY = 86400000;
export const keyToMs = (key: string) => Date.parse(`${key}T00:00:00Z`);
export const msToKey = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDaysKey = (key: string, n: number) => msToKey(keyToMs(key) + n * DAY);

export interface Range {
  start: string;
  end: string;
}

export function periodRanges(period: ReportingPeriod, todayKey: string): { current: Range; previous: Range } {
  const days = PERIOD_DAYS[period];
  const current = { start: addDaysKey(todayKey, -(days - 1)), end: todayKey };
  const previous = { start: addDaysKey(current.start, -days), end: addDaysKey(current.start, -1) };
  return { current, previous };
}

export interface RecordFilter {
  channels?: ChannelId[];
  campaignId?: string | null;
}

export function filterRecords(records: AnalyticsRecord[], f: RecordFilter = {}): AnalyticsRecord[] {
  return records.filter((r) => (!f.channels || f.channels.length === 0 || f.channels.includes(r.channel)) && (!f.campaignId || r.campaignId === f.campaignId));
}

type Numeric = 'reach' | 'impressions' | 'engagements' | 'followers' | 'profileVisits';

/** Fraction of a record's lifetime value that falls inside [start, end]. */
function accruedShare(r: AnalyticsRecord, range: Range): number {
  const s = keyToMs(range.start);
  const e = keyToMs(range.end);
  const p = keyToMs(r.publishedOn);
  let share = 0;
  for (let i = 0; i < ACCRUAL.length; i++) {
    const d = p + i * DAY;
    if (d >= s && d <= e) share += ACCRUAL[i];
  }
  return share;
}

export interface Totals {
  reach: number;
  impressions: number;
  engagements: number;
  followers: number;
  profileVisits: number;
  published: number;
  engagementRate: number;
}

export function totalsFor(records: AnalyticsRecord[], range: Range): Totals {
  const t: Totals = { reach: 0, impressions: 0, engagements: 0, followers: 0, profileVisits: 0, published: 0, engagementRate: 0 };
  for (const r of records) {
    const share = accruedShare(r, range);
    if (share > 0) {
      (['reach', 'impressions', 'engagements', 'followers', 'profileVisits'] as Numeric[]).forEach((k) => (t[k] += r[k] * share));
    }
    if (r.publishedOn >= range.start && r.publishedOn <= range.end) t.published += 1;
  }
  t.engagementRate = t.reach > 0 ? t.engagements / t.reach : 0;
  return t;
}

/** Lifetime totals (used for per-content and per-campaign figures). */
export function lifetimeTotals(records: AnalyticsRecord[]): Totals {
  const t: Totals = { reach: 0, impressions: 0, engagements: 0, followers: 0, profileVisits: 0, published: records.length, engagementRate: 0 };
  for (const r of records) (['reach', 'impressions', 'engagements', 'followers', 'profileVisits'] as Numeric[]).forEach((k) => (t[k] += r[k]));
  t.engagementRate = t.reach > 0 ? t.engagements / t.reach : 0;
  return t;
}

export interface SeriesPoint {
  date: string;
  value: number;
}

/** Daily values for a metric across a range. */
export function dailySeries(records: AnalyticsRecord[], metric: MetricKey, range: Range): SeriesPoint[] {
  const s = keyToMs(range.start);
  const days = Math.round((keyToMs(range.end) - s) / DAY) + 1;
  const values = new Array(days).fill(0);
  for (const r of records) {
    const p = keyToMs(r.publishedOn);
    if (metric === 'published') {
      const idx = Math.round((p - s) / DAY);
      if (idx >= 0 && idx < days) values[idx] += 1;
      continue;
    }
    for (let i = 0; i < ACCRUAL.length; i++) {
      const idx = Math.round((p + i * DAY - s) / DAY);
      if (idx >= 0 && idx < days) values[idx] += r[metric] * ACCRUAL[i];
    }
  }
  return values.map((v, i) => ({ date: msToKey(s + i * DAY), value: v }));
}

export function cumulative(series: SeriesPoint[]): SeriesPoint[] {
  let sum = 0;
  return series.map((p) => ({ date: p.date, value: (sum += p.value) }));
}

/** Downsample a series to roughly `points` buckets (keeps the last point of each bucket for cumulative data). */
export function downsample(series: SeriesPoint[], points: number): SeriesPoint[] {
  if (series.length <= points) return series;
  const step = Math.ceil(series.length / points);
  const out: SeriesPoint[] = [];
  for (let i = step - 1; i < series.length; i += step) out.push(series[i]);
  if (out[out.length - 1] !== series[series.length - 1]) out.push(series[series.length - 1]);
  return out;
}

export function byChannel(records: AnalyticsRecord[], range: Range): { channel: ChannelId; reach: number; engagements: number }[] {
  const map = new Map<ChannelId, { reach: number; engagements: number }>();
  for (const r of records) {
    const share = accruedShare(r, range);
    if (share === 0) continue;
    const cur = map.get(r.channel) ?? { reach: 0, engagements: 0 };
    cur.reach += r.reach * share;
    cur.engagements += r.engagements * share;
    map.set(r.channel, cur);
  }
  return [...map.entries()].map(([channel, v]) => ({ channel, ...v })).sort((a, b) => b.reach - a.reach);
}
