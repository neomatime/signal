import { ArrowDown, ArrowRight, ArrowUp, CalendarDays, Download, Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AreaChart, DonutChart } from '@/components/charts/charts';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { AnimatedNumber, Stagger, StaggerItem } from '@/components/motion/motion';
import { EmptyState, SimulatedNote } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, SectionLabel } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Checkbox, Tooltip } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { Segmented } from '@/components/ui/tabs';
import { CHANNELS } from '@/config/channels.config';
import { useTodayKey } from '@/hooks/use-shared-data';
import { byChannel, dailySeries, downsample, filterRecords, lifetimeTotals, PERIOD_LABEL, periodRanges, totalsFor } from '@/lib/analytics';
import { formatChange, formatCompact, formatDateKey, formatNumber, formatPercent, formatPointChange } from '@/lib/format';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { analyticsService } from '@/services';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import type { MetricKey, ReportingPeriod } from '@/types/analytics.types';
import type { ChannelId } from '@/types/channel.types';

const PERIODS: ReportingPeriod[] = ['7d', '30d', '90d', '12m'];
const METRICS: { value: MetricKey; label: string }[] = [
  { value: 'reach', label: 'Reach' },
  { value: 'impressions', label: 'Impressions' },
  { value: 'engagements', label: 'Engagements' },
  { value: 'followers', label: 'New followers' },
  { value: 'published', label: 'Published content' },
];
const CHANNEL_IDS = Object.keys(CHANNELS) as ChannelId[];

