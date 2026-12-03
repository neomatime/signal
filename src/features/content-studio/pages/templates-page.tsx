import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, FilePlus2, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { ChannelLabel } from '@/components/shared/channel-icon';
import { ConfirmDialog, EmptyState } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDate } from '@/lib/format';
import { toast, withToast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { contentService } from '@/services';
import { useContentStore } from '@/stores/content-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { ContentTemplate } from '@/types/content.types';
import { CONTENT_TYPE_IDS, CONTENT_TYPES } from '../content-meta';
import { parseHashtags } from '../schemas/content.schema';

const schema = z
  .object({
    name: z.string().trim().min(3, 'Name the template (at least 3 characters).').max(80),
    description: z.string().trim().max(200, 'Keep the description under 200 characters.'),
    type: z.enum(['social_post', 'blog_article', 'newsletter', 'social_graphic', 'campaign_copy', 'announcement']),
    channel: z.enum(['linkedin', 'instagram', 'x', 'youtube', 'facebook', 'blog', 'newsletter']),
    body: z.string().trim().min(10, 'Add the template body (at least 10 characters).'),
    hashtags: z.string(),
  })
  .superRefine((v, ctx) => {
    const lim = CHANNELS[v.channel].captionLimit;
    if (v.body.length > lim) ctx.addIssue({ code: 'custom', path: ['body'], message: `${CHANNELS[v.channel].label} allows up to ${lim.toLocaleString()} characters.` });
  });
type Values = z.infer<typeof schema>;

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const templates = useContentStore((s) => s.templates);
  const { can } = usePermissions();
  const tz = useTimeZone();
  const [editing, setEditing] = useState<ContentTemplate | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ContentTemplate | null>(null);
  const focus = params.get('template');

  useEffect(() => {
    if (!focus) return;
    document.getElementById(`tpl-${focus}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [focus]);

  const manage = can('templates.manage');
  return (
    <PageContainer>
      <PageHeader
        back={{ to: '/content-studio', label: 'Content Studio' }}
        title="Templates"
        description="Reusable starting points for consistent, on-brand content."
        actions={
          manage && (
            <Button size="lg" onClick={() => setEditing('new')}>
              <Plus className="size-5" strokeWidth={1.5} /> New template
            </Button>
          )
        }
      />
      {templates.length === 0 ? (
        <Card>
          <EmptyState title="No templates yet" description="Save a structure you reuse often — a weekly insight, a product update or an event announcement." action={manage ? <Button onClick={() => setEditing('new')}>New template</Button> : undefined} />
        </Card>
      ) : (
        <Stagger className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <StaggerItem key={t.id}>
              <Card id={`tpl-${t.id}`} interactive className={cn('flex h-full flex-col p-6', focus === t.id && 'ring-2 ring-accent')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="type-label text-[11px] text-fg-muted">{CONTENT_TYPES[t.type].label}</p>
                    <h2 className="mt-2 text-lg text-fg">{t.name}</h2>
                  </div>
                  <DropdownMenu
                    label={`Actions for ${t.name}`}
                    trigger={
                      <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${t.name}`}>
                        <MoreHorizontal className="size-5" />
                      </Button>
                    }
                    items={[
                      { label: 'Use template', icon: <FilePlus2 />, disabled: !can('content.create'), onSelect: () => navigate(`/content-studio/new?template=${t.id}`) },
                      ...(manage
                        ? [
                            { label: 'Edit', icon: <Pencil />, onSelect: () => setEditing(t) },
                            { label: 'Duplicate', icon: <Copy />, onSelect: () => void withToast(() => contentService.saveTemplate({ name: `${t.name} (copy)`, description: t.description, type: t.type, channel: t.channel, body: t.body, hashtags: t.hashtags }), 'Template duplicated') },
                            { label: 'Delete', icon: <Trash2 />, danger: true, separatorBefore: true, onSelect: () => setDeleting(t) },
                          ]
                        : []),
                    ]}
                  />
                </div>
                <p className="mt-2 text-sm text-fg-muted">{t.description}</p>
                <p className="mt-4 line-clamp-4 flex-1 whitespace-pre-wrap text-sm text-fg">{t.body}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-fg-muted">
                  <ChannelLabel channel={t.channel} />
                  <span>Updated {formatDate(t.updatedAt, tz)}</span>
                </div>
                <Button variant="outline" className="mt-4" disabled={!can('content.create')} onClick={() => navigate(`/content-studio/new?template=${t.id}`)}>
                  Use template
                </Button>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <TemplateDialog editing={editing} onClose={() => setEditing(null)} onSaved={(t) => setParams({ template: t.id }, { replace: true })} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this template?"
        confirmLabel="Delete template"
        description={<p>“{deleting?.name}” will be removed. Content already created from it is not affected.</p>}
        onConfirm={async () => {
          await withToast(() => contentService.removeTemplate(deleting!.id), 'Template deleted');
        }}
      />
    </PageContainer>
  );
}

function TemplateDialog({ editing, onClose, onSaved }: { editing: ContentTemplate | 'new' | null; onClose: () => void; onSaved: (t: ContentTemplate) => void }) {
  const existing = editing && editing !== 'new' ? editing : null;
  const { register, control, handleSubmit, reset, formState } = useForm<Values>({ resolver: zodResolver(schema) });
  useEffect(() => {
    if (!editing) return;
    reset(existing ? { name: existing.name, description: existing.description, type: existing.type, channel: existing.channel, body: existing.body, hashtags: existing.hashtags.join(' ') } : { name: '', description: '', type: 'social_post', channel: 'linkedin', body: '', hashtags: '' });
  }, [editing, existing, reset]);

  const submit = handleSubmit((v) => {
    try {
      const saved = contentService.saveTemplate({ id: existing?.id, name: v.name.trim(), description: v.description.trim(), type: v.type, channel: v.channel, body: v.body.trim(), hashtags: parseHashtags(v.hashtags) });
      toast.success(existing ? 'Template updated' : 'Template created');
      onClose();
      onSaved(saved);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save the template.');
    }
  });

  return (
    <Dialog
      open={!!editing}
      onOpenChange={(o) => !o && onClose()}
      title={existing ? 'Edit template' : 'New template'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit}>{existing ? 'Save changes' : 'Create template'}</Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Name" required error={formState.errors.name?.message}>
          <Input {...register('name')} />
        </Field>
        <Field label="Description" error={formState.errors.description?.message}>
          <Input {...register('description')} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Controller control={control} name="type" render={({ field }) => (
            <Field label="Content type" required>
              <Select value={field.value} onValueChange={field.onChange} options={CONTENT_TYPE_IDS.map((t) => ({ value: t, label: CONTENT_TYPES[t].label }))} />
            </Field>
          )} />
          <Controller control={control} name="channel" render={({ field }) => (
            <Field label="Channel" required>
              <Select value={field.value} onValueChange={field.onChange} options={Object.values(CHANNELS).map((c) => ({ value: c.id, label: c.label }))} />
            </Field>
          )} />
        </div>
        <Field label="Body" required hint="Use [placeholders] for parts to fill in." error={formState.errors.body?.message}>
          <Textarea rows={8} {...register('body')} />
        </Field>
        <Field label="Hashtags">
          <Input {...register('hashtags')} />
        </Field>
      </form>
    </Dialog>
  );
}
