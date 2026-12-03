import * as RDialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { backdropMotion, drawerMotion } from '@/config/motion.config';
import { cn } from '@/lib/utils';

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: 'md' | 'lg';
}

/** Floating drawer from the right edge — used for previews, settings and record editing. */
export function Drawer({ open, onOpenChange, title, description, children, footer, width = 'md' }: DrawerProps) {
  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <RDialog.Portal forceMount>
            <RDialog.Overlay asChild forceMount>
              <motion.div {...backdropMotion} className="fixed inset-0 z-[60] bg-[var(--backdrop)]" />
            </RDialog.Overlay>
            <RDialog.Content asChild forceMount>
              <motion.aside
                {...drawerMotion}
                className={cn(
                  'fixed inset-y-0 right-0 z-[61] flex w-full flex-col border-l border-line bg-surface-raised shadow-pop sm:inset-y-3 sm:right-3 sm:rounded-[var(--radius-lg)] sm:border',
                  width === 'md' ? 'sm:max-w-md' : 'sm:max-w-xl',
                )}
              >
                <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
                  <div className="min-w-0">
                    <RDialog.Title className="truncate text-xl font-normal tracking-tight text-fg">{title}</RDialog.Title>
                    {description ? <RDialog.Description className="mt-1 text-sm text-fg-muted">{description}</RDialog.Description> : <RDialog.Description className="sr-only">Details panel</RDialog.Description>}
                  </div>
                  <RDialog.Close className="-mr-2 rounded-[var(--radius-sm)] p-2 text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg" aria-label="Close panel">
                    <X className="size-4" />
                  </RDialog.Close>
                </div>
                <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
                {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
              </motion.aside>
            </RDialog.Content>
          </RDialog.Portal>
        )}
      </AnimatePresence>
    </RDialog.Root>
  );
}
