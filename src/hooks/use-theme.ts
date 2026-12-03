import { useEffect, useSyncExternalStore } from 'react';
import { useUiStore } from '@/stores/ui-store';
import { useUserStore } from '@/stores/user-store';

const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const subscribe = (cb: () => void) => {
  media?.addEventListener('change', cb);
  return () => media?.removeEventListener('change', cb);
};

/** The signed-in app's theme from the user's preference (ignores public pages). */
export function useAppTheme(): 'light' | 'dark' {
  const pref = useUserStore((s) => s.preferences.theme);
  const systemDark = useSyncExternalStore(subscribe, () => media?.matches ?? false, () => false);
  return pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
}

/** Theme currently on screen: public pages are always dark; the app follows the user's preference. */
export function useResolvedTheme(): 'light' | 'dark' {
  const appTheme = useAppTheme();
  const publicSurface = useUiStore((s) => s.publicSurface);
  return publicSurface ? 'dark' : appTheme;
}

/** Applies theme, language and motion preferences to the document. */
export function useApplyPreferences() {
  const theme = useResolvedTheme();
  const publicSurface = useUiStore((s) => s.publicSurface);
  const language = useUserStore((s) => s.preferences.language);
  const motionPref = useUserStore((s) => s.preferences.motion);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', publicSurface ? '#0D1532' : theme === 'dark' ? '#121318' : '#F7F5F0');
  }, [theme, publicSurface]);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = motionPref === 'reduce' ? 'true' : 'false';
  }, [motionPref]);
}
