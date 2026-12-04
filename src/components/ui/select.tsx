import * as RSelect from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  size?: 'sm' | 'md';
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(({ value, onValueChange, options, placeholder, className, triggerClassName, disabled, size = 'md', ...aria }, ref) => (
  <RSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
    <RSelect.Trigger
      ref={ref}
      {...aria}
      className={cn(
        // min-w-0: let the trigger shrink inside grid/flex cells so long labels truncate instead of overflowing.
        'inline-flex w-full min-w-0 items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised px-3 text-left text-sm text-fg transition-colors duration-[var(--dur-hover)] hover:border-fg/30 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-60 data-[placeholder]:text-fg-subtle aria-[invalid=true]:border-danger',
        size === 'sm' ? 'h-8 text-xs' : 'h-10',
        triggerClassName,
        className,
      )}
    >
      <span className="truncate">
        <RSelect.Value placeholder={placeholder} />
      </span>
      <RSelect.Icon>
        <ChevronDown className="size-4 text-fg-muted" aria-hidden />
      </RSelect.Icon>
    </RSelect.Trigger>
    <RSelect.Portal>
      <RSelect.Content
        position="popper"
        sideOffset={6}
        className="z-[80] max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface-raised shadow-pop data-[state=open]:animate-[signal-dropdown-in_200ms_var(--ease-entrance)]"
      >
        <RSelect.Viewport className="p-1">
          {options.map((o) => (
            <RSelect.Item
              key={o.value}
              value={o.value}
              disabled={o.disabled}
              className="relative flex cursor-pointer select-none items-center rounded-[var(--radius-sm)] py-2 pl-8 pr-3 text-sm text-fg outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-surface-muted"
            >
              <RSelect.ItemIndicator className="absolute left-2.5">
                <Check className="size-3.5 text-accent-strong" aria-hidden />
              </RSelect.ItemIndicator>
              <RSelect.ItemText>{o.label}</RSelect.ItemText>
            </RSelect.Item>
          ))}
        </RSelect.Viewport>
      </RSelect.Content>
    </RSelect.Portal>
  </RSelect.Root>
));
Select.displayName = 'Select';
