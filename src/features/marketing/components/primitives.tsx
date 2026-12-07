import { ArrowRight, ChevronRight } from 'lucide-react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { useMotionReduced } from '../lib/use-reduced-motion';
import { DEFAULT_PREVIEW_CAPTION, PREVIEWS, type PreviewKey } from '../content/previews';
import { ICONS } from '../content/icons';
import type { IconKey } from '../content/navigation';

export type RevealFrom = 'up' | 'left' | 'right' | 'scale' | 'fade';

/** Soft ease-out: starts briskly, settles slowly. Used for every website entrance. */
export const SMOOTH = [0.22, 1, 0.36, 1] as const;

const OFFSETS: Record<RevealFrom, { x?: number; y?: number; scale?: number }> = {
  up: { y: 28 },
  left: { x: -96 },
  right: { x: 96 },
  scale: { scale: 0.92, y: 18 },
  fade: {},
};

/** One-shot reveal as a block enters view. Each direction reads differently so a page is not a wall of identical fades. */
export function Reveal({ children, delay = 0, className, as = 'div', from = 'up' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section'; from?: RevealFrom }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  const reduced = useMotionReduced();
  const Comp = motion[as] as typeof motion.div;
  const o = reduced ? {} : OFFSETS[from];
  return (
    <Comp
      ref={ref as never}
      initial={{ opacity: 0, ...o }}
      animate={inView ? { opacity: 1, x: 0, y: 0, scale: 1 } : { opacity: 0, ...o }}
      transition={{ duration: reduced ? 0.01 : 1.15, ease: SMOOTH, delay: reduced ? 0 : delay }}
      className={className}
    >
      {children}
    </Comp>
  );
}

/**
 * Scroll-linked swoop. The block flies in from one side as it rises into view, settles while it is
 * on screen, then drifts away the other way and fades as it leaves — so images feel attached to the scroll.
 */
export function Swoop({ children, side = 'left', className, tilt = true }: { children: ReactNode; side?: 'left' | 'right'; className?: string; tilt?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useMotionReduced();
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // A spring on the scroll position makes the motion glide instead of tracking every wheel tick.
  const scrollYProgress = useSpring(raw, { stiffness: 70, damping: 24, mass: 0.7 });
  const dir = side === 'left' ? -1 : 1;
  const x = useTransform(scrollYProgress, [0, 0.4, 0.66, 1], [dir * 190, 0, 0, dir * -90]);
  const opacity = useTransform(scrollYProgress, [0, 0.28, 0.75, 1], [0, 1, 1, 0.15]);
  const rotate = useTransform(scrollYProgress, [0, 0.4, 0.66, 1], tilt ? [dir * 4, 0, 0, dir * -2] : [0, 0, 0, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.66, 1], [0.94, 1, 1, 0.97]);
  return (
    <motion.div ref={ref} style={reduced ? undefined : { x, opacity, rotate, scale }} className={cn('will-change-transform', className)}>
      {children}
    </motion.div>
  );
}

/** Slow vertical drift for decorative layers, tied to scroll. */
export function Parallax({ children, className, range = 40 }: { children: ReactNode; className?: string; range?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useMotionReduced();
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scrollYProgress = useSpring(raw, { stiffness: 60, damping: 22, mass: 0.7 });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? undefined : { y }}>{children}</motion.div>
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('mk-eyebrow', className)}>{children}</p>;
}

export function Breadcrumb({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {trail.map((t, i) => (
          <li key={t.label} className="flex items-center gap-1.5">
            {t.to ? (
              <Link to={t.to} className="rounded-sm hover:text-fg">{t.label}</Link>
            ) : (
              <span aria-current="page" className="text-fg">{t.label}</span>
            )}
            {i < trail.length - 1 && <ChevronRight className="size-3.5" aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A real capture of the app. `crop` shows only the top of tall captures, as the approved designs do. */
export function PreviewImage({ id, className, priority, sizes = '(min-width:1024px) 55vw, 100vw', caption = false, frame = true, crop }: { id: PreviewKey; className?: string; priority?: boolean; sizes?: string; caption?: boolean; frame?: boolean; crop?: string }) {
  const p = PREVIEWS[id];
  return (
    <figure className={className}>
      <div className={cn(frame && 'mk-frame', crop)}>
        <img
          src={p.src}
          alt={p.alt}
          width={p.width}
          height={p.height}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className="block h-auto w-full"
        />
      </div>
      {caption && <figcaption className="mt-3 text-right text-xs text-fg-subtle">{DEFAULT_PREVIEW_CAPTION}</figcaption>}
    </figure>
  );
}

export function IconTile({ icon, className }: { icon: IconKey; className?: string }) {
  const I = ICONS[icon];
  return <I className={cn('size-8 shrink-0 text-accent', className)} strokeWidth={1.25} aria-hidden />;
}

export function TextLink({ to, children, onClick }: { to?: string; children: ReactNode; onClick?: () => void }) {
  const inner = (
    <>
      {children}
      <ArrowRight className="size-4" aria-hidden />
    </>
  );
  return to ? (
    <Link to={to} className="mk-link">{inner}</Link>
  ) : (
    <button type="button" onClick={onClick} className="mk-link">{inner}</button>
  );
}
