import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { NavMenu, NavEntry } from '../landing-content';

/**
 * Disclosure-style navigation dropdown: opens on hover or click, closes on Escape,
 * outside click or when focus leaves. Arrow keys move between items.
 */
export function NavigationDropdown({ menu, open, onOpenChange, onSelect }: { menu: NavMenu; open: boolean; onOpenChange: (open: boolean) => void; onSelect: (entry: NavEntry) => void }) {
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const lastPointer = useRef<string>('');
  const wide = menu.entries.some((e) => e.icon) && menu.entries.length > 4;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) onOpenChange(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [open, onOpenChange]);

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => onOpenChange(false), 140);
  };

  const items = () => Array.from(wrapRef.current?.querySelectorAll<HTMLButtonElement>('[data-nav-item]') ?? []);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        cancelClose();
        onOpenChange(true);
      }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && scheduleClose()}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) onOpenChange(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          onOpenChange(false);
          triggerRef.current?.focus();
        }
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && open) {
          e.preventDefault();
          const list = items();
          const i = list.indexOf(document.activeElement as HTMLButtonElement);
          const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
          list[next]?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onPointerDown={(e) => (lastPointer.current = e.pointerType)}
        // A mouse has already opened it on hover, so a click shouldn't toggle it shut; touch/keyboard toggle.
        onClick={() => {
          onOpenChange(lastPointer.current === 'mouse' ? true : !open);
          lastPointer.current = '';
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            onOpenChange(true);
            window.requestAnimationFrame(() => items()[0]?.focus());
          }
        }}
        className={cn('group inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] px-1 text-[15px] transition-colors duration-200', open ? 'text-white' : 'text-white/88 hover:text-white')}
      >
        {menu.label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }} className="flex">
          <ChevronDown className="size-4 opacity-80" strokeWidth={1.75} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
            style={{ transformOrigin: 'top left' }}
            className={cn(
              'absolute left-1/2 top-full z-50 mt-3 -translate-x-1/2 rounded-[10px] border border-white/12 bg-[#111a3b]/[0.985] p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.75)] backdrop-blur-md',
              wide ? 'grid w-[34rem] grid-cols-2 gap-1' : 'w-80',
            )}
          >
            {/* Hover bridge so moving into the panel doesn't close it. */}
            <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden />
            <ul className={cn(wide && 'contents')}>
              {menu.entries.map((entry) => {
                const Icon = entry.icon;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      data-nav-item
                      onClick={() => {
                        onOpenChange(false);
                        onSelect(entry);
                      }}
                      className="group/item flex w-full items-start gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-white/[0.06] focus-visible:bg-white/[0.06]"
                    >
                      {Icon && (
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[6px] border border-white/12 text-white/80 transition-colors group-hover/item:border-vermilion/60 group-hover/item:text-vermilion">
                          <Icon className="size-4" strokeWidth={1.5} />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm text-white">{entry.label}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-white/55">{entry.description}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
