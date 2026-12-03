import type { Page } from '@playwright/test';

/** Start each page load with a demonstration session (the app's route guard is UX-only). */
export async function useDemoSession(page: Page) {
  await page.addInitScript(() => {
    const key = 'signal.v1.auth';
    if (!window.sessionStorage.getItem('e2e-session-seeded')) {
      window.localStorage.setItem(key, JSON.stringify({ state: { session: { method: 'password', email: 'e2e@himark.demo', startedAt: new Date().toISOString() } }, version: 1 }));
      window.sessionStorage.setItem('e2e-session-seeded', '1');
    }
  });
}
