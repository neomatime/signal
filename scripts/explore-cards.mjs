import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173';
const PAGES = ['/overview', '/content-studio', '/calendar', '/ai-agent', '/campaigns', '/analytics', '/integrations'];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => {
  localStorage.setItem('signal.v1.auth', JSON.stringify({ state: { session: { method: 'password', email: 'preview@himark.demo', startedAt: new Date().toISOString() } }, version: 1 }));
});
const page = await ctx.newPage();
for (const p of PAGES) {
  await page.goto(BASE + p);
  await page.waitForTimeout(1800);
  const cards = await page.evaluate(() =>
    [...document.querySelectorAll('.card')].map((el, i) => {
      const r = el.getBoundingClientRect();
      const h = el.querySelector('h1,h2,h3,h4,[class*=eyebrow]');
      return { i, text: (h?.textContent ?? el.textContent ?? '').trim().slice(0, 40), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
    }),
  );
  console.log(p, JSON.stringify(cards));
}
await browser.close();
