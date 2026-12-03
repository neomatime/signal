import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import { z } from 'zod';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { ConfirmDialog, EmptyState } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Drawer } from '@/components/ui/drawer';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { UnderlineTabs } from '@/components/ui/tabs';
import { fadeUp } from '@/config/motion.config';
import { useDebounce } from '@/hooks/use-debounce';
import { useMediaUrl } from '@/hooks/use-media-url';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDate } from '@/lib/format';
import { saveMedia, validateUpload } from '@/lib/storage/media-db';
import { toast, withToast } from '@/lib/toast';
import { splitList } from '@/lib/utils';
import { contentService } from '@/services';
import { useContentStore } from '@/stores/content-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { BrandAsset, BrandAssetCategory } from '@/types/content.types';
import { AssetThumb } from '../components/content-thumb';

const CATEGORIES: { value: BrandAssetCategory; label: string }[] = [
  { value: 'logo', label: 'Logos' },
  { value: 'photography', label: 'Photography' },
  { value: 'video', label: 'Video' },
  { value: 'graphic', label: 'Graphics' },
  { value: 'template', label: 'Templates' },
  { value: 'guidelines', label: 'Guidelines' },
  { value: 'colour', label: 'Colours' },
  { value: 'tone', label: 'Tone of voice' },
  { value: 'messaging', label: 'Messaging' },
];
const TEXT_CATEGORIES: BrandAssetCategory[] = ['colour', 'tone', 'messaging', 'guidelines'];

const schema = z
  .object({
    name: z.string().trim().min(2, 'Name the asset (at least 2 characters).').max(80),
    category: z.enum(['logo', 'photography', 'video', 'guidelines', 'template', 'graphic', 'colour', 'tone', 'messaging']),
    description: z.string().max(300, 'Keep the description under 300 characters.'),
    value: z.string(),
    tags: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.category === 'colour' && !/^#[0-9a-f]{6}$/i.test(v.value.trim())) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Enter a hex colour such as #F05A40.' });
    if ((v.category === 'tone' || v.category === 'messaging') && v.value.trim().length < 5) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Add the guidance text.' });
  });
type Values = z.infer<typeof schema>;

