import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarPlus, Check, Eye, ImagePlus, MoreHorizontal, Paperclip, Send, ShieldAlert, Sparkles, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useBlocker, useNavigate, useParams, useSearchParams } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { ConfirmDialog, EmptyState, StatusBadge } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Drawer } from '@/components/ui/drawer';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Checkbox, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { IMAGE_POOL } from '@/data/seed/content';
import { useMediaUrl } from '@/hooks/use-media-url';
import { usePermissions } from '@/hooks/use-permissions';
import { detectSensitiveCategory, isApprovedForCurrentVersion, MANDATORY_CATEGORIES, MANDATORY_CATEGORY_IDS, needsApproval } from '@/lib/approval';
import { deleteMedia, saveMedia, validateUpload } from '@/lib/storage/media-db';
import { toast, withToast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { agentService, contentService, type ContentInput } from '@/services';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { MandatoryCategory } from '@/types/agent.types';
import type { Content } from '@/types/content.types';
import { ScheduleContentDialog } from '@/features/calendar/components/schedule-content-dialog';
import { useContentActions } from '../components/content-actions';
import { ContentPreview } from '../components/content-preview';
import { AssetThumb } from '../components/content-thumb';
import { CONTENT_TYPE_IDS, CONTENT_TYPES } from '../content-meta';
import { contentSchema, parseHashtags, type ContentFormValues } from '../schemas/content.schema';

const REWRITE = [
  { value: 'shorter', label: 'Make it shorter' },
  { value: 'clearer', label: 'Make it clearer' },
  { value: 'on_brand', label: 'Align to brand voice' },
  { value: 'more_formal', label: 'More formal' },
] as const;

function toValues(c?: Partial<Content>): ContentFormValues {
  return {
    title: c?.title ?? '',
    summary: c?.summary ?? '',
    type: c?.type ?? 'social_post',
    channel: c?.channel ?? 'linkedin',
    body: c?.body ?? '',
    hashtags: (c?.hashtags ?? []).join(' '),
    campaignId: c?.campaignId ?? '',
    thumbnail: c?.thumbnail ?? '',
    sensitiveCategory: c?.sensitiveCategory ?? '',
    requiresApproval: c?.requiresApproval ?? false,
  };
}

export default function ContentEditorPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const content = useContentStore((s) => (id ? s.contents.find((c) => c.id === id) : undefined));
  const templates = useContentStore((s) => s.templates);
  const template = templates.find((t) => t.id === params.get('template'));
  if (id && !content) {
    return (
      <PageContainer>
        <PageHeader title="Content not found" back={{ to: '/content-studio', label: 'Content Studio' }} />
        <EmptyState title="This content no longer exists" description="It may have been deleted." action={<Button onClick={() => navigate('/content-studio')}>Back to Content Studio</Button>} />
      </PageContainer>
    );
  }
  return <Editor key={id ?? `new-${template?.id ?? ''}`} content={content} template={template} campaignParam={params.get('campaign')} />;
}

