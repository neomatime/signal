import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Wordmark } from '@/components/shared/brand';
import { PRIMARY_NAV } from '@/config/navigation.config';
import { DURATION, EASE, SPRING } from '@/config/motion.config';
import { useResolvedTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';
import { workspaceService } from '@/services';
import { useUiStore } from '@/stores/ui-store';
import { NotificationDropdown } from './notification-dropdown';
import { ProfileDropdown } from './profile-dropdown';

function isActive(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function TopNavigation() {
  const { pathname } = useLocation();
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-bg/92 backdrop-blur-[2px] supports-[backdrop-filter]:bg-bg/85">
      <a href="#main" className="sr-only-focusable absolute left-4 top-3 z-50 rounded bg-carbon px-3 py-2 text-sm text-white">
        Skip to content
      </a>
      <div className="page-gutter flex h-[var(--nav-height)] items-center gap-6">
        <Link to="/overview" className="flex shrink-0 items-center" aria-label="SIGNAL — Overview">
          <Wordmark className="h-[18px]" />
        </Link>
        <span className="hidden h-7 w-px bg-line-strong lg:block" aria-hidden />

        <LayoutGroup id="primary-nav">
          <nav aria-label="Primary" className="hidden h-full flex-1 lg:block">
            <ul className="flex h-full items-center gap-1 xl:gap-4">
              {PRIMARY_NAV.map((item) => {
                const active = isActive(pathname, item.to);
                return (
                  <li key={item.to} className="relative h-full">
                    <NavLink
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={cn('relative flex h-full items-center px-3 text-[15px] transition-colors duration-[var(--dur-hover)]', active ? 'text-fg' : 'text-fg-muted hover:text-fg')}
                    >
                      {item.label}
                      {active && <motion.span layoutId="nav-underline" transition={SPRING} className="absolute inset-x-3 bottom-[18px] h-0.5 rounded-full bg-accent" />}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </LayoutGroup>

        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex size-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-muted"
            aria-label="Search SIGNAL (Ctrl+K)"
          >
            <Search className="size-[22px]" strokeWidth={1.5} />
          </button>
          <ThemeToggle />
          <NotificationDropdown />
          <ProfileDropdown />
          <button type="button" className="flex size-10 items-center justify-center rounded-full hover:bg-surface-muted lg:hidden" onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} aria-controls="mobile-nav" aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Primary"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: DURATION.dropdown, ease: EASE.entrance } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
            className="absolute inset-x-0 top-full border-b border-line bg-surface-raised shadow-pop lg:hidden"
          >
            <ul className="page-gutter grid gap-1 py-3 sm:grid-cols-2">
              {PRIMARY_NAV.map((item) => {
                const active = isActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <NavLink to={item.to} aria-current={active ? 'page' : undefined} className={cn('flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-3 text-base', active ? 'bg-surface-accent text-fg' : 'text-fg-muted hover:bg-surface-muted')}>
                      {item.label}
                      {active && <span className="size-1.5 rounded-full bg-accent" aria-hidden />}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/** Quick light/dark switch. Sets an explicit preference (overrides "Match system" chosen in Profile). */
function ThemeToggle() {
  const theme = useResolvedTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={() => workspaceService.updatePreferences({ theme: next })}
      className="flex size-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-muted"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
          animate={{ opacity: 1, rotate: 0, scale: 1, transition: { duration: DURATION.dropdown, ease: EASE.entrance } }}
          exit={{ opacity: 0, rotate: 45, scale: 0.8, transition: { duration: 0.12 } }}
          className="flex"
        >
          {theme === 'dark' ? <Sun className="size-[22px]" strokeWidth={1.5} /> : <Moon className="size-[22px]" strokeWidth={1.5} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
