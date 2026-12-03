import { describe, expect, it } from 'vitest';
import { ACCRUAL, lifetimeTotals, periodRanges, totalsFor } from '@/lib/analytics';
import { formatChange, formatPointChange } from '@/lib/format';
import type { AnalyticsRecord } from '@/types/analytics.types';

const rec = (publishedOn: string, reach = 1000, engagements = 100): AnalyticsRecord =>
  ({ id: publishedOn, contentId: publishedOn, campaignId: null, channel: 'linkedin', publishedOn, reach, impressions: reach * 2, engagements, followers: 10, profileVisits: 20 }) as AnalyticsRecord;

describe('analytics', () => {
  it('builds equal, non-overlapping current and previous periods', () => {
    const { current, previous } = periodRanges('7d', '2026-12-03');
    expect(current).toEqual({ start: '2026-11-27', end: '2026-12-03' });
    expect(previous).toEqual({ start: '2026-11-20', end: '2026-11-26' });
  });

  it('accrual weights sum to 1 so lifetime totals are not inflated', () => {
    expect(ACCRUAL.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
  });

  it('accrues reach over the days after publishing', () => {
    const r = rec('2026-12-01');
    const t = totalsFor([r], { start: '2026-12-01', end: '2026-12-01' });
    expect(t.reach).toBeCloseTo(1000 * ACCRUAL[0]);
    expect(t.published).toBe(1);
  });

  it('computes engagement rate as engagements ÷ reach', () => {
    const t = lifetimeTotals([rec('2026-11-01', 1000, 50), rec('2026-11-02', 3000, 150)]);
    expect(t.engagementRate).toBeCloseTo(0.05);
  });

  it('reports count changes as % and rate changes as percentage points', () => {
    expect(formatChange(120, 100)?.label).toBe('+20.0%');
    expect(formatChange(80, 100)?.label).toBe('−20.0%');
    expect(formatChange(10, 0)).toBeNull();
    expect(formatPointChange(0.052, 0.04).label).toBe('+1.2 pp');
  });
});