export default function AnalyticsPage() {
  const [params, setParams] = useSearchParams();
  const today = useTodayKey();
  const all = useAnalyticsStore((s) => s.records);
  const audience = useAnalyticsStore((s) => s.audience);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const contents = useContentStore((s) => s.contents);
  const period = (PERIODS.includes(params.get('period') as ReportingPeriod) ? params.get('period') : '30d') as ReportingPeriod;
  const channel = (params.get('channel') as ChannelId | null) ?? null;
  const campaignId = params.get('campaign');
  const topView = params.get('view') === 'campaigns' ? 'campaigns' : 'content';
  const [metric, setMetric] = useState<MetricKey>('reach');
  const [exportOpen, setExportOpen] = useState(false);

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  const records = useMemo(() => filterRecords(all, { channels: channel ? [channel] : [], campaignId }), [all, channel, campaignId]);
  const { current, previous } = useMemo(() => periodRanges(period, today), [period, today]);
  const cur = useMemo(() => totalsFor(records, current), [records, current]);
  const prev = useMemo(() => totalsFor(records, previous), [records, previous]);
  const series = useMemo(() => {
    const s = dailySeries(records, metric, current);
    return downsample(s, period === '12m' ? 52 : 60).map((p) => ({ label: formatDateKey(p.date, { day: 'numeric', month: 'short' }), tooltipLabel: formatDateKey(p.date, { weekday: 'short', day: 'numeric', month: 'short' }), value: p.value }));
  }, [records, metric, current, period]);
  const channels = useMemo(() => byChannel(records, current).filter((c) => c.reach > 0), [records, current]);
  const filtered = !!channel || !!campaignId;
  const vs = `vs. previous ${PERIOD_LABEL[period].replace('Last ', '').toLowerCase()}`;

  const top = useMemo(() => {
    const inPeriod = records.filter((r) => r.publishedOn >= current.start && r.publishedOn <= current.end);
    if (topView === 'campaigns') {
      const by = new Map<string, typeof inPeriod>();
      inPeriod.forEach((r) => r.campaignId && by.set(r.campaignId, [...(by.get(r.campaignId) ?? []), r]));
      return [...by.entries()]
        .map(([id, recs]) => {
          const c = campaigns.find((x) => x.id === id);
          const t = lifetimeTotals(recs);
          return { id, href: `/campaigns/${id}`, title: c?.name ?? 'Deleted campaign', sub: `Campaign · ${recs.length} posts`, image: c?.coverImage ?? null, reach: t.reach, rate: t.engagementRate };
        })
        .sort((a, b) => b.reach - a.reach)
        .slice(0, 5);
    }
    return inPeriod
      .map((r) => {
        const c = contents.find((x) => x.id === r.contentId);
        return { id: r.id, href: c ? `/content-studio/content/${c.id}` : null, title: c?.title ?? 'Deleted local record', sub: `${CHANNELS[r.channel].label} · ${formatDateKey(r.publishedOn)}`, image: c?.thumbnail ?? null, reach: r.reach, rate: r.reach ? r.engagements / r.reach : 0 };
      })
      .sort((a, b) => b.reach - a.reach)
      .slice(0, 5);
  }, [records, current, topView, campaigns, contents]);

  const cards = [
    { label: 'Total Reach', value: cur.reach, fmt: formatCompact, change: formatChange(cur.reach, prev.reach), hint: 'Summed across channels — one person reached on two channels counts twice.' },
    { label: 'Engagement', value: cur.engagements, fmt: formatCompact, change: formatChange(cur.engagements, prev.engagements), hint: 'Reactions, comments, shares and clicks.' },
    { label: 'Engagement Rate', value: cur.engagementRate, fmt: (n: number) => formatPercent(n), change: prev.reach ? formatPointChange(cur.engagementRate, prev.engagementRate) : null, hint: 'Engagements ÷ reach. Change shown in percentage points (pp).' },
    { label: 'Published Content', value: cur.published, fmt: formatNumber, change: formatChange(cur.published, prev.published), hint: 'Items published in the period.' },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Analytics"
        description="Measure performance, understand your audience and optimise impact."
        actions={
          <>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-fg-muted" />
              <Select aria-label="Reporting period" value={period} onValueChange={(v) => set('period', v)} options={PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p] }))} triggerClassName="h-12 min-w-48 pl-11" />
            </div>
            <Button variant="outline" size="lg" onClick={() => setExportOpen(true)}>
              <Download className="size-4" /> Export Report
            </Button>
          </>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Select size="sm" aria-label="Channel" value={channel ?? 'all'} onValueChange={(v) => set('channel', v === 'all' ? null : v)} options={[{ value: 'all', label: 'All channels' }, ...CHANNEL_IDS.map((c) => ({ value: c, label: CHANNELS[c].label }))]} triggerClassName="min-w-40" />
        <Select size="sm" aria-label="Campaign" value={campaignId ?? 'all'} onValueChange={(v) => set('campaign', v === 'all' ? null : v)} options={[{ value: 'all', label: 'All campaigns' }, ...campaigns.map((c) => ({ value: c.id, label: c.name }))]} triggerClassName="min-w-48" />
        {filtered && <Button variant="ghost" size="sm" onClick={() => setParams(period !== '30d' ? { period } : {}, { replace: true })}>Clear filters</Button>}
      </div>

      <Stagger className="space-y-6">
        <StaggerItem className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => (
            <Card key={c.label} className="p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <SectionLabel as="p">{c.label}</SectionLabel>
                <Tooltip content={c.hint}><button type="button" aria-label={`About ${c.label}`} className="text-fg-subtle hover:text-fg"><Info className="size-4" /></button></Tooltip>
              </div>
              <p className="type-metric mt-4 text-fg"><AnimatedNumber value={c.value} format={c.fmt} /></p>
              {c.change ? (
                <p className="mt-3 flex items-center gap-1.5 text-sm">
                  <span className={cn('inline-flex items-center gap-1', c.change.positive ? 'text-success' : 'text-danger')}>
                    {c.change.positive ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                    {c.change.label}
                  </span>
                  <span className="text-fg-muted">{vs}</span>
                </p>
              ) : (
                <p className="mt-3 text-sm text-fg-subtle">No data for the previous period</p>
              )}
            </Card>
          ))}
        </StaggerItem>

        <StaggerItem className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Card className="p-6 sm:p-8">
            <CardHeader title="Performance Over Time" description={metric === 'published' ? 'Items published per day.' : 'Daily values, accrued over the 7 days after each post.'} action={<Select size="sm" aria-label="Metric" value={metric} onValueChange={(v) => setMetric(v as MetricKey)} options={METRICS} />} />
            <div className="mt-6">
              {records.length === 0 ? <EmptyState title="No data for these filters" /> : <AreaChart data={series} height={260} valueFormatter={metric === 'published' ? formatNumber : formatCompact} ariaLabel={`${METRICS.find((m) => m.value === metric)?.label} over ${PERIOD_LABEL[period].toLowerCase()}`} />}
            </div>
          </Card>
          <Card className="p-6 sm:p-8">
            <CardHeader title="Reach by Channel" />
            {channels.length === 0 ? (
              <EmptyState title="No reach in this period" />
            ) : (
              <div className="mt-6">
                <DonutChart data={channels.map((c) => ({ key: c.channel, name: CHANNELS[c.channel].label, value: c.reach, colour: CHANNELS[c.channel].colour }))} centerValue={(t) => formatCompact(t)} centerLabel="Total reach" formatter={formatCompact} />
                <p className="mt-5 text-xs text-fg-muted">
                  Summed reach {formatCompact(cur.reach)} · estimated unique audience ≈ {formatCompact(cur.reach * audience.uniqueAudienceFactor)} after removing overlap between channels (simulated {Math.round(audience.uniqueAudienceFactor * 100)}% factor).
                </p>
              </div>
            )}
          </Card>
        </StaggerItem>

        <StaggerItem className="grid gap-6 xl:grid-cols-2">
          <Card className="p-6 sm:p-8">
            <CardHeader
              title="Top Performing Content"
              action={
                <Segmented label="Top performers by" value={topView} onChange={(v) => set('view', v === 'content' ? null : v)} items={[{ value: 'content', label: 'Content' }, { value: 'campaigns', label: 'Campaigns' }]} />
              }
            />
            {top.length === 0 ? (
              <EmptyState title="Nothing published in this period" />
            ) : (
              <ol className="mt-5 divide-y divide-line">
                {top.map((t) => (
                  <li key={t.id} className="flex items-center gap-5 py-3">
                    {t.image ? <img src={t.image} alt="" className="h-12 w-24 shrink-0 rounded-[var(--radius-sm)] object-cover" /> : <span className="h-12 w-24 shrink-0 rounded-[var(--radius-sm)] bg-surface-muted" />}
                    <div className="min-w-0 flex-1">
                      {t.href ? <Link to={t.href} className="block truncate text-fg hover:text-accent">{t.title}</Link> : <span className="block truncate text-fg-muted">{t.title}</span>}
                      <span className="block truncate text-sm text-fg-muted">{t.sub}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg text-fg tabular-nums">{formatCompact(t.reach)}</p>
                      <p className="text-xs text-fg-muted">Reach · {formatPercent(t.rate)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <Link to="/content-studio" className="mt-3 inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent">View all content <ArrowRight className="size-4" /></Link>
          </Card>
          <AudienceCard filtered={filtered} />
        </StaggerItem>
        <StaggerItem>
          <SimulatedNote>All analytics are simulated prototype data generated from SIGNAL’s local records. No platform APIs are connected; figures are not verified HIMARK performance.</SimulatedNote>
        </StaggerItem>
      </Stagger>
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} period={period} channel={channel} campaignId={campaignId} />
    </PageContainer>
  );
}

function AudienceCard({ filtered }: { filtered: boolean }) {
  const a = useAnalyticsStore((s) => s.audience);
  const stat = (v: string | null, label: string) => (
    <div>
      <p className="type-metric-sm text-fg">{v ?? '—'}</p>
      <p className="mt-1 text-sm text-fg-muted">{label}</p>
      {v === null && <p className="text-xs text-fg-subtle">Unavailable</p>}
    </div>
  );
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader title="Audience Insights" description="Workspace-wide, last 90 days." />
      {filtered && <p className="mt-4 rounded-[var(--radius-sm)] bg-surface-muted px-4 py-3 text-xs text-fg-muted">Audience demographics aren’t available per channel or campaign in this prototype — showing workspace-wide figures.</p>}
      <div className="mt-6 grid grid-cols-3 gap-4 [&>div+div]:border-l [&>div+div]:border-line [&>div+div]:pl-4">
        {stat(a.keyMarketsShare === null ? null : formatPercent(a.keyMarketsShare, 0), 'From key markets')}
        {stat(a.newAudienceShare === null ? null : formatPercent(a.newAudienceShare, 0), 'New audience')}
        {stat(a.primaryAgeRange, 'Primary age range')}
      </div>
      {a.gender ? (
        <div className="mt-7">
          <div className="flex h-4 overflow-hidden rounded-full bg-clay" role="img" aria-label={a.gender.map((g) => `${g.label} ${Math.round(g.share * 100)}%`).join(', ')}>
            <div className="h-full rounded-full bg-accent" style={{ width: `${a.gender[0].share * 100}%` }} />
          </div>
          <div className="mt-3 flex gap-6 text-sm text-fg">
            {a.gender.map((g, i) => (
              <span key={g.label} className="inline-flex items-center gap-2"><span className={cn('size-2.5 rounded-full', i === 0 ? 'bg-accent' : 'bg-clay')} />{g.label} <span className="text-fg-muted">{Math.round(g.share * 100)}%</span></span>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-fg-subtle">Platform-reported binary categories only; other identities are not captured by these sources.</p>
        </div>
      ) : (
        <p className="mt-6 text-sm text-fg-muted">Gender breakdown unavailable from the connected sources.</p>
      )}
      <div className="mt-6">
        <p className="mb-2 text-xs text-fg-muted">Top regions</p>
        <ul className="space-y-1.5">
          {a.geography.slice(0, 4).map((g) => (
            <li key={g.region} className="flex items-center gap-3 text-sm">
              <span className="w-40 truncate text-fg">{g.region}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"><span className="block h-full rounded-full bg-accent/70" style={{ width: `${g.share * 100}%` }} /></span>
              <span className="w-10 text-right text-fg-muted tabular-nums">{Math.round(g.share * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function ExportDialog({ open, onOpenChange, period, channel, campaignId }: { open: boolean; onOpenChange: (o: boolean) => void; period: ReportingPeriod; channel: ChannelId | null; campaignId: string | null }) {
  const [p, setP] = useState<ReportingPeriod>(period);
  const [metrics, setMetrics] = useState<MetricKey[]>(['reach', 'engagements']);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const res = await analyticsService.exportCsv({ period: p, channels: channel ? [channel] : [], campaignId, metrics });
      toast.success(`Exported ${res.rows} rows`, { description: res.filename });
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Export report" description="Downloads a CSV of per-post records. Data is labelled as simulated." footer={<><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={run} loading={busy} disabled={!metrics.length}><Download className="size-4" /> Download CSV</Button></>}>
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-sm text-fg">Period</p>
          <Select aria-label="Export period" value={p} onValueChange={(v) => setP(v as ReportingPeriod)} options={PERIODS.map((x) => ({ value: x, label: PERIOD_LABEL[x] }))} />
        </div>
        <fieldset>
          <legend className="mb-2 text-sm text-fg">Metrics</legend>
          <div className="grid grid-cols-2 gap-2">
            {METRICS.filter((m) => m.value !== 'published').map((m) => <Checkbox key={m.value} checked={metrics.includes(m.value)} onCheckedChange={(v) => setMetrics(v ? [...metrics, m.value] : metrics.filter((x) => x !== m.value))} label={m.label} />)}
          </div>
          {!metrics.length && <p role="alert" className="mt-1 text-xs text-danger">Select at least one metric.</p>}
        </fieldset>
        <p className="text-xs text-fg-muted">Current filters apply: {channel ? CHANNELS[channel].label : 'all channels'}, {campaignId ? 'selected campaign' : 'all campaigns'}.</p>
      </div>
    </Dialog>
  );
}
