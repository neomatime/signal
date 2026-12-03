import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('page-gutter pb-20 pt-6 sm:pt-8', className)}>{children}</div>;
}

/** Editorial page header: lightweight display heading, lede and primary actions. */
export function PageHeader({ title, description, actions, back, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: { to: string; label: string }; className?: string }) {
  return (
    <div className={cn('mb-8 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between', className)}>
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg">
            <ArrowLeft className="size-4" /> {back.label}
          </Link>
        )}
        <h1 tabIndex={-1} data-page-heading className="type-display text-fg outline-none">
          {title}
        </h1>
        {description && <p className="type-lede mt-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3 md:pb-2">{actions}</div>}
    </div>
  );
}
