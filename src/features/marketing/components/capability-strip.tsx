import { cn } from '@/lib/utils';
import type { Capability } from '../content/products';
import { IconTile, Reveal } from './primitives';

export function CapabilityStrip({ items, label }: { items: Capability[]; label: string }) {
  return (
    <section aria-label={label} className="mk-container">
      <ul className="grid gap-8 border-y border-line py-8 md:grid-cols-3 md:gap-0 md:py-10">
        {items.map((c, i) => (
          <Reveal as="li" key={c.title} delay={i * 0.14} className={cn('flex gap-5 md:px-8 md:first:pl-0 md:last:pr-0', i > 0 && 'md:border-l md:border-line')}>
            <IconTile icon={c.icon} />
            <div>
              <h3 className="text-lg font-normal text-fg">{c.title}</h3>
              <p className="mt-1.5 leading-relaxed text-fg-muted">{c.body}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
