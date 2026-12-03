import { LayoutGroup, motion } from 'motion/react';
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { SPRING } from '@/config/motion.config';
import { cn } from '@/lib/utils';

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
  count?: number;
}

/** Underline tabs with an animated vermilion indicator (e.g. campaign status filters). */
export function UnderlineTabs<T extends string>({ items, value, onChange, label, className }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + items.length) % items.length;
    refs.current[next]?.focus();
    onChange(items[next].value);
  };
  return (
    <LayoutGroup id={id}>
      <div role="tablist" aria-label={label} className={cn('flex gap-1 overflow-x-auto border-b border-line', className)}>
        {items.map((item, i) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              type="button"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => onKey(e, i)}
              onClick={() => onChange(item.value)}
              className={cn('relative whitespace-nowrap px-4 pb-3.5 pt-1 text-[15px] transition-colors duration-[var(--dur-hover)]', active ? 'text-fg' : 'text-fg-muted hover:text-fg')}
            >
              {item.label}
              {item.count !== undefined && <span className="ml-1.5 text-xs text-fg-subtle">{item.count}</span>}
              {active && <motion.span layoutId="underline" transition={SPRING} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

/** Segmented control (Month / Week / List). */
export function Segmented<T extends string>({ items, value, onChange, label, className }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  const id = useId();
  return (
    <LayoutGroup id={id}>
      <div role="radiogroup" aria-label={label} className={cn('inline-flex gap-2', className)}>
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'relative h-9 rounded-[var(--radius-sm)] border px-5 text-sm transition-colors duration-[var(--dur-hover)]',
                active ? 'border-transparent text-fg' : 'border-line-strong bg-surface-raised text-fg hover:border-fg/30',
              )}
            >
              {active && <motion.span layoutId="seg" transition={SPRING} className="absolute inset-0 rounded-[var(--radius-sm)] bg-clay" />}
              <span className="relative">{item.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
