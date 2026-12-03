import { FilePlus2, Link2, MoreHorizontal, Pencil, Unlink } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AreaChart } from '@/components/charts/charts';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { Avatar } from '@/components/shared/brand';
import { ChannelIcon, ChannelLabel } from '@/components/shared/channel-icon';
import { EmptyState, SimulatedNote, StatusBadge } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Select } from '@/components/ui/select';
import { usePermissions } from '@/hooks/use-permissions';
import { useTodayKey } from '@/hooks/use-shared-data';
import { cumulative, dailySeries, downsample, lifetimeTotals } from '@/lib/analytics';
import { formatCompact, formatDateKey, formatPercent } from '@/lib/format';
import { withToast } from '@/lib/toast';
import { campaignService, contentService } from '@/services';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { CampaignPlanItem } from '@/types/campaign.types';
import { ContentThumb } from '@/features/content-studio/components/content-thumb';
import { CampaignStatusBadge, useCampaignActions } from '../campaign-meta';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const today = useTodayKey();
  const { can } = usePermissions();
  const campaign = useCampaignStore((s) => s.campaigns.find((c) => c.id === id));
  const contents = useContentStore((s) => s.contents);
  const records = useAnalyticsStore((s) => s.records);
  const team = useWorkspaceStore((s) => s.team);
  const { menu, dialogs } = useCampaignActions(campaign, { onDeleted: () => navigate('/campaigns', { replace: true }) });
  const [attachOpen, setAttachOpen] = useState(false);
  const [attachId, setAttachId] = useState('');

  const linked = useMemo(() => contents.filter((c) => c.campaignId === id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [contents, id]);
  const { totals, series } = useMemo(() => {
    const recs = records.filter((r) => r.campaignId === id);
    if (!campaign) return { totals: lifetimeTotals([]), series: [] };
    const end = campaign.endDate < today ? campaign.endDate : today;
    const s = campaign.startDate <= end ? downsample(cumulative(dailySeries(recs, 'reach', { start: campaign.startDate, end })), 40) : [];
    return { totals: lifetimeTotals(recs), series: s };
  }, [records, id, campaign, today]);

  if (!campaign)
    return (
      <PageContainer>
        <PageHeader title="Campaign not found" back={{ to: '/campaigns', label: 'Campaigns' }} />
        <EmptyState title="This campaign no longer exists" action={<Button asChild><Link to="/campaigns">Back to Campaigns</Link></Button>} />
      </PageContainer>
    );

  const manage = can('campaigns.manage');
  const createDraft = async (item: CampaignPlanItem) => {
    const created = await withToast(() => {
      const c = contentService.create({ title: item.title, summary: campaign.name, type: item.type, channel: item.channel, body: `${item.title}\n\n[Write the post — ${campaign.objective}]`, hashtags: [], assetIds: [], mediaKeys: [], thumbnail: campaign.coverImage, campaignId: campaign.id, requiresApproval: false, sensitiveCategory: null });
      campaignService.update(campaign.id, { plan: campaign.plan.map((p) => (p.id === item.id ? { ...p, contentId: c.id } : p)) });
      return c;
    }, 'Draft created from plan');
    if (created) navigate(`/content-studio/content/${created.id}/edit`);
  };
  const available = contents.filter((c) => !c.campaignId && c.status !== 'archived');

  return (
    <PageContainer>
      <PageHeader
        back={{ to: '/campaigns', label: 'Campaigns' }}
        title={campaign.name}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <CampaignStatusBadge status={campaign.status} />
            <span>{formatDateKey(campaign.startDate)} – {formatDateKey(campaign.endDate)}</span>
          </span>
        }
        actions={
          <>
            {manage && campaign.status !== 'archived' && (
              <Button asChild variant="outline" size="lg">
                <Link to={`/campaigns/${campaign.id}/edit`}>
                  <Pencil className="size-4" /> Edit
                </Link>
              </Button>
            )}
            {can('content.create') && (
              <Button asChild size="lg">
                <Link to={`/content-studio/new?campaign=${campaign.id}`}>
                  <FilePlus2 className="size-4" /> Add content
                </Link>
              </Button>
            )}
            {menu.length > 0 && (
              <DropdownMenu label="Campaign actions" items={menu.filter((m) => m.label !== 'Edit')} trigger={<Button variant="outline" size="icon" aria-label="Campaign actions"><MoreHorizontal className="size-5" /></Button>} />
            )}
          </>
        }
      />
      <Stagger className="space-y-6">
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Card className="p-6 sm:p-8">
            <CardHeader title="Performance" description="Lifetime totals of this campaign’s published content." />
            <dl className="mt-6 grid grid-cols-2 gap-y-6 sm:grid-cols-4">
              {[
                ['Published', String(totals.published)],
                ['Reach', formatCompact(totals.reach)],
                ['Engagements', formatCompact(totals.engagements)],
                ['Engagement rate', totals.reach ? formatPercent(totals.engagementRate) : '—'],
              ].map(([l, v], i) => (
                <div key={l} className={i > 0 ? 'border-l border-line pl-4' : ''}>
                  <dd className="type-metric-sm text-fg">{v}</dd>
                  <dt className="mt-1 text-sm text-fg-muted">{l}</dt>
                </div>
              ))}
            </dl>
            {series.length > 1 && totals.reach > 0 ? (
              <div className="mt-6">
                <AreaChart data={series.map((p) => ({ label: formatDateKey(p.date, { day: 'numeric', month: 'short' }), value: p.value }))} height={180} valueFormatter={formatCompact} ariaLabel={`Cumulative reach for ${campaign.name}`} />
              </div>
            ) : (
              <p className="mt-6 text-sm text-fg-muted">No performance yet — results appear once content is published.</p>
            )}
            <SimulatedNote className="mt-4">Reach is summed across channels. Simulated data.</SimulatedNote>
          </Card>
          <Card className="p-6 sm:p-8">
            <img src={campaign.coverImage} alt="" className="aspect-[2.2] w-full rounded-[var(--radius-sm)] object-cover" />
            <dl className="mt-6 space-y-4 text-sm">
              <div><dt className="text-xs text-fg-muted">Objective</dt><dd className="mt-1 text-fg">{campaign.objective}</dd></div>
              <div><dt className="text-xs text-fg-muted">Audience</dt><dd className="mt-1 text-fg">{campaign.audience}</dd></div>
              <div><dt className="text-xs text-fg-muted">Channels</dt><dd className="mt-2 flex flex-wrap gap-3">{campaign.channels.map((c) => <ChannelLabel key={c} channel={c} />)}</dd></div>
              {campaign.contentRequirements && <div><dt className="text-xs text-fg-muted">Content requirements</dt><dd className="mt-1 text-fg">{campaign.contentRequirements}</dd></div>}
              <div>
                <dt className="text-xs text-fg-muted">Team</dt>
                <dd className="mt-2 flex flex-wrap gap-3">
                  {campaign.memberIds.map((mid) => {
                    const m = team.find((t) => t.id === mid);
                    return m ? <span key={mid} className="inline-flex items-center gap-2"><Avatar name={m.name} src={m.avatar} size={24} />{m.name}</span> : null;
                  })}
                </dd>
              </div>
            </dl>
          </Card>
        </StaggerItem>

        <StaggerItem className="grid gap-6 xl:grid-cols-2">
          <Card className="p-6 sm:p-8">
            <CardHeader title="Content plan" description="Turn plan items into drafts." action={manage && <Link to={`/campaigns/${campaign.id}/edit`} className="text-sm text-fg hover:text-accent">Edit plan</Link>} />
            {campaign.plan.length === 0 ? (
              <p className="mt-5 text-sm text-fg-muted">No plan yet. Edit the campaign to generate one with SIGNAL AI.</p>
            ) : (
              <ol className="mt-5 divide-y divide-line">
                {campaign.plan.map((p) => {
                  const c = p.contentId ? contents.find((x) => x.id === p.contentId) : undefined;
                  return (
                    <li key={p.id} className="flex items-center gap-4 py-3">
                      <span className="w-16 shrink-0 text-sm text-fg-muted">Week {p.week}</span>
                      <ChannelIcon channel={p.channel} className="size-4 shrink-0 text-fg-muted" />
                      <span className="min-w-0 flex-1 truncate text-fg">{p.title}</span>
                      {c ? (
                        <Link to={`/content-studio/content/${c.id}`}><StatusBadge status={c.status} /></Link>
                      ) : can('content.create') ? (
                        <Button variant="ghost" size="sm" onClick={() => createDraft(p)}>Create draft</Button>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
          <Card className="p-6 sm:p-8">
            <CardHeader title="Linked content" description={`${linked.length} item(s)`} action={can('content.edit') && <Button variant="ghost" size="sm" onClick={() => setAttachOpen(true)}><Link2 className="size-4" /> Link existing</Button>} />
            {linked.length === 0 ? (
              <p className="mt-5 text-sm text-fg-muted">No content linked yet.</p>
            ) : (
              <ul className="mt-5 divide-y divide-line">
                {linked.slice(0, 8).map((c) => (
                  <li key={c.id} className="flex items-center gap-4 py-3">
                    <ContentThumb content={c} className="h-10 w-16 shrink-0" />
                    <Link to={`/content-studio/content/${c.id}`} className="min-w-0 flex-1 truncate text-fg hover:text-accent">{c.title}</Link>
                    <StatusBadge status={c.status} />
                    {can('content.edit') && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Unlink ${c.title}`} onClick={() => void withToast(() => campaignService.attachContent(c.id, null), 'Unlinked from campaign')}>
                        <Unlink className="size-4" />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {linked.length > 8 && <Link to="/content-studio" className="mt-3 inline-block text-sm text-fg-muted hover:text-accent">+{linked.length - 8} more in Content Studio</Link>}
          </Card>
        </StaggerItem>
      </Stagger>

      <Dialog
        open={attachOpen}
        onOpenChange={setAttachOpen}
        title="Link existing content"
        description="Only content not linked to another campaign is listed."
        footer={
          <>
            <Button variant="outline" onClick={() => setAttachOpen(false)}>Cancel</Button>
            <Button disabled={!attachId} onClick={async () => { await withToast(() => campaignService.attachContent(attachId, campaign.id), 'Linked to campaign'); setAttachOpen(false); setAttachId(''); }}>Link</Button>
          </>
        }
      >
        <Select aria-label="Content" value={attachId} onValueChange={setAttachId} placeholder={available.length ? 'Choose content' : 'No unlinked content'} disabled={!available.length} options={available.map((c) => ({ value: c.id, label: c.title }))} />
      </Dialog>
      {dialogs}
    </PageContainer>
  );
}
