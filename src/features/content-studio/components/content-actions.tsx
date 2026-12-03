import { Archive, ArchiveRestore, CalendarPlus, Copy, Eye, MoreHorizontal, Pencil, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ConfirmDialog } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { DropdownMenu, type MenuItem } from '@/components/ui/dropdown-menu';
import { Field, Textarea } from '@/components/ui/input';
import { usePermissions } from '@/hooks/use-permissions';
import { publishEligibility } from '@/lib/approval';
import { withToast } from '@/lib/toast';
import { contentService, integrationService } from '@/services';
import { useCalendarStore } from '@/stores/calendar-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { Content } from '@/types/content.types';
import { ScheduleContentDialog } from '@/features/calendar/components/schedule-content-dialog';

/** Lifecycle actions for one content record. Used in the library, detail and editor views. */
export function useContentActions(content: Content | undefined, opts: { onDeleted?: () => void; onPreview?: () => void } = {}) {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const workspace = useWorkspaceStore((s) => s.workspace);
  const schedule = useCalendarStore((s) => (content ? s.schedules.find((x) => x.contentId === content.id && (x.status === 'scheduled' || x.status === 'failed')) : undefined));
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  if (!content) return { primary: null, menu: [] as MenuItem[], dialogs: null };
  const eligible = publishEligibility(content, workspace);
  const channel = integrationService.canPublishTo(content.channel);
  const s = content.status;

  const run = async (key: string, fn: () => unknown, msg: string, description?: string) => {
    setBusy(key);
    await withToast(fn, msg, { description });
    setBusy(null);
  };

  const menu: MenuItem[] = [];
  if (s !== 'archived' && s !== 'published' && can('content.edit')) menu.push({ label: 'Edit', icon: <Pencil />, onSelect: () => navigate(`/content-studio/content/${content.id}/edit`) });
  if (opts.onPreview) menu.push({ label: 'Preview', icon: <Eye />, onSelect: opts.onPreview });
  if (['draft', 'changes_requested', 'failed'].includes(s) && can('content.edit')) menu.push({ label: 'Submit for approval', icon: <Send />, onSelect: () => run('submit', () => contentService.submitForApproval(content.id), 'Submitted for approval') });
  if (['approved', 'scheduled', 'failed', 'draft'].includes(s) && can('content.schedule'))
    menu.push({ label: schedule ? 'Reschedule' : 'Schedule', icon: <CalendarPlus />, disabled: !eligible.ok && s !== 'scheduled', hint: !eligible.ok && s !== 'scheduled' ? 'Needs approval' : undefined, onSelect: () => setScheduleOpen(true) });
  if (s !== 'published' && s !== 'archived' && can('content.publish')) menu.push({ label: 'Publish now (simulated)', icon: <Send />, disabled: !eligible.ok, onSelect: () => setPublishOpen(true) });
  if (can('content.create')) menu.push({ label: 'Duplicate', icon: <Copy />, onSelect: () => run('dup', () => { const copy = contentService.duplicate(content.id); navigate(`/content-studio/content/${copy.id}/edit`); }, 'Duplicated as a new draft') });
  if (can('content.edit')) {
    if (s === 'archived') menu.push({ label: 'Restore', icon: <ArchiveRestore />, onSelect: () => run('restore', () => contentService.restore(content.id), 'Restored') });
    else menu.push({ label: 'Archive', icon: <Archive />, onSelect: () => run('archive', () => contentService.archive(content.id), 'Archived', 'Removed from active views. History is kept.') });
  }
  if (can('content.delete')) menu.push({ label: 'Delete', icon: <Trash2 />, danger: true, separatorBefore: true, onSelect: () => setDeleteOpen(true) });

  let primary: React.ReactNode = null;
  if (s === 'awaiting_approval' && can('content.approve')) {
    primary = (
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setChangesOpen(true)}>
          Request changes
        </Button>
        <Button loading={busy === 'approve'} onClick={() => run('approve', () => contentService.approve(content.id), 'Approved', 'It can now be scheduled or published.')}>
          Approve
        </Button>
      </div>
    );
  } else if (['draft', 'changes_requested'].includes(s) && can('content.edit') && !eligible.ok) {
    primary = (
      <Button loading={busy === 'submit'} onClick={() => run('submit', () => contentService.submitForApproval(content.id), 'Submitted for approval')}>
        <Send className="size-4" /> Submit for approval
      </Button>
    );
  } else if (['approved', 'draft', 'failed'].includes(s) && can('content.schedule')) {
    primary = (
      <Button onClick={() => setScheduleOpen(true)} disabled={!eligible.ok}>
        <CalendarPlus className="size-4" /> {s === 'failed' ? 'Reschedule' : 'Schedule'}
      </Button>
    );
  }

  const dialogs = (
    <>
      <ScheduleContentDialog open={scheduleOpen} onOpenChange={setScheduleOpen} contentId={content.id} scheduleId={schedule?.id ?? null} />
      <ConfirmDialog
        open={publishOpen}
        onOpenChange={setPublishOpen}
        danger={false}
        title="Publish now?"
        confirmLabel="Publish (simulated)"
        description={
          <>
            <p>This simulates publishing “{content.title}”. Nothing is sent to any real platform.</p>
            {!channel.ok && <p className="mt-3 text-danger">{channel.reason} Publishing will fail.</p>}
          </>
        }
        onConfirm={() => run('publish', () => contentService.publishNow(content.id), 'Published (simulated)', 'Status, calendar and analytics have been updated.')}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this content?"
        confirmLabel="Delete"
        description={
          <>
            <p>“{content.title}” and its schedules will be removed from SIGNAL. This cannot be undone.</p>
            {s === 'published' && <p className="mt-3">Deleting this local record does <strong>not</strong> remove the post from {content.channel === 'blog' ? 'the website' : 'the external platform'}. Simulated performance history is kept for reporting.</p>}
            {s !== 'published' && <p className="mt-3">Prefer Archive if you might need it again.</p>}
          </>
        }
        onConfirm={async () => {
          await withToast(() => contentService.remove(content.id), 'Deleted');
          opts.onDeleted?.();
        }}
      />
      <Dialog
        open={changesOpen}
        onOpenChange={setChangesOpen}
        title="Request changes"
        description="Explain what needs to change. The author will be notified."
        footer={
          <>
            <Button variant="outline" onClick={() => setChangesOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                const ok = await withToast(() => contentService.requestChanges(content.id, note), 'Changes requested');
                if (ok) {
                  setChangesOpen(false);
                  setNote('');
                }
              }}
            >
              Send feedback
            </Button>
          </>
        }
      >
        <Field label="Feedback" required>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Please cite the verified figure before publishing." />
        </Field>
      </Dialog>
    </>
  );

  return { primary, menu, dialogs };
}

export function ContentRowMenu({ content, onPreview }: { content: Content; onPreview?: () => void }) {
  const { menu, dialogs } = useContentActions(content, { onPreview });
  return (
    <>
      <DropdownMenu
        label={`Actions for ${content.title}`}
        items={menu}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${content.title}`}>
            <MoreHorizontal className="size-5" />
          </Button>
        }
      />
      {dialogs}
    </>
  );
}
