import { AnimatedNumber } from '@/components/motion/motion';
import { formatCompact, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface OpenMetric {
  label: string;
  value: number;
  format: (n: number) => string;
  hint?: string;
}

/** The open numerical layout from the master design — no heavy cards, fine dividers. */
export function PerformanceSummary({ metrics }: { metrics: OpenMetric[] }) {
  return (
    <section aria-label="Performance indicators" className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
      {metrics.map((m, i) => (
        <div key={m.label} className={cn('px-1 sm:px-6', i % 2 === 1 && 'border-l border-line', i >= 1 && 'lg:border-l lg:border-line', i === 0 && 'sm:pl-6')}>
          <p className="type-label text-fg">{m.label}</p>
          <p className="type-metric mt-3 text-fg">
            <AnimatedNumber value={m.value} format={m.format} />
          </p>
          {m.hint && <p className="mt-2 text-xs text-fg-subtle">{m.hint}</p>}
        </div>
      ))}
    </section>
  );
}

export const fmt = { compact: (n: number) => formatCompact(n), int: (n: number) => formatNumber(n), pct: (n: number) => `${(n * 100).toFixed(1)}%` };
