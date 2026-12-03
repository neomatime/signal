import { FileText, Mail, Megaphone } from 'lucide-react';
import { CHANNELS } from '@/config/channels.config';
import { cn } from '@/lib/utils';
import type { ChannelId } from '@/types/channel.types';

/** Thin, monochrome channel marks (brand icons were removed from Lucide; drawn here as simple glyphs). */
const PATHS: Partial<Record<ChannelId, React.ReactNode>> = {
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2.5" fill="currentColor" />
      <path d="M7.5 10v6.5M7.5 7.4v.1M11 16.5V10m0 2.8c0-1.6 1-2.9 2.6-2.9 1.5 0 2.4 1 2.4 2.9v3.7" stroke="var(--surface-raised)" strokeWidth="1.9" strokeLinecap="round" fill="none" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.7" fill="none" />
      <circle cx="12" cy="12" r="3.9" stroke="currentColor" strokeWidth="1.7" fill="none" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </>
  ),
  x: <path d="M4 4l6.6 8.8L4.3 20h1.6l5.5-6.2L16 20h4l-7-9.3L18.9 4h-1.6l-5 5.6L8 4H4z" fill="currentColor" />,
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" stroke="currentColor" strokeWidth="1.7" fill="none" />
      <path d="M10.2 9.3v5.4l4.6-2.7-4.6-2.7z" fill="currentColor" />
    </>
  ),
  facebook: (
    <>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" fill="none" />
      <path d="M13 21v-7h2.3l.4-2.7H13V9.6c0-.8.3-1.3 1.4-1.3h1.4V5.9a17 17 0 00-2-.1c-2 0-3.3 1.2-3.3 3.4v2.1H8.2V14h2.3v7" fill="currentColor" />
    </>
  ),
};

export function ChannelIcon({ channel, className, title }: { channel: ChannelId; className?: string; title?: string }) {
  const label = title ?? CHANNELS[channel].label;
  if (channel === 'blog') return <FileText className={cn('size-5', className)} strokeWidth={1.5} aria-label={label} role="img" />;
  if (channel === 'newsletter') return <Mail className={cn('size-5', className)} strokeWidth={1.5} aria-label={label} role="img" />;
  return (
    <svg viewBox="0 0 24 24" className={cn('size-5', className)} role="img" aria-label={label}>
      {PATHS[channel]}
    </svg>
  );
}

export function ChannelLabel({ channel, className }: { channel: ChannelId; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-sm text-fg', className)}>
      <ChannelIcon channel={channel} className="size-[18px] text-fg" title="" />
      {CHANNELS[channel].label}
    </span>
  );
}

export { Megaphone as CampaignGlyph };
