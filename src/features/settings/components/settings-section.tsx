import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Icon + uppercase title + description on the left, controls on the right — the Settings design pattern. */
export function SettingsSection({ icon, title, description, children, stacked, danger, id }: { icon: ReactNode; title: string; description: string; children: ReactNode; stacked?: boolean; danger?: boolean; id?: string }) {
  return (
    <section aria-labelledby={id ?? title.replace(/\W+/g, '-').toLowerCase()} className={cn('grid gap-6', !stacked && 'lg:grid-cols-[260px_1fr] lg:gap-8')}>
      <div className="flex gap-4">
        <span className={cn('mt-0.5 shrink-0 [&_svg]:size-6 [&_svg]:stroke-[1.4]', danger ? 'text-danger' : 'text-fg')}>{icon}</span>
        <div>
          <h2 id={id ?? title.replace(/\W+/g, '-').toLowerCase()} className={cn('type-label', danger ? 'text-danger' : 'text-fg')}>
            {title}
          </h2>
          <p className="mt-2 text-sm text-fg-muted">{description}</p>
        </div>
      </div>
      <div className={cn('min-w-0', !stacked && 'lg:border-l lg:border-line lg:pl-8')}>{children}</div>
    </section>
  );
}