function Editor({ content, template, campaignParam }: { content?: Content; template?: { id: string; name: string; type: Content['type']; channel: Content['channel']; body: string; hashtags: string[] }; campaignParam: string | null }) {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const workspace = useWorkspaceStore((s) => s.workspace);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const assets = useContentStore((s) => s.assets);
  const isNew = !content;
  const readOnly = content ? content.status === 'published' || content.status === 'archived' || !can('content.edit') : !can('content.create');

  const initial = useMemo(
    () =>
      toValues(
        content ?? (template ? { title: template.name, type: template.type, channel: template.channel, body: template.body, hashtags: template.hashtags, thumbnail: IMAGE_POOL[0], campaignId: campaignParam } : { thumbnail: IMAGE_POOL[8], campaignId: campaignParam }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const form = useForm<ContentFormValues>({ resolver: zodResolver(contentSchema), defaultValues: initial, mode: 'onBlur' });
  const { register, control, handleSubmit, formState, setValue, reset, getValues } = form;
  const [assetIds, setAssetIds] = useState<string[]>(content?.assetIds ?? []);
  const [mediaKeys, setMediaKeys] = useState<string[]>(content?.mediaKeys ?? []);
  const [busy, setBusy] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [assetsOpen, setAssetsOpen] = useState(false);
  const [scheduleFor, setScheduleFor] = useState<string | null>(null);
  const [publishFor, setPublishFor] = useState<string | null>(null);
  const allowNav = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const w = useWatch({ control });
  const detected = detectSensitiveCategory(`${w.title ?? ''} ${w.body ?? ''} ${w.hashtags ?? ''}`);
  const effectiveCategory = (w.sensitiveCategory || detected || null) as MandatoryCategory | null;
  const extrasDirty = JSON.stringify(assetIds) !== JSON.stringify(content?.assetIds ?? []) || JSON.stringify(mediaKeys) !== JSON.stringify(content?.mediaKeys ?? []);
  const dirty = (formState.isDirty || extrasDirty) && !readOnly;
  const approvalNeeded = needsApproval({ requiresApproval: !!w.requiresApproval, sensitiveCategory: effectiveCategory }, workspace);
  const wasApproved = content ? isApprovedForCurrentVersion(content) || content.status === 'scheduled' : false;

  useEffect(() => {
    if (detected && !getValues('sensitiveCategory')) setValue('sensitiveCategory', detected, { shouldDirty: true });
  }, [detected, getValues, setValue]);

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !allowNav.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const actions = useContentActions(content, { onDeleted: () => { allowNav.current = true; navigate('/content-studio', { replace: true }); } });
  const media = useMediaUrl(mediaKeys[0], null);
  const previewImage = media ?? (w.thumbnail || null);

  const toInput = (v: ContentFormValues): ContentInput => ({
    title: v.title.trim(),
    summary: v.summary.trim(),
    type: v.type,
    channel: v.channel,
    body: v.body.trim(),
    hashtags: parseHashtags(v.hashtags),
    assetIds,
    mediaKeys,
    thumbnail: v.thumbnail || null,
    campaignId: v.campaignId || null,
    requiresApproval: v.requiresApproval,
    sensitiveCategory: (v.sensitiveCategory || detectSensitiveCategory(`${v.title} ${v.body} ${v.hashtags}`) || null) as MandatoryCategory | null,
  });

  /** Persist the form. Returns the saved content id, or null when validation or the service fails. */
  const persist = (after?: (saved: Content) => void | Promise<void>, key = 'save') =>
    handleSubmit(
      async (v) => {
        setBusy(key);
        try {
          const input = toInput(v);
          let saved: Content;
          if (content) {
            const res = contentService.update(content.id, input);
            saved = res.content;
            if (res.approvalInvalidated) toast.warning('Approval invalidated', { description: 'Substantive changes need re-approval. Any schedules were cancelled.' });
          } else saved = contentService.create(input);
          reset(toValues(saved));
          if (after) await after(saved);
          else toast.success(isNew ? 'Draft created' : 'Changes saved');
          if (isNew) {
            allowNav.current = true;
            navigate(`/content-studio/content/${saved.id}/edit`, { replace: true });
          }
        } catch (e) {
          toast.error(e instanceof Error ? e.message : 'Could not save.');
        } finally {
          setBusy(null);
        }
      },
      () => toast.error('Please fix the highlighted fields.'),
    )();

  const submitForApproval = () => persist(async (s) => void (await withToast(() => contentService.submitForApproval(s.id), 'Submitted for approval', { description: 'Approvers have been notified.' })), 'submit');
  const schedule = () => persist((s) => setScheduleFor(s.id), 'schedule');
  const publish = () => persist((s) => setPublishFor(s.id), 'publish');

  const rewrite = async (style: (typeof REWRITE)[number]['value']) => {
    setBusy('rewrite');
    try {
      setValue('body', await agentService.rewrite(getValues('body'), style), { shouldDirty: true, shouldValidate: true });
      toast.success('Rewritten with SIGNAL AI', { description: 'Simulated — review the result before saving.' });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Rewrite failed.');
    } finally {
      setBusy(null);
    }
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const file = files[0];
    const err = validateUpload(file);
    if (err) return void toast.error(err);
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return void toast.error('Attach images or video to content. Add PDFs to the Brand Library.');
    const key = await saveMedia(file);
    setMediaKeys([key]);
    toast.success('Media attached', { description: 'Stored locally in this browser.' });
  };

  const removeMedia = async () => {
    const [key] = mediaKeys;
    setMediaKeys([]);
    if (key && !content?.mediaKeys.includes(key)) await deleteMedia(key);
  };

  const bodyLen = (w.body ?? '').length;
  const limit = CHANNELS[(w.channel ?? 'linkedin') as Content['channel']].captionLimit;
  const s = content?.status;
  const canSchedule = can('content.schedule') && !readOnly;
  const canPublish = can('content.publish') && !readOnly;
  const approvedOk = !approvalNeeded || (wasApproved && !dirty);

  return (
    <PageContainer>
      <PageHeader
        back={{ to: content ? `/content-studio/content/${content.id}` : '/content-studio', label: content ? 'Back to content' : 'Content Studio' }}
        title={isNew ? (template ? `New from “${template.name}”` : 'New content') : 'Edit content'}
        description={content ? <span className="inline-flex items-center gap-3">Version {content.version} <StatusBadge status={content.status} /></span> : 'Draft, preview and send for approval.'}
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => setPreviewOpen(true)} className="xl:hidden">
              <Eye className="size-4" /> Preview
            </Button>
            {!readOnly && (
              <Button size="lg" onClick={() => persist()} loading={busy === 'save'} disabled={!dirty && !isNew}>
                <Check className="size-4" /> Save draft
              </Button>
            )}
            {content && actions.menu.length > 0 && (
              <DropdownMenu
                label="More actions"
                items={actions.menu.filter((m) => m.label !== 'Edit')}
                trigger={
                  <Button variant="outline" size="icon" aria-label="More actions">
                    <MoreHorizontal className="size-5" />
                  </Button>
                }
              />
            )}
          </>
        }
      />

      {readOnly && (
        <div role="status" className="mb-6 rounded-[var(--radius-md)] border border-line bg-surface-muted px-5 py-4 text-sm text-fg-muted">
          {content?.status === 'published' ? 'Published content is read-only. Duplicate it to create a new version.' : content?.status === 'archived' ? 'Archived content is read-only. Restore it to edit.' : 'Your role can view this content but not edit it.'}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); void persist(); }} noValidate className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <fieldset disabled={readOnly} className="min-w-0 space-y-6">
          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Content" description="Write once, preview per channel." />
            <Field label="Title" required error={formState.errors.title?.message}>
              <Input {...register('title')} placeholder="e.g. Building a Smarter Tomorrow" />
            </Field>
            <Field label="Summary" hint="A one-line description shown in the library." error={formState.errors.summary?.message}>
              <Input {...register('summary')} placeholder="Innovation in mining technology." />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Controller control={control} name="type" render={({ field }) => (
                <Field label="Content type" required>
                  <Select value={field.value} onValueChange={field.onChange} options={CONTENT_TYPE_IDS.map((t) => ({ value: t, label: CONTENT_TYPES[t].label }))} disabled={readOnly} />
                </Field>
              )} />
              <Controller control={control} name="channel" render={({ field }) => (
                <Field label="Channel" required hint={field.value === 'blog' ? 'Owned website channel.' : undefined}>
                  <Select value={field.value} onValueChange={(v) => field.onChange(v)} options={Object.values(CHANNELS).map((c) => ({ value: c.id, label: c.label }))} disabled={readOnly} />
                </Field>
              )} />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="body" className="text-sm text-fg">
                  Body <span className="text-accent" aria-hidden>*</span>
                </label>
                {!readOnly && (
                  <DropdownMenu
                    label="Rewrite with SIGNAL AI"
                    items={REWRITE.map((r) => ({ label: r.label, onSelect: () => void rewrite(r.value) }))}
                    trigger={
                      <Button type="button" variant="ghost" size="sm" loading={busy === 'rewrite'}>
                        <Sparkles className="size-4 text-accent" /> Rewrite
                      </Button>
                    }
                  />
                )}
              </div>
              <Textarea id="body" rows={10} {...register('body')} aria-invalid={!!formState.errors.body} aria-describedby="body-meta" placeholder="Write your post…" />
              <div id="body-meta" className="mt-1.5 flex justify-between gap-3 text-xs">
                <span className="text-danger" role={formState.errors.body ? 'alert' : undefined}>{formState.errors.body?.message}</span>
                <span className={cn(bodyLen > limit ? 'text-danger' : 'text-fg-subtle')}>
                  {bodyLen.toLocaleString()} / {limit.toLocaleString()}
                </span>
              </div>
            </div>
            <Field label="Hashtags" hint="Separate with spaces or commas." error={formState.errors.hashtags?.message}>
              <Input {...register('hashtags')} placeholder="#MiningInnovation #HIMARK" />
            </Field>
            <Controller control={control} name="campaignId" render={({ field }) => (
              <Field label="Campaign">
                <Select value={field.value || 'none'} onValueChange={(v) => field.onChange(v === 'none' ? '' : v)} options={[{ value: 'none', label: 'No campaign' }, ...campaigns.filter((c) => c.status !== 'archived' || c.id === field.value).map((c) => ({ value: c.id, label: c.name }))]} disabled={readOnly} />
              </Field>
            )} />
          </Card>

          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Media & assets" description="Uploads are stored locally in this browser (IndexedDB)." />
            <div>
              <p className="mb-2 text-sm text-fg">Cover image</p>
              {mediaKeys.length > 0 ? (
                <div className="flex items-center gap-4">
                  {media && <img src={media} alt="Uploaded media" className="h-20 w-32 rounded-[var(--radius-sm)] object-cover" />}
                  <Button type="button" variant="outline" size="sm" onClick={removeMedia}>
                    <X className="size-4" /> Remove upload
                  </Button>
                </div>
              ) : (
                <Controller control={control} name="thumbnail" render={({ field }) => (
                  <div role="radiogroup" aria-label="Cover image" className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                    {IMAGE_POOL.slice(0, 12).map((src) => (
                      <button key={src} type="button" role="radio" aria-checked={field.value === src} aria-label={src.split('/').pop()?.replace('.webp', '').replace(/-/g, ' ')} onClick={() => field.onChange(src)} className={cn('shrink-0 overflow-hidden rounded-[var(--radius-sm)] ring-offset-2 ring-offset-surface transition', field.value === src ? 'ring-2 ring-accent' : 'opacity-80 hover:opacity-100')}>
                        <img src={src} alt="" className="h-14 w-20 object-cover" />
                      </button>
                    ))}
                  </div>
                )} />
              )}
              <div className="mt-3 flex flex-wrap gap-3">
                <input ref={fileRef} type="file" accept="image/*,video/mp4,video/webm" className="hidden" onChange={(e) => { void upload(e.target.files); e.target.value = ''; }} />
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                  <Upload className="size-4" /> Upload image or video
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setAssetsOpen(true)}>
                  <Paperclip className="size-4" /> Attach brand assets {assetIds.length > 0 && `(${assetIds.length})`}
                </Button>
              </div>
              <p className="mt-2 text-xs text-fg-subtle">PNG, JPG, WebP, GIF, MP4 or WebM up to 8 MB.</p>
            </div>
            {assetIds.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {assetIds.map((aid) => {
                  const a = assets.find((x) => x.id === aid);
                  if (!a) return null;
                  return (
                    <li key={aid} className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-line py-1 pl-1 pr-2 text-sm">
                      <AssetThumb asset={a} className="size-8" />
                      {a.name}
                      <button type="button" aria-label={`Detach ${a.name}`} onClick={() => setAssetIds(assetIds.filter((x) => x !== aid))} className="text-fg-muted hover:text-danger">
                        <X className="size-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Approval" description="Sensitive categories always need a human approver." />
            <Controller control={control} name="sensitiveCategory" render={({ field }) => (
              <Field label="Sensitive category" hint={detected ? `Auto-detected “${MANDATORY_CATEGORIES[detected].label}”. Auto-detected categories cannot be removed — edit the wording if it was flagged incorrectly.` : 'Choose one if this content needs mandatory review.'}>
                <Select value={field.value || 'none'} onValueChange={(v) => field.onChange(v === 'none' ? '' : v)} options={[{ value: 'none', label: 'None', disabled: !!detected }, ...MANDATORY_CATEGORY_IDS.map((c) => ({ value: c, label: MANDATORY_CATEGORIES[c].label }))]} disabled={readOnly} />
              </Field>
            )} />
            <Controller control={control} name="requiresApproval" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} label="Always require approval for this content" disabled={readOnly} />} />
            <div className={cn('flex gap-3 rounded-[var(--radius-sm)] p-4 text-sm', approvalNeeded ? 'bg-warning-soft text-fg' : 'bg-surface-muted text-fg-muted')}>
              <ShieldAlert className="mt-0.5 size-4 shrink-0" />
              <p>
                {approvalNeeded
                  ? effectiveCategory
                    ? `${MANDATORY_CATEGORIES[effectiveCategory].label}: human approval is required before scheduling or publishing.`
                    : workspace.publishing.approvalRequired && !w.requiresApproval
                      ? 'Workspace policy requires approval for all content.'
                      : 'Approval is required before scheduling or publishing.'
                  : 'No approval needed — this can be scheduled once saved.'}
                {wasApproved && dirty && ' Saving substantive changes will invalidate the current approval and cancel any schedule.'}
              </p>
            </div>
          </Card>

          {!readOnly && (
            <div className="flex flex-wrap justify-end gap-3">
              {approvalNeeded && !approvedOk && s !== 'awaiting_approval' && (
                <Button type="button" variant="outline" onClick={submitForApproval} loading={busy === 'submit'}>
                  <Send className="size-4" /> Submit for approval
                </Button>
              )}
              {canSchedule && (
                <Button type="button" variant="outline" onClick={schedule} loading={busy === 'schedule'} disabled={!approvedOk}>
                  <CalendarPlus className="size-4" /> Schedule
                </Button>
              )}
              {canPublish && (
                <Button type="button" variant="secondary" onClick={publish} loading={busy === 'publish'} disabled={!approvedOk}>
                  Publish now
                </Button>
              )}
              <Button type="submit" loading={busy === 'save'}>
                <Check className="size-4" /> Save draft
              </Button>
            </div>
          )}
          {!readOnly && !approvedOk && <p className="text-right text-xs text-fg-muted">Schedule and Publish unlock once the current version is approved.</p>}
        </fieldset>

        <aside className="hidden xl:block">
          <div className="sticky top-24 space-y-3">
            <p className="type-label text-fg">Preview</p>
            <ContentPreview channel={(w.channel ?? 'linkedin') as Content['channel']} title={w.title ?? ''} body={w.body ?? ''} hashtags={parseHashtags(w.hashtags ?? '')} image={previewImage} />
            <p className="text-xs text-fg-subtle">Illustrative preview — each platform renders posts differently.</p>
          </div>
        </aside>
      </form>

      <Drawer open={previewOpen} onOpenChange={setPreviewOpen} title="Preview" description="Illustrative preview — each platform renders posts differently.">
        <ContentPreview channel={(w.channel ?? 'linkedin') as Content['channel']} title={w.title ?? ''} body={w.body ?? ''} hashtags={parseHashtags(w.hashtags ?? '')} image={previewImage} />
      </Drawer>

      <Dialog open={assetsOpen} onOpenChange={setAssetsOpen} title="Attach brand assets" description="Linked assets stay in the Brand Library; content keeps a reference." size="lg" footer={<Button onClick={() => setAssetsOpen(false)}>Done</Button>}>
        {assets.length === 0 ? (
          <EmptyState icon={<ImagePlus />} title="No brand assets yet" description="Upload assets in the Brand Library." />
        ) : (
          <ul className="grid max-h-[50vh] gap-2 overflow-y-auto sm:grid-cols-2">
            {assets.map((a) => (
              <li key={a.id} className="flex items-center gap-3 rounded-[var(--radius-sm)] border border-line p-2">
                <AssetThumb asset={a} className="size-10 shrink-0" />
                <Checkbox checked={assetIds.includes(a.id)} onCheckedChange={(v) => setAssetIds(v ? [...assetIds, a.id] : assetIds.filter((x) => x !== a.id))} label={<span className="text-sm">{a.name}</span>} />
              </li>
            ))}
          </ul>
        )}
      </Dialog>

      {scheduleFor && <ScheduleContentDialog open onOpenChange={(o) => !o && setScheduleFor(null)} contentId={scheduleFor} onDone={() => { allowNav.current = true; navigate(`/content-studio/content/${scheduleFor}`); }} />}
      <ConfirmDialog
        open={!!publishFor}
        onOpenChange={(o) => !o && setPublishFor(null)}
        danger={false}
        title="Publish now?"
        confirmLabel="Publish (simulated)"
        description="This simulates publishing. Nothing is sent to any real platform. Status, calendar and analytics will update."
        onConfirm={async () => {
          const id = publishFor!;
          const ok = await withToast(() => contentService.publishNow(id), 'Published (simulated)');
          if (ok) {
            allowNav.current = true;
            navigate(`/content-studio/content/${id}`);
          }
        }}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(o) => !o && blocker.state === 'blocked' && blocker.reset()}
        title="Discard unsaved changes?"
        confirmLabel="Discard"
        description="You have unsaved changes. Leaving now will lose them."
        onConfirm={() => { if (blocker.state === 'blocked') blocker.proceed(); }}
      />
      {actions.dialogs}
    </PageContainer>
  );
}
