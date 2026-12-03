import { Heart, MessageCircle, Repeat2, Share2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Avatar } from '@/components/shared/brand';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { CHANNELS } from '@/config/channels.config';
import { DURATION, EASE } from '@/config/motion.config';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { ChannelId } from '@/types/channel.types';

interface PreviewProps {
  channel: ChannelId;
  title: string;
  body: string;
  hashtags: string[];
  image: string | null;
}

/** Simplified, platform-neutral previews per channel — illustrative, not a copy of any platform UI. */
export function ContentPreview(props: PreviewProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={props.channel} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { duration: DURATION.small, ease: EASE.entrance } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
        <PreviewBody {...props} />
      </motion.div>
    </AnimatePresence>
  );
}

function PreviewBody({ channel, title, body, hashtags, image }: PreviewProps) {
  const org = useWorkspaceStore((s) => s.workspace.organisation);
  const limit = CHANNELS[channel].captionLimit;
  const text = body.length > limit ? `${body.slice(0, limit - 1)}…` : body;
  const header = (
    <div className="flex items-center gap-3">
      <Avatar name="HIMARK" size={36} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-fg">{org.replace(' (Pty) Ltd', '')}</p>
        <p className="text-xs text-fg-muted">Now · Preview</p>
      </div>
      <ChannelIcon channel={channel} className="size-5 text-fg-muted" />
    </div>
  );

  if (channel === 'blog' || channel === 'newsletter') {
    return (
      <article className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface-raised">
        {image && <img src={image} alt="" className="aspect-[2.4/1] w-full object-cover" />}
        <div className="p-6">
          <p className="type-label text-[10px] text-fg-muted">{channel === 'blog' ? 'HIMARK Insights' : 'HIMARK Newsletter'}</p>
          <h3 className="mt-2 text-2xl font-light leading-tight text-fg">{title || 'Untitled'}</h3>
          <div className="prose-sm mt-4 whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">{text.replace(/^#+\s/gm, '')}</div>
        </div>
      </article>
    );
  }

  const square = channel === 'instagram';
  return (
    <article className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface-raised">
      <div className="p-4">{header}</div>
      {!square && <p className="whitespace-pre-wrap px-4 pb-3 text-sm leading-relaxed text-fg">{text}</p>}
      {image ? <img src={image} alt="" className={square ? 'aspect-square w-full object-cover' : 'aspect-[1.9/1] w-full object-cover'} /> : <div className={square ? 'aspect-square bg-surface-muted' : 'aspect-[1.9/1] bg-surface-muted'} />}
      {square && <p className="whitespace-pre-wrap px-4 pt-3 text-sm leading-relaxed text-fg">{text}</p>}
      {hashtags.length > 0 && <p className="px-4 pt-2 text-sm text-info">{hashtags.join(' ')}</p>}
      <div className="mt-3 flex gap-6 border-t border-line px-4 py-3 text-fg-muted [&_svg]:size-4">
        <Heart aria-hidden />
        <MessageCircle aria-hidden />
        {channel === 'x' ? <Repeat2 aria-hidden /> : <Share2 aria-hidden />}
      </div>
      <p className="px-4 pb-3 text-[11px] text-fg-subtle">
        {body.length.toLocaleString()} / {limit.toLocaleString()} characters · {CHANNELS[channel].label}
      </p>
    </article>
  );
}
