import { Search, X } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

export function SearchBox({ value, onChange, label, placeholder, className }: { value: string; onChange: (v: string) => void; label: string; placeholder: string; className?: string }) {
  const id = useId();
  return (
    <div className={cn('relative', className)} role="search">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-fg-subtle" strokeWidth={1.5} aria-hidden />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-14 w-full rounded-[var(--radius-md)] border border-line-strong bg-surface-raised pl-12 pr-12 text-base text-fg placeholder:text-fg-subtle focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-fg-muted hover:text-fg">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
