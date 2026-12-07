import { AnimatePresence, motion } from 'motion/react';
import { Suspense, useEffect, useRef } from 'react';
import { ScrollRestoration, useLocation, useOutlet } from 'react-router';
import { useSeo } from '@/features/marketing/lib/use-seo';
import { SearchDialog } from '@/components/shared/search-dialog';
import { pageVariants } from '@/config/motion.config';
import { schedulingService } from '@/services';
import { PageFallback } from './page-fallback';
import { TopNavigation } from './top-navigation';

/** Stable global navigation + transitioning main content area. */
export function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  // The workspace is not for search engines; this also clears any indexable tags left by public pages.
  useSeo({ title: 'SIGNAL. — Make your presence felt.', description: 'The SIGNAL demonstration workspace.', path: location.pathname, noindex: true });

  // Simulated scheduler: publish due posts while the app is open (no real background execution).
  useEffect(() => {
    void schedulingService.processDue();
    const id = window.setInterval(() => void schedulingService.processDue(), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Move focus to the new page heading after navigation (not on first load).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => mainRef.current?.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true }), 320);
    return () => window.clearTimeout(t);
  }, [location.pathname]);

  return (
    <div className="min-h-dvh bg-bg">
      <TopNavigation />
      <main id="main" ref={mainRef} className="mx-auto w-full max-w-[1760px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="enter" exit="exit">
            <Suspense fallback={<PageFallback />}>{outlet}</Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <SearchDialog />
      <ScrollRestoration />
    </div>
  );
}
