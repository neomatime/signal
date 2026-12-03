import { ArrowRight, ArrowDown, ArrowUp, ChevronDown, LayoutTemplate, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { Spark } from '@/components/shared/brand';
import { SimulatedNote } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Select } from '@/components/ui/select';
import { usePermissions } from '@/hooks/use-permissions';
import { useTodayKey } from '@/hooks/use-shared-data';
import { periodRanges, totalsFor } from '@/lib/analytics';
import { formatChange, formatCompact, formatPointChange } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useContentStore } from '@/stores/content-store';
import type { ReportingPeriod } from '@/types/analytics.types';
import { AiComposer } from '../components/ai-composer';
import { ContentLibrary } from '../components/content-library';
import { AssetThumb } from '../components/content-thumb';
import { CONTENT_TYPES } from '../content-meta';

export default function ContentStudioPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const templates = useContentStore((s) => s.templates);

  return (
    <PageContainer>
      <PageHeader
        title="Content Studio"
        description="Create compelling content, faster."
        actions={
          <>
            {can('content.create') && (
              <Button asChild size="lg">
                <Link to="/content-studio/new">
                  <Plus className="size-5" strokeWidth={1.5} /> New Content
                </Link>
              </Button>
            )}
            <DropdownMenu
              label="Templates"
              trigger={
                <Button variant="outline" size="lg">
                  Browse Templates <ChevronDown className="size-4" />
                </Button>
              }
              contentClassName="w-72"
              items={[
                ...templates.slice(0, 6).map((t) => ({
                  label: (
                    <span className="block">
                      <span className="block text-fg">{t.name}</span>
                      <span className="block text-xs text-fg-muted">{CONTENT_TYPES[t.type].label}</span>
                    </span>
                  ),
                  icon: <LayoutTemplate />,
                  disabled: !can('content.create'),
                  onSelect: () => navigate(`/content-studio/new?template=${t.id}`),
                })),
                { label: 'Manage all templates', icon: <ArrowRight />, separatorBefore: true, onSelect: () => navigate('/content-studio/templates') },
              ]}
            />
          </>
        }
      />
      <Stagger className="space-y-6">
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
          <AiComposer />
          <BrandAssetsCard />
        </StaggerItem>
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
          <ContentLibrary />
          <div className="space-y-6">
            <PerformanceOverview />
            <AgentPromo />
          </div>
        </StaggerItem>
      </Stagger>
    </PageContainer>
  );
}

function BrandAssetsCard() {
  const assets = useContentStore((s) => s.assets);
  const { can } = usePermissions();
  const visual = assets.filter((a) => a.category === 'photography' || a.category === 'graphic').slice(0, 3);
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader
        title="Brand Assets"
        action={
          <Link to="/content-studio/brand-library" className="inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent">
            View all <ArrowRight className="size-4" />
          </Link>
        }
      />
      <ul className="mt-6 grid grid-cols-4 gap-3">
        {visual.map((a) => (
          <li key={a.id}>
            <Link to={`/content-studio/brand-library?asset=${a.id}`} className="block overflow-hidden rounded-[var(--radius-sm)] focus-visible:outline-2" aria-label={a.name}>
              <AssetThumb asset={a} className="aspect-[0.86] w-full transition-transform duration-300 hover:scale-[1.04]" />
            </Link>
          </li>
        ))}
        {can('assets.manage') && (
          <li>
            <Link to="/content-studio/brand-library?upload=1" aria-label="Upload a brand asset" className="flex aspect-[0.86] w-full items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-fg-muted transition-colors hover:text-accent">
              <Plus className="size-6" strokeWidth={1.25} />
            </Link>
          </li>
        )}
      </ul>
    </Card>
  );
}

const PERIODS: { value: ReportingPeriod; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

function PerformanceOverview() {
  const [period, setPeriod] = useState<ReportingPeriod>('30d');
  const today = useTodayKey();
  const records = useAnalyticsStore((s) => s.records);
  const { cur, prev } = useMemo(() => {
    const r = periodRanges(period, today);
    return { cur: totalsFor(records, r.current), prev: totalsFor(records, r.previous) };
  }, [records, period, today]);

  const pct = (a: number, b: number) => formatChange(a, b);
  const items = [
    { label: 'Total Reach', value: formatCompact(cur.reach), change: pct(cur.reach, prev.reach) },
    { label: 'Engagement Rate', value: `${(cur.engagementRate * 100).toFixed(1)}%`, change: formatPointChange(cur.engagementRate, prev.engagementRate) },
    { label: 'Profile Visits', value: formatCompact(cur.profileVisits), change: pct(cur.profileVisits, prev.profileVisits) },
    { label: 'New Followers', value: `+${formatCompact(cur.followers)}`, change: pct(cur.followers, prev.followers) },
  ];
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader title="Performance Overview" action={<Select size="sm" aria-label="Reporting period" value={period} onValueChange={(v) => setPeriod(v as ReportingPeriod)} options={PERIODS} />} />
      <dl className="mt-6 grid grid-cols-2 gap-y-6 sm:grid-cols-4">
        {items.map((m, i) => (
          <div key={m.label} className={cn('px-3', i > 0 && 'sm:border-l sm:border-line', i % 2 === 1 && 'border-l border-line')}>
            <dd className="type-metric-sm text-fg">{m.value}</dd>
            <dt className="mt-1 text-sm text-fg-muted">{m.label}</dt>
            {m.change ? (
              <p className={cn('mt-3 inline-flex items-center gap-1 text-sm', m.change.positive ? 'text-success' : 'text-danger')}>
                {m.change.positive ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                <span>{m.change.label.replace(/^[+−-]/, '')}</span>
                <span className="sr-only">{m.change.positive ? 'increase' : 'decrease'} vs previous period</span>
              </p>
            ) : (
              <p className="mt-3 text-sm text-fg-subtle">No prior data</p>
            )}
          </div>
        ))}
      </dl>
      <SimulatedNote className="mt-6">Changes compare with the previous {PERIODS.find((p) => p.value === period)?.label.toLowerCase().replace('last ', '')}. Engagement rate change is in percentage points. Simulated data.</SimulatedNote>
    </Card>
  );
}

function AgentPromo() {
  return (
    <Card className="border-transparent bg-surface-accent p-6 sm:p-8">
      <div className="flex gap-4">
        <Spark className="mt-0.5 size-6 shrink-0 text-accent" />
        <div>
          <p className="text-lg text-fg">Let SIGNAL do the work</p>
          <p className="mt-1 text-sm text-fg-muted">Your AI agent can plan, create and publish content automatically — within the approval rules you set.</p>
        </div>
      </div>
      <div className="mt-6 text-right">
        <Link to="/ai-agent/settings" className="inline-flex items-center gap-1.5 border-b border-accent pb-0.5 text-sm text-accent-strong hover:text-accent">
          Configure Agent <ArrowRight className="size-4" />
        </Link>
      </div>
    </Card>
  );
}
