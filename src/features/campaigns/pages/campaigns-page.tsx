import { BarChart3, Filter, MoreHorizontal, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { AreaChart } from '@/components/charts/charts';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { DuneArt, Spark } from '@/components/shared/brand';
import { EmptyState, SimulatedNote } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, SectionLabel } from '@/components/ui/card';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { UnderlineTabs } from '@/components/ui/tabs';
import { CHANNELS } from '@/config/channels.config';
import { useDebounce } from '@/hooks/use-debounce';
import { usePermissions } from '@/hooks/use-permissions';
import { useCampaignMetrics, useTodayKey } from '@/hooks/use-shared-data';
import { cumulative, dailySeries, downsample, PERIOD_LABEL, periodRanges, totalsFor } from '@/lib/analytics';
import { formatCompact, formatDateKey, formatPercent } from '@/lib/format';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCampaignStore } from '@/stores/campaign-store';
import type { ReportingPeriod } from '@/types/analytics.types';
import type { Campaign, CampaignStatus } from '@/types/campaign.types';
import type { ChannelId } from '@/types/channel.types';
import { CampaignStatusBadge, useCampaignActions } from '../campaign-meta';

type Tab = 'all' | 'active' | 'scheduled' | 'completed' | 'archived';
const TAB_STATUSES: Record<Tab, CampaignStatus[]> = {
  all: ['draft', 'scheduled', 'active', 'paused', 'completed'],
  active: ['active', 'paused'],
  scheduled: ['scheduled', 'draft'],
  completed: ['completed'],
  archived: ['archived'],
};

const range = (c: Campaign) => `${formatDateKey(c.startDate)} – ${formatDateKey(c.endDate)}`;

