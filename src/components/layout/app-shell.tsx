import { AnimatePresence, motion } from 'motion/react';
import { Suspense, useEffect, useRef } from 'react';
import { Navigate, ScrollRestoration, useLocation, useOutlet } from 'react-router';
import { SearchDialog } from '@/components/shared/search-dialog';
import { pageVariants } from '@/config/motion.config';
import { schedulingService } from '@/services';
import { useUserStore } from '@/stores/user-store';
import { PageFallback } from './page-fallback';
import { TopNavigation } from './top-navigation';

/** Stable global navigation + transitioning main content area. */
export function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const signedIn = useUserStore((s) => s.signedIn);
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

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

  if (!signedIn) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;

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
