import { FileText } from 'lucide-react';
import { useMediaUrl } from '@/hooks/use-media-url';
import { cn } from '@/lib/utils';
import type { BrandAsset, Content } from '@/types/content.types';

/** Content thumbnail: uploaded media (IndexedDB) first, then the stored thumbnail URL. */
export function ContentThumb({ content, className }: { content: Pick<Content, 'mediaKeys' | 'thumbnail' | 'title'>; className?: string }) {
  const url = useMediaUrl(content.mediaKeys[0], content.thumbnail);
  return url ? (
    <img src={url} alt="" loading="lazy" className={cn('rounded-[var(--radius-sm)] object-cover', className)} />
  ) : (
    <div aria-hidden className={cn('flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-fg-subtle', className)}>
      <FileText className="size-5" />
    </div>
  );
}

export function AssetThumb({ asset, className }: { asset: BrandAsset; className?: string }) {
  const url = useMediaUrl(asset.mediaKey, asset.url);
  if (asset.category === 'colour' && asset.value) return <div aria-hidden className={cn('rounded-[var(--radius-sm)] border border-line', className)} style={{ background: asset.value }} />;
  if (url && (asset.mimeType?.startsWith('image/') || /\.(png|jpe?g|webp|svg|gif)$/i.test(url))) return <img src={url} alt="" loading="lazy" className={cn('rounded-[var(--radius-sm)] object-cover', className)} />;
  return (
    <div aria-hidden className={cn('flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted p-2 text-center text-[11px] uppercase tracking-wider text-fg-muted', className)}>
      {asset.category}
    </div>
  );
}
