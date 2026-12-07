import { motion } from 'motion/react';
import { Suspense, useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useUiStore } from '@/stores/ui-store';
import { MarketingFooter } from './marketing-footer';
import { MarketingNavbar } from './marketing-navbar';

/** Light (ivory) shell for the supporting pages. The tone store flips the whole document to the light theme. */
export function MarketingLayout() {
  const setPublicTone = useUiStore((s) => s.setPublicTone);
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    setPublicTone('light');
    document.documentElement.style.backgroundColor = 'var(--bg)';
    return () => {
      setPublicTone(null);
      document.documentElement.style.backgroundColor = '';
    };
  }, [setPublicTone]);

  return (
    <div className="mk-page flex min-h-dvh flex-col overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-carbon focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <MarketingNavbar tone="light" />
      <main id="main" className="flex-1">
        {/* Each page eases in rather than snapping; reduced motion is honoured by MotionConfig. */}
        <motion.div key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <Suspense fallback={<div className="min-h-dvh" aria-busy />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>
      <MarketingFooter />
    </div>
  );
}
