import { useMemo } from 'react';
import { AreaChart } from '@/components/charts/charts';
import { Card, CardHeader } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { cumulative, dailySeries, downsample, PERIOD_LABEL, type Range } from '@/lib/analytics';
import { formatCompact, formatDateKey } from '@/lib/format';
import type { AnalyticsRecord, ReportingPeriod } from '@/types/analytics.types';

export const PERIOD_OPTIONS = (['30d', '90d', '12m'] as ReportingPeriod[]).map((p) => ({ value: p, label: PERIOD_LABEL[p] }));

export function ContentReach({ records, range, period, onPeriod }: { records: AnalyticsRecord[]; range: Range; period: ReportingPeriod; onPeriod: (p: ReportingPeriod) => void }) {
  const data = useMemo(() => {
    const series = downsample(cumulative(dailySeries(records, 'reach', range)), period === '12m' ? 13 : 12);
    return series.map((p) => ({ label: formatDateKey(p.date, { month: 'short', day: 'numeric' }), tooltipLabel: `Cumulative to ${formatDateKey(p.date)}`, value: Math.round(p.value) }));
  }, [records, range, period]);
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader
        title="Content Reach"
        description="Total audience reach from published content (cumulative)."
        action={<Select size="sm" aria-label="Reporting period" value={period} onValueChange={(v) => onPeriod(v as ReportingPeriod)} options={PERIOD_OPTIONS} className="w-36" />}
      />
      <div className="mt-6">
        <AreaChart data={data} height={210} valueFormatter={(n) => formatCompact(n)} ariaLabel={`Cumulative reach, ${PERIOD_LABEL[period].toLowerCase()}, reaching ${formatCompact(data[data.length - 1]?.value ?? 0)}`} />
      </div>
    </Card>
  );
}
