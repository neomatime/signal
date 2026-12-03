import { useEffect, useSyncExternalStore } from 'react';
import { useUserStore } from '@/stores/user-store';

const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const subscribe = (cb: () => void) => {
  media?.addEventListener('change', cb);
  return () => media?.removeEventListener('change', cb);
};

export function useResolvedTheme(): 'light' | 'dark' {
  const pref = useUserStore((s) => s.preferences.theme);
  const systemDark = useSyncExternalStore(subscribe, () => media?.matches ?? false, () => false);
  return pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
}

/** Applies theme, language and motion preferences to the document. */
export function useApplyPreferences() {
  const theme = useResolvedTheme();
  const language = useUserStore((s) => s.preferences.language);
  const motionPref = useUserStore((s) => s.preferences.motion);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121318' : '#F7F5F0');
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = motionPref === 'reduce' ? 'true' : 'false';
  }, [motionPref]);
}
