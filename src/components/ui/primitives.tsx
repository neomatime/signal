import * as RCheckbox from '@radix-ui/react-checkbox';
import * as RRadio from '@radix-ui/react-radio-group';
import * as RSwitch from '@radix-ui/react-switch';
import * as RTooltip from '@radix-ui/react-tooltip';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { DURATION, EASE } from '@/config/motion.config';
import { cn } from '@/lib/utils';

// ---------- Switch ----------
export function Switch({ checked, onCheckedChange, label, disabled, id, className }: { checked: boolean; onCheckedChange: (v: boolean) => void; label: string; disabled?: boolean; id?: string; className?: string }) {
  return (
    <RSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-[var(--dur-small)] ease-[var(--ease-standard)] disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface-muted',
        className,
      )}
    >
      <RSwitch.Thumb className={cn('block size-[18px] rounded-full bg-white shadow-sm transition-transform duration-[var(--dur-small)] ease-[var(--ease-standard)]', checked ? 'translate-x-[22px]' : 'translate-x-[2px]')} />
    </RSwitch.Root>
  );
}

// ---------- Checkbox ----------
export function Checkbox({ checked, onCheckedChange, label, id, disabled }: { checked: boolean; onCheckedChange: (v: boolean) => void; label: ReactNode; id?: string; disabled?: boolean }) {
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-2.5 text-sm text-fg', disabled && 'cursor-not-allowed opacity-50')}>
      <RCheckbox.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(v) => onCheckedChange(v === true)}
        className="flex size-[18px] items-center justify-center rounded-[4px] border border-line-strong bg-surface-raised transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent"
      >
        <RCheckbox.Indicator>
          <Check className="size-3 text-white" strokeWidth={3} />
        </RCheckbox.Indicator>
      </RCheckbox.Root>
      {label}
    </label>
  );
}

// ---------- Radio group ----------
export function RadioGroup({ value, onValueChange, options, label, className }: { value: string; onValueChange: (v: string) => void; options: { value: string; label: ReactNode; description?: ReactNode; badge?: ReactNode }[]; label: string; className?: string }) {
  return (
    <RRadio.Root value={value} onValueChange={onValueChange} aria-label={label} className={cn('grid gap-3', className)}>
      {options.map((o) => (
        <label key={o.value} className="flex cursor-pointer items-start gap-3">
          <RRadio.Item value={o.value} className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-raised transition-colors data-[state=checked]:border-accent">
            <RRadio.Indicator className="block size-2.5 rounded-full bg-accent" />
          </RRadio.Item>
          <span>
            <span className="flex items-center gap-2 text-sm font-medium text-fg">
              {o.label}
              {o.badge}
            </span>
            {o.description && <span className="mt-0.5 block text-xs text-fg-muted">{o.description}</span>}
          </span>
        </label>
      ))}
    </RRadio.Root>
  );
}

// ---------- Tooltip ----------
export function Tooltip({ content, children, side = 'top' }: { content: ReactNode; children: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  return (
    <RTooltip.Root delayDuration={250}>
      <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
      <RTooltip.Portal>
        <RTooltip.Content side={side} sideOffset={6} className="z-[90] max-w-xs rounded-[var(--radius-sm)] bg-carbon px-2.5 py-1.5 text-xs text-white shadow-pop data-[state=delayed-open]:animate-[signal-dropdown-in_160ms_var(--ease-entrance)]">
          {content}
        </RTooltip.Content>
      </RTooltip.Portal>
    </RTooltip.Root>
  );
}
export const TooltipProvider = RTooltip.Provider;

// ---------- Badge / status pill ----------
export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'accent';
const TONES: Record<Tone, string> = {
  success: 'bg-success-soft text-success',
  info: 'bg-info-soft text-info',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-muted text-fg-muted',
  accent: 'bg-accent-soft text-accent-strong',
};

export function Badge({ tone = 'neutral', children, dot, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium', TONES[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

// ---------- Skeleton ----------
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-[var(--radius-sm)]', className)} aria-hidden />;
}

// ---------- Progress (animates from previous value) ----------
export function Progress({ value, label, className, tone = 'accent' }: { value: number; label: string; className?: string; tone?: 'accent' | 'clay' }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-muted', className)}>
      <motion.div
        className={cn('h-full rounded-full', tone === 'accent' ? 'bg-accent' : 'bg-clay')}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: DURATION.chart, ease: EASE.entrance }}
      />
    </div>
  );
}
