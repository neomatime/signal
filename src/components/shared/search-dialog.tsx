import * as RDialog from '@radix-ui/react-dialog';
import { CalendarClock, FileText, Image, LayoutTemplate, Megaphone, Plug, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { backdropMotion, modalMotion } from '@/config/motion.config';
import { useDebounce } from '@/hooks/use-debounce';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useCalendarStore } from '@/stores/calendar-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import { useIntegrationStore } from '@/stores/integration-store';
import { useUiStore } from '@/stores/ui-store';
import { useTimeZone } from '@/stores/workspace-store';

interface Result {
  id: string;
  group: string;
  title: string;
  meta: string;
  href: string;
  icon: React.ReactNode;
}

export function SearchDialog() {
  const open = useUiStore((s) => s.searchOpen);
  const setOpen = useUiStore((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const query = useDebounce(q.trim().toLowerCase(), 120);
  const tz = useTimeZone();
  const contents = useContentStore((s) => s.contents);
  const assets = useContentStore((s) => s.assets);
  const templates = useContentStore((s) => s.templates);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const schedules = useCalendarStore((s) => s.schedules);
  const integrations = useIntegrationStore((s) => s.integrations);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const results = useMemo<Result[]>(() => {
    if (!query) return [];
    const m = (s: string) => s.toLowerCase().includes(query);
    const out: Result[] = [];
    const byId = new Map(contents.map((c) => [c.id, c]));
    contents.filter((c) => c.status !== 'archived' && (m(c.title) || m(c.summary))).slice(0, 6).forEach((c) => out.push({ id: c.id, group: 'Content', title: c.title, meta: c.status.replace('_', ' '), href: `/content-studio/content/${c.id}`, icon: <FileText /> }));
    schedules
      .filter((s) => s.status === 'scheduled' && m(byId.get(s.contentId)?.title ?? ''))
      .slice(0, 4)
      .forEach((s) => out.push({ id: s.id, group: 'Scheduled posts', title: byId.get(s.contentId)!.title, meta: formatDateTime(s.scheduledAt, tz), href: `/calendar?date=${s.scheduledAt.slice(0, 10)}&focus=${s.contentId}`, icon: <CalendarClock /> }));
    campaigns.filter((c) => m(c.name) || m(c.description)).slice(0, 5).forEach((c) => out.push({ id: c.id, group: 'Campaigns', title: c.name, meta: c.status, href: `/campaigns/${c.id}`, icon: <Megaphone /> }));
    assets.filter((a) => m(a.name) || a.tags.some(m)).slice(0, 4).forEach((a) => out.push({ id: a.id, group: 'Brand assets', title: a.name, meta: a.category, href: `/content-studio/brand-library?asset=${a.id}`, icon: <Image /> }));
    templates.filter((t) => m(t.name) || m(t.description)).slice(0, 4).forEach((t) => out.push({ id: t.id, group: 'Templates', title: t.name, meta: t.description, href: `/content-studio/templates?template=${t.id}`, icon: <LayoutTemplate /> }));
    integrations.filter((i) => m(i.name)).slice(0, 4).forEach((i) => out.push({ id: i.id, group: 'Integrations', title: i.name, meta: i.status, href: `/integrations/${i.id}`, icon: <Plug /> }));
    return out;
  }, [query, contents, schedules, campaigns, assets, templates, integrations, tz]);

  useEffect(() => setActive(0), [query]);

  const go = (r: Result) => {
    setOpen(false);
    setQ('');
    navigate(r.href);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' && results[active]) go(results[active]);
  };

  let lastGroup = '';
  return (
    <RDialog.Root open={open} onOpenChange={setOpen}>
      <AnimatePresence>
        {open && (
          <RDialog.Portal forceMount>
            <RDialog.Overlay asChild forceMount>
              <motion.div {...backdropMotion} className="fixed inset-0 z-[60] bg-[var(--backdrop)]" />
            </RDialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-[61] flex justify-center px-3 pt-[12vh]">
              <RDialog.Content asChild forceMount>
                <motion.div {...modalMotion} className="pointer-events-auto h-fit w-full max-w-2xl overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface-raised shadow-pop">
                  <RDialog.Title className="sr-only">Search SIGNAL</RDialog.Title>
                  <RDialog.Description className="sr-only">Search content, campaigns, scheduled posts, brand assets, templates and integrations.</RDialog.Description>
                  <div className="flex items-center gap-3 border-b border-line px-5">
                    <Search className="size-5 text-fg-muted" aria-hidden />
                    <input
                      autoFocus
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      onKeyDown={onKey}
                      placeholder="Search content, campaigns, assets, templates…"
                      className="h-14 flex-1 bg-transparent text-base text-fg placeholder:text-fg-subtle focus:outline-none"
                      role="combobox"
                      aria-expanded={results.length > 0}
                      aria-controls="search-results"
                      aria-activedescendant={results[active] ? `sr-${results[active].id}` : undefined}
                    />
                    <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[11px] text-fg-subtle sm:block">Esc</kbd>
                  </div>
                  <ul id="search-results" role="listbox" className="scrollbar-thin max-h-[56vh] overflow-y-auto p-2">
                    {!query && <li className="px-3 py-8 text-center text-sm text-fg-muted">Start typing to search across SIGNAL.</li>}
                    {query && results.length === 0 && <li className="px-3 py-8 text-center text-sm text-fg-muted">No results for “{q}”.</li>}
                    {results.map((r, i) => {
                      const header = r.group !== lastGroup ? r.group : null;
                      lastGroup = r.group;
                      return (
                        <li key={`${r.group}-${r.id}`} role="presentation">
                          {header && <p className="type-label px-3 pb-1.5 pt-3 text-[10px] text-fg-subtle">{header}</p>}
                          <button
                            id={`sr-${r.id}`}
                            type="button"
                            role="option"
                            aria-selected={i === active}
                            onMouseEnter={() => setActive(i)}
                            onClick={() => go(r)}
                            className={cn('flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-left', i === active && 'bg-surface-muted')}
                          >
                            <span className="text-fg-muted [&_svg]:size-4" aria-hidden>{r.icon}</span>
                            <span className="min-w-0 flex-1 truncate text-sm text-fg">{r.title}</span>
                            <span className="truncate text-xs capitalize text-fg-subtle">{r.meta}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              </RDialog.Content>
            </div>
          </RDialog.Portal>
        )}
      </AnimatePresence>
    </RDialog.Root>
  );
}
