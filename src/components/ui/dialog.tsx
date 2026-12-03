import * as RDialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { backdropMotion, modalMotion } from '@/config/motion.config';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

/** Modal dialog: backdrop fade, gentle scale, focus trap and Escape support (Radix). */
export function Dialog({ open, onOpenChange, title, description, children, footer, size = 'md', className }: DialogProps) {
  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <RDialog.Portal forceMount>
            <RDialog.Overlay asChild forceMount>
              <motion.div {...backdropMotion} className="fixed inset-0 z-[60] bg-[var(--backdrop)]" />
            </RDialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-[61] flex items-end justify-center p-3 sm:items-center sm:p-6">
              <RDialog.Content asChild forceMount aria-describedby={description ? undefined : undefined}>
                <motion.div
                  {...modalMotion}
                  className={cn('pointer-events-auto flex max-h-[min(88vh,900px)] w-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface-raised shadow-pop', SIZES[size], className)}
                >
                  <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
                    <div>
                      <RDialog.Title className="text-xl font-normal tracking-tight text-fg">{title}</RDialog.Title>
                      {description ? <RDialog.Description className="mt-1 text-sm text-fg-muted">{description}</RDialog.Description> : <RDialog.Description className="sr-only">{typeof title === 'string' ? title : 'Dialog'}</RDialog.Description>}
                    </div>
                    <RDialog.Close className="-mr-2 rounded-[var(--radius-sm)] p-2 text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg" aria-label="Close dialog">
                      <X className="size-4" />
                    </RDialog.Close>
                  </div>
                  <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
                  {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-surface px-6 py-4">{footer}</div>}
                </motion.div>
              </RDialog.Content>
            </div>
          </RDialog.Portal>
        )}
      </AnimatePresence>
    </RDialog.Root>
  );
}
