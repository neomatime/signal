import { CircleAlert, Inbox } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Badge, Skeleton } from '@/components/ui/primitives';
import { fadeUp } from '@/config/motion.config';
import { STATUS_META } from '@/lib/approval';
import { cn } from '@/lib/utils';
import type { ContentStatus } from '@/types/content.types';

export function StatusBadge({ status }: { status: ContentStatus }) {
  const meta = STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-surface-muted text-fg-muted [&_svg]:size-5">{icon ?? <Inbox />}</div>
      <p className="text-base text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-fg-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }: { title?: string; description?: ReactNode; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-12 text-center">
      <CircleAlert className="mb-3 size-6 text-danger" />
      <p className="text-base text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-fg-muted">{description}</p>}
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-label="Loading" role="status">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-12 w-20" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Explicit confirmation for destructive actions; explains the consequence. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  onConfirm,
  danger = true,
  requireText,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  danger?: boolean;
  requireText?: string;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState('');
  const blocked = requireText ? typed.trim() !== requireText : false;
  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onOpenChange(false);
      setTyped('');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setTyped('');
        onOpenChange(o);
      }}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger-solid' : 'primary'} onClick={run} loading={busy} disabled={blocked}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm text-fg-muted">
        <div>{description}</div>
        {children}
        {requireText && (
          <label className="block">
            <span className="mb-1.5 block text-fg">
              Type <strong className="font-semibold">{requireText}</strong> to confirm
            </span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className="h-10 w-full rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised px-3 text-fg focus:border-accent focus:outline-none" />
          </label>
        )}
      </div>
    </Dialog>
  );
}

export function Pagination({ page, pageCount, onPage, total, label = 'items' }: { page: number; pageCount: number; onPage: (p: number) => void; total: number; label?: string }) {
  if (pageCount <= 1) return <p className="text-xs text-fg-muted">{total} {label}</p>;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
      <p className="text-xs text-fg-muted">
        Page {page} of {pageCount} · {total} {label}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  );
}

/** Small note that labels simulated estimates honestly. */
export function SimulatedNote({ children = 'Simulated prototype data — not verified performance.', className }: { children?: ReactNode; className?: string }) {
  return <p className={cn('text-[11px] tracking-wide text-fg-subtle', className)}>{children}</p>;
}
