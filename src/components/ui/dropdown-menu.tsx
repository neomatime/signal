import * as RMenu from '@radix-ui/react-dropdown-menu';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { dropdownMotion } from '@/config/motion.config';
import { cn } from '@/lib/utils';

export interface MenuItem {
  label: ReactNode;
  icon?: ReactNode;
  onSelect?: () => void;
  danger?: boolean;
  disabled?: boolean;
  hint?: string;
  separatorBefore?: boolean;
}

interface DropdownMenuProps {
  trigger: ReactNode;
  items?: MenuItem[];
  children?: (close: () => void) => ReactNode; // custom content
  align?: 'start' | 'center' | 'end';
  contentClassName?: string;
  label?: string;
}

/** Contextual menu that appears from its trigger with a subtle opacity/position transition. */
export function DropdownMenu({ trigger, items, children, align = 'end', contentClassName, label }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  return (
    <RMenu.Root open={open} onOpenChange={setOpen} modal={false}>
      <RMenu.Trigger asChild>{trigger}</RMenu.Trigger>
      <AnimatePresence>
        {open && (
          <RMenu.Portal forceMount>
            <RMenu.Content asChild forceMount align={align} sideOffset={8} collisionPadding={12} aria-label={label}>
              <motion.div
                {...dropdownMotion}
                style={{ transformOrigin: 'var(--radix-dropdown-menu-content-transform-origin)' }}
                className={cn('z-[70] min-w-48 overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface-raised p-1.5 shadow-pop', contentClassName)}
              >
                {children
                  ? children(() => setOpen(false))
                  : items?.map((item, i) => (
                      <div key={i}>
                        {item.separatorBefore && <RMenu.Separator className="my-1 h-px bg-line" />}
                        <RMenu.Item
                          disabled={item.disabled}
                          onSelect={() => item.onSelect?.()}
                          className={cn(
                            'flex cursor-pointer select-none items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm outline-none transition-colors data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-surface-muted',
                            item.danger ? 'text-danger' : 'text-fg',
                          )}
                        >
                          {item.icon && <span className="text-fg-muted [&_svg]:size-4" aria-hidden>{item.icon}</span>}
                          <span className="flex-1">{item.label}</span>
                          {item.hint && <span className="text-xs text-fg-subtle">{item.hint}</span>}
                        </RMenu.Item>
                      </div>
                    ))}
              </motion.div>
            </RMenu.Content>
          </RMenu.Portal>
        )}
      </AnimatePresence>
    </RMenu.Root>
  );
}

export const MenuPrimitive = RMenu;