export default function CampaignsPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const campaigns = useCampaignStore((s) => s.campaigns);
  const metrics = useCampaignMetrics();
  const [tab, setTab] = useState<Tab>('all');
  const [q, setQ] = useState('');
  const query = useDebounce(q, 200).toLowerCase().trim();
  const [channels, setChannels] = useState<ChannelId[]>([]);
  const [sort, setSort] = useState<'start' | 'reach' | 'name'>('start');

  const rows = useMemo(() => {
    const list = campaigns.filter((c) => TAB_STATUSES[tab].includes(c.status) && (!query || `${c.name} ${c.description}`.toLowerCase().includes(query)) && (channels.length === 0 || c.channels.some((ch) => channels.includes(ch))));
    return list.sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'reach' ? (metrics.get(b.id)?.reach ?? 0) - (metrics.get(a.id)?.reach ?? 0) : b.startDate.localeCompare(a.startDate)));
  }, [campaigns, tab, query, channels, sort, metrics]);
  const count = (t: Tab) => campaigns.filter((c) => TAB_STATUSES[t].includes(c.status)).length;

  return (
    <PageContainer>
      <PageHeader
        title="Campaigns"
        description="Plan, manage and measure your marketing campaigns."
        actions={
          <>
            {can('campaigns.manage') && (
              <Button asChild size="lg">
                <Link to="/campaigns/new">
                  <Plus className="size-5" strokeWidth={1.5} /> Create Campaign
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" size="lg">
              <Link to="/analytics?view=campaigns">
                <BarChart3 className="size-4" /> Campaign Reports
              </Link>
            </Button>
          </>
        }
      />
      <Stagger className="space-y-6">
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Card className="relative overflow-hidden p-6 sm:p-10">
            <DuneArt className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[45%] md:block" />
            <div className="relative max-w-xl">
              <div className="flex items-center gap-3">
                <Spark className="size-6 text-accent" />
                <SectionLabel as="p">Create a campaign</SectionLabel>
              </div>
              <p className="mt-5 text-2xl font-light text-fg sm:text-[28px]">Turn your ideas into measurable impact.</p>
              <p className="mt-2 text-fg-muted">Build a campaign, set your goals and let SIGNAL help you execute.</p>
              {can('campaigns.manage') && (
                <Button asChild variant="outline" size="lg" className="mt-7 normal-case tracking-normal">
                  <Link to="/campaigns/new">
                    <Plus className="size-5" strokeWidth={1.25} /> Create campaign
                  </Link>
                </Button>
              )}
            </div>
          </Card>
          <CampaignPerformance />
        </StaggerItem>

        <StaggerItem>
          <Card className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <UnderlineTabs
                label="Campaign status"
                value={tab}
                onChange={setTab}
                items={[
                  { value: 'all', label: 'All Campaigns', count: count('all') },
                  { value: 'active', label: 'Active', count: count('active') },
                  { value: 'scheduled', label: 'Scheduled', count: count('scheduled') },
                  { value: 'completed', label: 'Completed', count: count('completed') },
                  { value: 'archived', label: 'Archived', count: count('archived') },
                ]}
              />
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search campaigns" aria-label="Search campaigns" className="h-10 w-56 rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised pl-9 pr-3 text-sm focus:border-accent focus:outline-none" />
                </div>
                <DropdownMenu
                  label="Campaign filters"
                  contentClassName="w-72 p-4"
                  trigger={
                    <Button variant="outline">
                      <Filter className="size-4" /> Filters {channels.length > 0 && `(${channels.length})`}
                    </Button>
                  }
                >
                  {() => (
                    <div className="space-y-4" onKeyDown={(e) => e.stopPropagation()}>
                      <div>
                        <p className="mb-2 text-sm text-fg">Sort by</p>
                        <Select size="sm" aria-label="Sort campaigns" value={sort} onValueChange={(v) => setSort(v as typeof sort)} options={[{ value: 'start', label: 'Start date (newest)' }, { value: 'reach', label: 'Reach (highest)' }, { value: 'name', label: 'Name (A–Z)' }]} />
                      </div>
                      <fieldset>
                        <legend className="mb-2 text-sm text-fg">Channels</legend>
                        <div className="space-y-2">
                          {(Object.keys(CHANNELS) as ChannelId[]).map((ch) => (
                            <Checkbox key={ch} checked={channels.includes(ch)} onCheckedChange={(v) => setChannels(v ? [...channels, ch] : channels.filter((x) => x !== ch))} label={CHANNELS[ch].label} />
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  )}
                </DropdownMenu>
              </div>
            </div>

            {rows.length === 0 ? (
              <EmptyState title="No campaigns here" description={q || channels.length ? 'Try a different search or filter.' : 'Create a campaign to plan content around a goal.'} action={can('campaigns.manage') ? <Button asChild><Link to="/campaigns/new">Create campaign</Link></Button> : undefined} />
            ) : (
              <div className="-mx-2 mt-6 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <caption className="sr-only">Campaigns</caption>
                  <thead>
                    <tr className="type-label border-b border-line text-[11px] text-fg-muted [&_th]:px-2 [&_th]:pb-3 [&_th]:font-normal">
                      <th scope="col">Campaign</th>
                      <th scope="col">Status</th>
                      <th scope="col">Duration</th>
                      <th scope="col">Reach</th>
                      <th scope="col">Engagement</th>
                      <th scope="col"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((c) => {
                      const m = metrics.get(c.id);
                      return (
                        <tr key={c.id} className="group border-b border-line last:border-0 [&_td]:px-2 [&_td]:py-3">
                          <td>
                            <button type="button" onClick={() => navigate(`/campaigns/${c.id}`)} className="flex items-center gap-5 text-left">
                              <img src={c.coverImage} alt="" className="h-12 w-24 shrink-0 rounded-[var(--radius-sm)] object-cover" />
                              <span className="min-w-0">
                                <span className="block text-[15px] text-fg group-hover:text-accent">{c.name}</span>
                                <span className="block max-w-sm truncate text-sm text-fg-muted">{c.description}</span>
                              </span>
                            </button>
                          </td>
                          <td><CampaignStatusBadge status={c.status} /></td>
                          <td className="whitespace-nowrap text-sm text-fg">{range(c)}</td>
                          <td className="text-fg tabular-nums">{m && m.reach > 0 ? formatCompact(m.reach) : '—'}</td>
                          <td className="text-fg tabular-nums">{m && m.reach > 0 ? formatPercent(m.engagementRate) : '—'}</td>
                          <td className="text-right"><CampaignRowMenu campaign={c} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <SimulatedNote className="mt-5">Reach and engagement are lifetime totals of each campaign’s published content (simulated).</SimulatedNote>
          </Card>
        </StaggerItem>
      </Stagger>
    </PageContainer>
  );
}

function CampaignRowMenu({ campaign }: { campaign: Campaign }) {
  const navigate = useNavigate();
  const { menu, dialogs } = useCampaignActions(campaign);
  return (
    <>
      <DropdownMenu
        label={`Actions for ${campaign.name}`}
        items={[{ label: 'View details', onSelect: () => navigate(`/campaigns/${campaign.id}`) }, ...menu]}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${campaign.name}`}>
            <MoreHorizontal className="size-5" />
          </Button>
        }
      />
      {dialogs}
    </>
  );
}

function CampaignPerformance() {
  const [period, setPeriod] = useState<ReportingPeriod>('30d');
  const today = useTodayKey();
  const records = useAnalyticsStore((s) => s.records);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const { totals, series } = useMemo(() => {
    const r = periodRanges(period, today).current;
    const linked = records.filter((x) => x.campaignId);
    return { totals: totalsFor(linked, r), series: downsample(cumulative(dailySeries(linked, 'reach', r)), 30) };
  }, [records, period, today]);
  const active = campaigns.filter((c) => c.status === 'active').length;
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader
        title="Campaign Performance"
        action={<Select size="sm" aria-label="Reporting period" value={period} onValueChange={(v) => setPeriod(v as ReportingPeriod)} options={(['7d', '30d', '90d'] as ReportingPeriod[]).map((p) => ({ value: p, label: PERIOD_LABEL[p] }))} />}
      />
      <dl className="mt-5 grid grid-cols-3">
        <div><dd className="type-metric-sm text-fg">{active}</dd><dt className="mt-1 text-sm text-fg-muted">Active campaigns</dt></div>
        <div className="border-l border-line pl-4"><dd className="type-metric-sm text-fg">{formatCompact(totals.reach)}</dd><dt className="mt-1 text-sm text-fg-muted">Total reach</dt></div>
        <div className="border-l border-line pl-4"><dd className="type-metric-sm text-fg">{formatPercent(totals.engagementRate)}</dd><dt className="mt-1 text-sm text-fg-muted">Avg. engagement</dt></div>
      </dl>
      <div className="mt-4">
        <AreaChart data={series.map((p) => ({ label: formatDateKey(p.date, { day: 'numeric', month: 'short' }), value: p.value }))} height={110} showAxes={false} valueFormatter={formatCompact} ariaLabel={`Cumulative campaign reach, ${PERIOD_LABEL[period].toLowerCase()}`} />
      </div>
      <p className="mt-2 text-[11px] text-fg-subtle">Campaign-linked content only · reach summed across channels · simulated.</p>
    </Card>
  );
}
