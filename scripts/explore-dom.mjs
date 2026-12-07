import { chromium } from '@playwright/test';
const BASE = 'http://localhost:5173';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => localStorage.setItem('signal.v1.auth', JSON.stringify({ state: { session: { method: 'password', email: 'p@himark.demo', startedAt: new Date().toISOString() } }, version: 1 })));
const page = await ctx.newPage();
const dump = (sel, idx) => page.evaluate(([sel, idx]) => {
  const card = document.querySelectorAll(sel)[idx];
  const out = [];
  const walk = (el, d) => { if (d > 5) return; out.push('  '.repeat(d) + el.tagName.toLowerCase() + (el.getAttribute('role') ? `[${el.getAttribute('role')}]` : '') + ' ' + (el.className?.toString?.().slice(0, 50) ?? '') + ' ' + (el.children.length === 0 ? (el.textContent || '').slice(0, 20) : '')); [...el.children].slice(0, 6).forEach((c) => walk(c, d + 1)); };
  walk(card, 0); return out.join('\n');
}, [sel, idx]);
await page.goto(BASE + '/content-studio'); await page.waitForTimeout(1500);
console.log(await dump('.card', 2));
await page.goto(BASE + '/campaigns'); await page.waitForTimeout(1500);
console.log('-----\n' + await dump('.card', 2));
await browser.close();
