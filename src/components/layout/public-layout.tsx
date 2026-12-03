import { AnimatePresence, motion } from 'motion/react';
import { Suspense, useLayoutEffect } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { useUiStore } from '@/stores/ui-store';

export const PUBLIC_BACKGROUNDS = {
  landing: '/images/backgrounds/signal-landing-background.webp',
  login: '/images/backgrounds/signal-login-background.webp',
} as const;

/**
 * Shell for the public pages. Both supplied background images stay mounted and crossfade between
 * routes, so moving from the landing page to sign-in feels like one continuous scene — no white flash.
 * The images are used exactly as supplied (object-fit: cover, never stretched or recoloured).
 */
export function PublicLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const setPublicSurface = useUiStore((s) => s.setPublicSurface);
  const scene = location.pathname === '/login' ? 'login' : 'landing';

  useLayoutEffect(() => {
    setPublicSurface(true);
    document.documentElement.style.backgroundColor = 'var(--public-navy)';
    return () => {
      setPublicSurface(false);
      document.documentElement.style.backgroundColor = '';
    };
  }, [setPublicSurface]);

  return (
    <div className="public-surface relative isolate min-h-dvh overflow-x-hidden">
      <div className="fixed inset-0 -z-10" aria-hidden>
        <motion.img
          src={PUBLIC_BACKGROUNDS.landing}
          alt=""
          className="public-bg max-lg:hidden"
          initial={false}
          animate={{ opacity: scene === 'landing' ? 1 : 0 }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          fetchPriority={scene === 'landing' ? 'high' : 'low'}
          draggable={false}
        />
        <motion.img
          src={PUBLIC_BACKGROUNDS.login}
          alt=""
          className="public-bg object-[78%_center] lg:object-center"
          initial={false}
          animate={{ opacity: scene === 'login' ? 1 : 0 }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          fetchPriority={scene === 'login' ? 'high' : 'low'}
          draggable={false}
        />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location.pathname} className="min-h-dvh" exit={{ opacity: 0, y: -10, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}>
          <Suspense fallback={null}>{outlet}</Suspense>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
