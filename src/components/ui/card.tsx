import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, interactive, ...props }: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return <div className={cn('card', interactive && 'interactive-card', className)} {...props} />;
}

export function SectionLabel({ children, className, as: As = 'h2', id }: { children: ReactNode; className?: string; as?: 'h2' | 'h3' | 'p'; id?: string }) {
  return (
    <As id={id} className={cn('type-label text-fg', className)}>
      {children}
    </As>
  );
}

/** Uppercase section label + optional description + right-aligned action, as used across every SIGNAL panel. */
export function CardHeader({ title, description, action, className, id }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string; id?: string }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <SectionLabel id={id}>{title}</SectionLabel>
        {description && <p className="mt-2 text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
