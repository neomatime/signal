import { Archive, CheckCircle2, Copy, Pause, Pencil, Play, Rocket, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ConfirmDialog } from '@/components/shared/feedback';
import { Badge, type Tone } from '@/components/ui/primitives';
import type { MenuItem } from '@/components/ui/dropdown-menu';
import { usePermissions } from '@/hooks/use-permissions';
import { withToast } from '@/lib/toast';
import { campaignService } from '@/services';
import { useContentStore } from '@/stores/content-store';
import type { Campaign, CampaignStatus } from '@/types/campaign.types';

export const CAMPAIGN_STATUS: Record<CampaignStatus, { label: string; tone: Tone }> = {
  draft: { label: 'Draft', tone: 'neutral' },
  scheduled: { label: 'Scheduled', tone: 'accent' },
  active: { label: 'Active', tone: 'success' },
  paused: { label: 'Paused', tone: 'warning' },
  completed: { label: 'Completed', tone: 'neutral' },
  archived: { label: 'Archived', tone: 'neutral' },
};

export function CampaignStatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <Badge tone={CAMPAIGN_STATUS[status].tone} dot>
      {CAMPAIGN_STATUS[status].label}
    </Badge>
  );
}

/** Status transitions, duplicate and delete — with consequences explained before destructive steps. */
export function useCampaignActions(campaign: Campaign | undefined, opts: { onDeleted?: () => void } = {}) {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const linked = useContentStore((s) => (campaign ? s.contents.filter((c) => c.campaignId === campaign.id).length : 0));
  const [confirm, setConfirm] = useState<'delete' | 'archive' | 'complete' | null>(null);
  if (!campaign) return { menu: [] as MenuItem[], dialogs: null };
  const s = campaign.status;
  const manage = can('campaigns.manage');
  const act = (action: Parameters<typeof campaignService.setStatus>[1], msg: string) => withToast(() => campaignService.setStatus(campaign.id, action), msg);

  const menu: MenuItem[] = [];
  if (manage && s !== 'archived') menu.push({ label: 'Edit', icon: <Pencil />, onSelect: () => navigate(`/campaigns/${campaign.id}/edit`) });
  if (manage && (s === 'draft' || s === 'scheduled')) menu.push({ label: 'Activate now', icon: <Rocket />, onSelect: () => void act('activate', 'Campaign activated') });
  if (manage && (s === 'active' || s === 'scheduled')) menu.push({ label: 'Pause', icon: <Pause />, onSelect: () => void act('pause', 'Campaign paused') });
  if (manage && s === 'paused') menu.push({ label: 'Resume', icon: <Play />, onSelect: () => void act('resume', 'Campaign resumed') });
  if (manage && ['active', 'paused', 'scheduled'].includes(s)) menu.push({ label: 'Mark complete', icon: <CheckCircle2 />, onSelect: () => setConfirm('complete') });
  if (manage) menu.push({ label: 'Duplicate', icon: <Copy />, onSelect: () => void withToast(() => { const c = campaignService.duplicate(campaign.id); navigate(`/campaigns/${c.id}/edit`); return c; }, 'Duplicated as a draft') });
  if (manage && s !== 'archived') menu.push({ label: 'Archive', icon: <Archive />, onSelect: () => setConfirm('archive') });
  if (can('campaigns.delete')) menu.push({ label: 'Delete', icon: <Trash2 />, danger: true, separatorBefore: true, onSelect: () => setConfirm('delete') });

  const dialogs = (
    <>
      <ConfirmDialog
        open={confirm === 'complete'}
        onOpenChange={(o) => !o && setConfirm(null)}
        danger={false}
        title="Mark campaign complete?"
        confirmLabel="Mark complete"
        description="It moves to Completed. Its content and performance history are kept, and scheduled content is not cancelled."
        onConfirm={async () => void (await act('complete', 'Campaign completed'))}
      />
      <ConfirmDialog
        open={confirm === 'archive'}
        onOpenChange={(o) => !o && setConfirm(null)}
        danger={false}
        title="Archive this campaign?"
        confirmLabel="Archive"
        description="It is hidden from active views but kept for reporting. Linked content stays linked."
        onConfirm={async () => void (await act('archive', 'Campaign archived'))}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Delete this campaign?"
        confirmLabel="Delete campaign"
        requireText={linked > 0 ? 'DELETE' : undefined}
        description={
          <>
            <p>“{campaign.name}” and its content plan will be permanently removed.</p>
            <p className="mt-3">
              {linked > 0
                ? `${linked} linked content item(s) will be kept but unlinked from the campaign. Their performance will no longer roll up to this campaign.`
                : 'No content is linked to it.'}{' '}
              Consider archiving instead if you need the history.
            </p>
          </>
        }
        onConfirm={async () => {
          const res = await withToast(() => campaignService.remove(campaign.id), (r) => (r.detachedContent ? `Campaign deleted · ${r.detachedContent} item(s) unlinked` : 'Campaign deleted'));
          if (res) opts.onDeleted?.();
        }}
      />
    </>
  );
  return { menu, dialogs };
}