export default function BrandLibraryPage() {
  const [params, setParams] = useSearchParams();
  const assets = useContentStore((s) => s.assets);
  const contents = useContentStore((s) => s.contents);
  const { can } = usePermissions();
  const tz = useTimeZone();
  const [tab, setTab] = useState<'all' | BrandAssetCategory>('all');
  const [q, setQ] = useState('');
  const query = useDebounce(q, 200).toLowerCase().trim();
  const [editing, setEditing] = useState<BrandAsset | 'new' | null>(params.get('upload') ? 'new' : null);
  const [deleting, setDeleting] = useState<BrandAsset | null>(null);
  const selected = assets.find((a) => a.id === params.get('asset')) ?? null;

  const list = useMemo(() => assets.filter((a) => (tab === 'all' || a.category === tab) && (!query || `${a.name} ${a.description} ${a.tags.join(' ')}`.toLowerCase().includes(query))).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [assets, tab, query]);
  const usage = (id: string) => contents.filter((c) => c.assetIds.includes(id)).length;
  const select = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set('asset', id);
    else next.delete('asset');
    next.delete('upload');
    setParams(next, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        back={{ to: '/content-studio', label: 'Content Studio' }}
        title="Brand Library"
        description="Logos, imagery, colours and voice — the single source for on-brand content."
        actions={
          can('assets.manage') && (
            <Button size="lg" onClick={() => setEditing('new')}>
              <Plus className="size-5" strokeWidth={1.5} /> Add asset
            </Button>
          )
        }
      />
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <UnderlineTabs
            label="Asset categories"
            value={tab}
            onChange={setTab}
            items={[{ value: 'all', label: 'All', count: assets.length }, ...CATEGORIES.map((c) => ({ value: c.value, label: c.label, count: assets.filter((a) => a.category === c.value).length })).filter((c) => c.count > 0)]}
          />
          <div className="relative lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search assets" aria-label="Search assets" className="h-9 w-full rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised pl-9 pr-3 text-sm focus:border-accent focus:outline-none" />
          </div>
        </div>
        {list.length === 0 ? (
          <EmptyState title={q || tab !== 'all' ? 'No assets match' : 'No brand assets yet'} description="Upload logos, photography and guidance so every piece of content stays on brand." action={can('assets.manage') ? <Button onClick={() => setEditing('new')}>Add asset</Button> : undefined} />
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {list.map((a) => (
              <motion.li key={a.id} variants={fadeUp} initial="hidden" animate="show" layout>
                <button type="button" onClick={() => select(a.id)} className="group block w-full text-left">
                  <div className="overflow-hidden rounded-[var(--radius-sm)]">
                    <AssetThumb asset={a} className="aspect-[1.1] w-full transition-transform duration-300 group-hover:scale-[1.04]" />
                  </div>
                  <p className="mt-2 truncate text-sm text-fg group-hover:text-accent">{a.name}</p>
                  <p className="text-xs capitalize text-fg-muted">{CATEGORIES.find((c) => c.value === a.category)?.label}</p>
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </Card>

      <Drawer open={!!selected} onOpenChange={(o) => !o && select(null)} title={selected?.name ?? ''} description={selected ? CATEGORIES.find((c) => c.value === selected.category)?.label : undefined}
        footer={selected && can('assets.manage') ? (
          <>
            <Button variant="danger" onClick={() => setDeleting(selected)}>
              <Trash2 className="size-4" /> Delete
            </Button>
            <Button onClick={() => setEditing(selected)}>
              <Pencil className="size-4" /> Edit
            </Button>
          </>
        ) : undefined}
      >
        {selected && (
          <div className="space-y-5">
            <AssetPreview asset={selected} />
            {selected.description && <p className="text-sm text-fg-muted">{selected.description}</p>}
            {selected.value && selected.category !== 'colour' && <blockquote className="border-l-2 border-accent pl-4 text-sm text-fg">{selected.value}</blockquote>}
            {selected.value && selected.category === 'colour' && <p className="font-mono text-sm text-fg">{selected.value.toUpperCase()}</p>}
            {selected.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selected.tags.map((t) => <Badge key={t}>{t}</Badge>)}
              </div>
            )}
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-xs text-fg-muted">Used in</dt><dd className="mt-1 text-fg">{usage(selected.id)} content item(s)</dd></div>
              <div><dt className="text-xs text-fg-muted">Updated</dt><dd className="mt-1 text-fg">{formatDate(selected.updatedAt, tz)}</dd></div>
            </dl>
          </div>
        )}
      </Drawer>

      <AssetFormDialog editing={editing} onClose={() => setEditing(null)} onSaved={(a) => select(a.id)} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this asset?"
        confirmLabel="Delete asset"
        description={
          deleting && (
            <>
              <p>“{deleting.name}” will be removed from the Brand Library{deleting.mediaKey ? ' and its uploaded file deleted from this browser' : ''}.</p>
              {usage(deleting.id) > 0 && <p className="mt-3">It is linked to {usage(deleting.id)} content item(s). Those links will be removed; the content itself is kept.</p>}
            </>
          )
        }
        onConfirm={async () => {
          await withToast(() => contentService.removeAsset(deleting!.id), 'Asset deleted');
          select(null);
        }}
      />
    </PageContainer>
  );
}

function AssetPreview({ asset }: { asset: BrandAsset }) {
  const url = useMediaUrl(asset.mediaKey, asset.url);
  if (url && asset.mimeType?.startsWith('video/')) return <video src={url} controls className="w-full rounded-[var(--radius-sm)]" />;
  if (url && asset.mimeType === 'application/pdf')
    return (
      <a href={url} target="_blank" rel="noreferrer" className="block rounded-[var(--radius-sm)] border border-line p-6 text-center text-sm text-fg hover:border-accent">
        Open PDF
      </a>
    );
  return <AssetThumb asset={asset} className="aspect-[1.4] w-full" />;
}

function AssetFormDialog({ editing, onClose, onSaved }: { editing: BrandAsset | 'new' | null; onClose: () => void; onSaved: (a: BrandAsset) => void }) {
  const existing = editing && editing !== 'new' ? editing : null;
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, control, handleSubmit, reset, watch, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', category: 'photography', description: '', value: '', tags: '' } });
  const category = watch('category');

  useEffect(() => {
    if (!editing) return;
    setFile(null);
    setFileError(null);
    reset(existing ? { name: existing.name, category: existing.category, description: existing.description, value: existing.value ?? '', tags: existing.tags.join(', ') } : { name: '', category: 'photography', description: '', value: '', tags: '' });
  }, [editing, existing, reset]);

  const needsFile = !TEXT_CATEGORIES.includes(category) && !existing?.url && !existing?.mediaKey;
  const submit = handleSubmit(async (v) => {
    if (needsFile && !file) return setFileError('Choose a file to upload.');
    try {
      const mediaKey = file ? await saveMedia(file) : (existing?.mediaKey ?? null);
      const saved = contentService.saveAsset({
        id: existing?.id,
        name: v.name.trim(),
        category: v.category,
        description: v.description.trim(),
        value: v.value.trim() || null,
        tags: splitList(v.tags),
        url: file ? null : (existing?.url ?? null),
        mediaKey,
        mimeType: file ? file.type : (existing?.mimeType ?? null),
      });
      toast.success(existing ? 'Asset updated' : 'Asset added', { description: file ? 'File stored locally in this browser.' : undefined });
      onClose();
      onSaved(saved);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save the asset.');
    }
  });

  return (
    <Dialog
      open={!!editing}
      onOpenChange={(o) => !o && onClose()}
      title={existing ? 'Edit asset' : 'Add brand asset'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={formState.isSubmitting}>{existing ? 'Save changes' : 'Add asset'}</Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Name" required error={formState.errors.name?.message}>
          <Input {...register('name')} />
        </Field>
        <Controller control={control} name="category" render={({ field }) => (
          <Field label="Category" required>
            <Select value={field.value} onValueChange={field.onChange} options={CATEGORIES} />
          </Field>
        )} />
        {!TEXT_CATEGORIES.includes(category) || category === 'guidelines' ? (
          <div>
            <p className="mb-1.5 text-sm text-fg">File {needsFile && <span className="text-accent">*</span>}</p>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept="image/*,video/mp4,video/webm,application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                const err = validateUpload(f);
                setFileError(err);
                setFile(err ? null : f);
              }}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" /> {file ? 'Replace file' : existing?.url || existing?.mediaKey ? 'Replace file' : 'Choose file'}
            </Button>
            <p className="mt-2 text-xs text-fg-muted">{file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Images, MP4/WebM video or PDF, up to 8 MB. Stored locally.'}</p>
            {fileError && <p role="alert" className="mt-1 text-xs text-danger">{fileError}</p>}
          </div>
        ) : null}
        {TEXT_CATEGORIES.includes(category) && (
          <Field label={category === 'colour' ? 'Hex value' : 'Guidance'} required={category !== 'guidelines'} error={formState.errors.value?.message}>
            {category === 'colour' ? <Input {...register('value')} placeholder="#F05A40" /> : <Textarea rows={4} {...register('value')} />}
          </Field>
        )}
        <Field label="Description" error={formState.errors.description?.message}>
          <Textarea rows={3} {...register('description')} />
        </Field>
        <Field label="Tags" hint="Comma separated.">
          <Input {...register('tags')} placeholder="logo, dark surfaces" />
        </Field>
      </form>
    </Dialog>
  );
}
