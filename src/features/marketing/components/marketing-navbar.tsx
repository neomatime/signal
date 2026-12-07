import { ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { PublicButton } from '@/features/landing/components/public-button';
import { BrandIconGlyph, Wordmark } from '@/components/shared/brand';
import { cn } from '@/lib/utils';
import { ICONS } from '../content/icons';
import { NAV_MENUS, PRICING_LINK, activeMenuId, type NavMenu } from '../content/navigation';
import { usePublicActions } from './public-shell';

export type NavTone = 'dark' | 'light';

const T = {
  dark: {
    header: 'absolute inset-x-0 top-0 z-40',
    divider: 'bg-white/25',
    trigger: 'text-white/88 hover:text-white',
    triggerOpen: 'text-white',
    panel: 'border-white/12 bg-[#111a3b]/[0.985] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.75)] backdrop-blur-md',
    item: 'hover:bg-white/[0.06] focus-visible:bg-white/[0.06]',
    itemActive: 'bg-white/[0.06]',
    itemTitle: 'text-white',
    itemDesc: 'text-white/55',
    iconBox: 'border-white/12 text-white/80 group-hover/item:border-vermilion/60 group-hover/item:text-vermilion',
    menuBtn: 'text-white hover:bg-white/[0.06]',
    mobile: 'border-white/10 bg-[#0d1532]/[0.98] divide-white/10',
    mobileText: 'text-white',
    mobileSub: 'text-white/90',
    mobileSubDesc: 'text-white/55',
    chev: 'text-white/70',
    outline: 'outline' as const,
    logo: 'white' as const,
  },
  light: {
    header: 'sticky top-0 z-40 border-b border-line bg-bg/[0.97] backdrop-blur-md supports-[backdrop-filter]:bg-bg/90',
    divider: 'bg-carbon/20',
    trigger: 'text-fg/85 hover:text-fg',
    triggerOpen: 'text-fg',
    panel: 'border-line bg-surface-raised shadow-[0_30px_70px_-34px_rgba(23,25,31,0.35)]',
    item: 'hover:bg-surface-muted focus-visible:bg-surface-muted',
    itemActive: 'bg-surface-muted',
    itemTitle: 'text-fg',
    itemDesc: 'text-fg-muted',
    iconBox: 'border-line text-fg-muted group-hover/item:border-vermilion/60 group-hover/item:text-vermilion',
    menuBtn: 'text-fg hover:bg-carbon/[0.05]',
    mobile: 'border-line bg-bg divide-line',
    mobileText: 'text-fg',
    mobileSub: 'text-fg',
    mobileSubDesc: 'text-fg-muted',
    chev: 'text-fg-muted',
    outline: 'outline-ink' as const,
    logo: 'black' as const,
  },
};

export function PublicLogo({ tone, className }: { tone: NavTone; className?: string }) {
  return (
    <Link to="/" className={cn('flex shrink-0 items-center gap-4', className)} aria-label="SIGNAL — home">
      <BrandIconGlyph variant={T[tone].logo} size="clamp(36px,5.3vh,50px)" />
      <Wordmark variant={T[tone].logo} className="h-[18px] sm:h-[22px]" />
    </Link>
  );
}

export function MarketingNavbar({ tone }: { tone: NavTone }) {
  const t = T[tone];
  const { openDemo, getStarted } = usePublicActions();
  const { pathname } = useLocation();
  const [openMenu, setOpenMenu] = useState<NavMenu['id'] | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = activeMenuId(pathname);

  // Route changes always close menus.
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  const setMenu = useCallback((id: NavMenu['id'], open: boolean) => setOpenMenu((cur) => (open ? id : cur === id ? null : cur)), []);

  return (
    <header className={t.header}>
      <div className="mx-auto flex h-[84px] max-w-[1600px] items-center gap-8 px-[clamp(20px,5.5vw,108px)] sm:h-[100px] xl:gap-12">
        <PublicLogo tone={tone} />
        <span className={cn('hidden h-10 w-px lg:block', t.divider)} aria-hidden />

        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-9 xl:gap-14">
            {NAV_MENUS.map((m) => (
              <li key={m.id}>
                <NavDropdown menu={m} tone={tone} open={openMenu === m.id} current={active === m.id} onOpenChange={(o) => setMenu(m.id, o)} pathname={pathname} />
              </li>
            ))}
            <li>
              <Link to={PRICING_LINK.to} aria-current={pathname === PRICING_LINK.to ? 'page' : undefined} className={cn('relative inline-flex h-10 items-center px-1 text-[15px] transition-colors duration-200', pathname === PRICING_LINK.to ? t.triggerOpen : t.trigger)}>
                {PRICING_LINK.label}
                {pathname === PRICING_LINK.to && <span className="absolute inset-x-1 -bottom-[1px] h-[2px] bg-vermilion" aria-hidden data-active-indicator />}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-5 lg:flex xl:gap-7">
          <PublicButton variant={t.outline} className="h-[42px] w-[150px] text-[15px] xl:w-[158px]" onClick={openDemo}>
            Get a Demo
          </PublicButton>
          <PublicButton className="h-[42px] w-[150px] text-[15px] xl:w-[158px]" onClick={getStarted}>
            Get Started
          </PublicButton>
        </div>

        <button
          type="button"
          className={cn('ml-auto flex size-11 items-center justify-center rounded-[var(--radius-sm)] lg:hidden', t.menuBtn)}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-nav"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="size-6" strokeWidth={1.5} /> : <Menu className="size-6" strokeWidth={1.5} />}
        </button>
      </div>

      <MobileNavigation tone={tone} open={mobileOpen} onClose={() => setMobileOpen(false)} pathname={pathname} />
    </header>
  );
}

function NavDropdown({ menu, tone, open, current, onOpenChange, pathname }: { menu: NavMenu; tone: NavTone; open: boolean; current: boolean; onOpenChange: (open: boolean) => void; pathname: string }) {
  const t = T[tone];
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const lastPointer = useRef('');
  const wide = menu.columns === 2;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) onOpenChange(false);
    };
    // Escape closes even when the menu was opened by hover and holds no focus.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onOpenChange(false);
      if (wrapRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onOpenChange]);

  useEffect(() => () => void (closeTimer.current && window.clearTimeout(closeTimer.current)), []);

  const cancelClose = () => closeTimer.current && window.clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => onOpenChange(false), 220);
  };
  const items = () => Array.from(wrapRef.current?.querySelectorAll<HTMLAnchorElement>('[data-nav-item]') ?? []);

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
        if (open && !wrapRef.current?.contains(e.relatedTarget as Node)) onOpenChange(false);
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
          const i = list.indexOf(document.activeElement as HTMLAnchorElement);
          const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
          list[next]?.focus();
        }
        if (e.key === 'Home' && open) {
          e.preventDefault();
          items()[0]?.focus();
        }
        if (e.key === 'End' && open) {
          e.preventDefault();
          items().at(-1)?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-haspopup="true"
        onPointerDown={(e) => (lastPointer.current = e.pointerType)}
        // A mouse has already opened it on hover, so a click shouldn't toggle it shut; touch and keyboard toggle.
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
        className={cn('relative inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] px-1 text-[15px] transition-colors duration-200', open || current ? t.triggerOpen : t.trigger)}
      >
        {menu.label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="flex">
          <ChevronDown className="size-4 opacity-80" strokeWidth={1.75} />
        </motion.span>
        {current && <span className="absolute inset-x-1 -bottom-[1px] h-[2px] bg-vermilion" aria-hidden data-active-indicator />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
            style={{ transformOrigin: 'top left' }}
            className={cn('absolute left-1/2 top-full z-50 mt-3 -translate-x-1/2 rounded-[10px] border p-2', t.panel, wide ? 'w-[36rem]' : 'w-[21rem]')}
          >
            {/* Hover bridge so moving into the panel doesn't close it. */}
            <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden />
            <ul className={cn(wide && 'grid grid-cols-2 gap-1')}>
              {menu.items.map((item) => {
                const Icon = item.icon ? ICONS[item.icon] : null;
                const here = pathname === item.to || pathname.startsWith(`${item.to}/`);
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      data-nav-item
                      aria-current={here ? 'page' : undefined}
                      onClick={() => onOpenChange(false)}
                      className={cn('group/item flex w-full items-start gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors duration-150', t.item, here && t.itemActive)}
                    >
                      {Icon && (
                        <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[6px] border transition-colors duration-300', t.iconBox)}>
                          <Icon className="size-4" strokeWidth={1.5} />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className={cn('block text-sm', t.itemTitle)}>{item.label}</span>
                        <span className={cn('mt-0.5 block text-xs leading-relaxed', t.itemDesc)}>{item.description}</span>
                      </span>
                    </Link>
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

function MobileNavigation({ tone, open, onClose, pathname }: { tone: NavTone; open: boolean; onClose: () => void; pathname: string }) {
  const t = T[tone];
  const { openDemo, getStarted } = usePublicActions();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const run = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.nav
          id="public-mobile-nav"
          aria-label="Mobile"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: -6, transition: { duration: 0.24 } }}
          className={cn('absolute inset-x-0 top-full z-50 h-[calc(100dvh-84px)] overflow-y-auto border-y px-[clamp(20px,5.5vw,108px)] pb-8 pt-2 sm:h-[calc(100dvh-100px)] lg:hidden', t.mobile.split(' ').slice(0, 2).join(' '))}
        >
          <ul className={cn('divide-y', t.mobile.split(' ').slice(2).join(' '))}>
            {NAV_MENUS.map((m) => {
              const expanded = section === m.id;
              const sid = `mobile-${m.id}`;
              return (
                <li key={m.id}>
                  <button type="button" aria-expanded={expanded} aria-controls={sid} onClick={() => setSection(expanded ? null : m.id)} className={cn('flex min-h-12 w-full items-center justify-between py-4 text-lg font-light', t.mobileText)}>
                    {m.label}
                    <motion.span animate={{ rotate: expanded ? 180 : 0 }} className="flex">
                      <ChevronDown className={cn('size-5', t.chev)} strokeWidth={1.5} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.ul id={sid} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        {m.items.map((item) => (
                          <li key={item.id}>
                            <NavLink to={item.to} onClick={onClose} aria-current={pathname === item.to ? 'page' : undefined} className="block min-h-11 py-2.5 pl-1">
                              <span className={cn('block text-[15px]', t.mobileSub, pathname === item.to && 'text-vermilion')}>{item.label}</span>
                              <span className={cn('block text-xs', t.mobileSubDesc)}>{item.description}</span>
                            </NavLink>
                          </li>
                        ))}
                        <li className="h-3" aria-hidden />
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            <li>
              <NavLink to={PRICING_LINK.to} onClick={onClose} aria-current={pathname === PRICING_LINK.to ? 'page' : undefined} className={cn('flex min-h-12 w-full items-center py-4 text-lg font-light', t.mobileText, pathname === PRICING_LINK.to && 'text-vermilion')}>
                {PRICING_LINK.label}
              </NavLink>
            </li>
          </ul>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <PublicButton variant={t.outline} className="h-12 text-[15px]" onClick={run(openDemo)}>
              Get a Demo
            </PublicButton>
            <PublicButton className="h-12 text-[15px]" onClick={run(getStarted)}>
              Get Started
            </PublicButton>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
