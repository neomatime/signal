import { CalendarClock, CircleAlert, MoreHorizontal, Pencil } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { ChannelLabel } from '@/components/shared/channel-icon';
import { EmptyState, SimulatedNote, StatusBadge } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/primitives';
import { useMediaUrl } from '@/hooks/use-media-url';
import { usePermissions } from '@/hooks/use-permissions';
import { lifetimeTotals } from '@/lib/analytics';
import { isApprovedForCurrentVersion, MANDATORY_CATEGORIES, needsApproval, publishEligibility } from '@/lib/approval';
import { dateKeyInZone, formatCompact, formatDateTime, formatPercent } from '@/lib/format';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCalendarStore } from '@/stores/calendar-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { useContentActions } from '../components/content-actions';
import { ContentPreview } from '../components/content-preview';
import { AssetThumb } from '../components/content-thumb';
import { CONTENT_TYPES } from '../content-meta';

const SOURCE_LABEL = { manual: 'Created manually', ai_assistant: 'Created with SIGNAL AI', agent: 'Created by the AI agent' } as const;

export default function ContentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const content = useContentStore((s) => s.contents.find((c) => c.id === id));
  const assets = useContentStore((s) => s.assets);
  const workspace = useWorkspaceStore((s) => s.workspace);
  const team = useWorkspaceStore((s) => s.team);
  const campaign = useCampaignStore((s) => s.campaigns.find((c) => c.id === content?.campaignId));
  const schedules = useCalendarStore((s) => s.schedules);
  const records = useAnalyticsStore((s) => s.records);
  const { can } = usePermissions();
  const actions = useContentActions(content, { onDeleted: () => navigate('/content-studio', { replace: true }) });
  const media = useMediaUrl(content?.mediaKeys[0], content?.thumbnail ?? null);
  const perf = useMemo(() => (content ? lifetimeTotals(records.filter((r) => r.contentId === content.id)) : null), [records, content]);

  if (!content) {
    return (
      <PageContainer>
        <PageHeader title="Content not found" back={{ to: '/content-studio', label: 'Content Studio' }} />
        <EmptyState title="This content no longer exists" description="It may have been deleted." action={<Button asChild><Link to="/content-studio">Back to Content Studio</Link></Button>} />
      </PageContainer>
    );
  }

  const tz = workspace.timeZone;
  const name = (uid: string | null) => (uid === 'agent' || uid === 'agent-policy' ? 'SIGNAL agent policy' : (team.find((m) => m.id === uid)?.name ?? 'Unknown'));
  const mine = schedules.filter((x) => x.contentId === content.id).sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
  const active = mine.find((x) => x.status === 'scheduled');
  const eligibility = publishEligibility(content, workspace);
  const required = needsApproval(content, workspace);

  return (
    <PageContainer>
      <PageHeader
        back={{ to: '/content-studio', label: 'Content Studio' }}
        title={content.title}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <StatusBadge status={content.status} />
            <ChannelLabel channel={content.channel} />
            <span>· {CONTENT_TYPES[content.type].label}</span>
            <span>· Version {content.version}</span>
          </span>
        }
        actions={
          <>
            {content.status !== 'published' && content.status !== 'archived' && can('content.edit') && (
              <Button asChild variant="outline" size="lg">
                <Link to={`/content-studio/content/${content.id}/edit`}>
                  <Pencil className="size-4" /> Edit
                </Link>
              </Button>
            )}
            {actions.primary}
            <DropdownMenu
              label="More actions"
              items={actions.menu.filter((m) => m.label !== 'Edit')}
              trigger={
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontal className="size-5" />
                </Button>
              }
            />
          </>
        }
      />
      <Stagger className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <StaggerItem className="space-y-3">
          <ContentPreview channel={content.channel} title={content.title} body={content.body} hashtags={content.hashtags} image={media} />
          <p className="text-xs text-fg-subtle">Illustrative preview.</p>
        </StaggerItem>
        <StaggerItem className="space-y-6">
          {content.status === 'failed' && (
            <div role="alert" className="flex gap-3 rounded-[var(--radius-md)] bg-danger-soft p-5 text-sm text-fg">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
              <div>
                <p className="font-medium">Publishing failed</p>
                <p className="mt-1 text-fg-muted">{content.failureReason ?? 'The simulated publish did not complete.'} Fix the cause, then reschedule or publish again.</p>
              </div>
            </div>
          )}
          {content.status === 'changes_requested' && (
            <div className="rounded-[var(--radius-md)] bg-warning-soft p-5 text-sm text-fg">
              <p className="font-medium">Changes requested</p>
              <p className="mt-1 text-fg-muted">{content.approvals.findLast((a) => a.decision === 'changes_requested')?.note || 'See approval history.'}</p>
            </div>
          )}

          <Card className="p-6 sm:p-8">
            <CardHeader title="Details" />
            <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <Detail label="Campaign">{campaign ? <Link className="text-fg hover:text-accent" to={`/campaigns/${campaign.id}`}>{campaign.name}</Link> : 'None'}</Detail>
              <Detail label="Source">{SOURCE_LABEL[content.source]}</Detail>
              <Detail label="Created">{`${formatDateTime(content.createdAt, tz)} by ${name(content.createdBy)}`}</Detail>
              <Detail label="Last updated">{formatDateTime(content.updatedAt, tz)}</Detail>
              <Detail label="Published">{content.publishedAt ? formatDateTime(content.publishedAt, tz) : '—'}</Detail>
              <Detail label="Hashtags">{content.hashtags.join(' ') || '—'}</Detail>
            </dl>
            {content.assetIds.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-xs text-fg-muted">Linked brand assets</p>
                <ul className="flex flex-wrap gap-2">
                  {content.assetIds.map((aid) => {
                    const a = assets.find((x) => x.id === aid);
                    return a ? (
                      <li key={aid}>
                        <Link to={`/content-studio/brand-library?asset=${aid}`} className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-line py-1 pl-1 pr-3 text-sm hover:border-accent">
                          <AssetThumb asset={a} className="size-8" /> {a.name}
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            )}
          </Card>

          <Card className="p-6 sm:p-8">
            <CardHeader title="Approval" description={required ? (isApprovedForCurrentVersion(content) ? `Version ${content.version} is approved.` : 'Approval required before scheduling or publishing.') : 'Approval is optional for this content.'} />
            {content.sensitiveCategory && (
              <Badge tone="warning" className="mt-4">
                {MANDATORY_CATEGORIES[content.sensitiveCategory].label}
              </Badge>
            )}
            {!eligibility.ok && content.status !== 'published' && <p className="mt-4 text-sm text-fg-muted">{eligibility.reason}</p>}
            {content.approvals.length > 0 ? (
              <ol className="mt-5 space-y-4 border-l border-line pl-5">
                {[...content.approvals].reverse().map((a) => (
                  <li key={a.id} className="relative text-sm">
                    <span className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-line-strong" aria-hidden />
                    <p className="text-fg">
                      Version {a.version} · {a.decision === 'pending' ? 'Awaiting review' : a.decision === 'approved' ? `Approved by ${name(a.decidedBy)}` : `Changes requested by ${name(a.decidedBy)}`}
                      {a.version !== content.version && <span className="text-fg-subtle"> (superseded)</span>}
                    </p>
                    <p className="text-xs text-fg-muted">
                      Requested by {name(a.requestedBy)} · {formatDateTime(a.decidedAt ?? a.requestedAt, tz)}
                    </p>
                    {a.note && <p className="mt-1 text-fg-muted">“{a.note}”</p>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-fg-muted">No approval history yet.</p>
            )}
          </Card>

          <Card className="p-6 sm:p-8">
            <CardHeader title="Schedule" action={active && <Link to={`/calendar?date=${dateKeyInZone(active.scheduledAt, tz)}&focus=${active.id}`} className="text-sm text-fg hover:text-accent">Open in calendar</Link>} />
            {mine.length === 0 ? (
              <p className="mt-4 text-sm text-fg-muted">Not scheduled.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {mine.slice(0, 5).map((x) => (
                  <li key={x.id} className="flex items-center gap-3 text-sm">
                    <CalendarClock className="size-4 text-fg-muted" />
                    <span className="flex-1 text-fg">{formatDateTime(x.scheduledAt, tz)}</span>
                    <Badge tone={x.status === 'scheduled' ? 'info' : x.status === 'published' ? 'success' : x.status === 'failed' ? 'danger' : 'neutral'}>{x.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {content.status === 'published' && perf && (
            <Card className="p-6 sm:p-8">
              <CardHeader title="Performance" description="Lifetime, simulated." />
              <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Detail label="Reach" big>{formatCompact(perf.reach)}</Detail>
                <Detail label="Impressions" big>{formatCompact(perf.impressions)}</Detail>
                <Detail label="Engagements" big>{formatCompact(perf.engagements)}</Detail>
                <Detail label="Engagement rate" big>{formatPercent(perf.engagementRate)}</Detail>
              </dl>
              <SimulatedNote className="mt-5" />
            </Card>
          )}
        </StaggerItem>
      </Stagger>
      {actions.dialogs}
    </PageContainer>
  );
}

function Detail({ label, children, big }: { label: string; children: React.ReactNode; big?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className={big ? 'type-metric-sm mt-1 text-fg' : 'mt-1 break-words text-fg'}>{children}</dd>
    </div>
  );
}
