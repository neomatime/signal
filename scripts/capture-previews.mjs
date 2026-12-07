/**
 * Captures the product previews used on the public website from the running SIGNAL prototype.
 * Every image is a real render of the app (demonstration data), so previews never drift into mock-ups.
 *
 *   npm run dev            # in one terminal
 *   node scripts/capture-previews.mjs <outDir>
 *
 * Output is PNG; encode to WebP afterwards (see scripts/encode-previews.sh).
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173';
const OUT = process.argv[2];
if (!OUT) throw new Error('Usage: node scripts/capture-previews.mjs <outDir>');
mkdirSync(OUT, { recursive: true });

const SESSION = { state: { session: { method: 'password', email: 'preview@himark.demo', startedAt: new Date().toISOString() } }, version: 1 };

const HEROES = [
  ['overview', '/overview', 780],
  ['content-studio', '/content-studio', 780],
  ['calendar', '/calendar', 780],
  ['ai-agent', '/ai-agent', 780],
  ['campaigns', '/campaigns', 780],
  ['analytics', '/analytics', 800],
  ['integrations', '/integrations', 780],
];

const browser = await chromium.launch();

async function open(scale, path) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: scale, colorScheme: 'light' });
  await ctx.addInitScript((s) => localStorage.setItem('signal.v1.auth', JSON.stringify(s)), SESSION);
  const page = await ctx.newPage();
  await page.goto(BASE + path);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2200); // charts and entrance motion settle
  return { ctx, page };
}

// Whole-page heroes: navigation, title and the first row of the page.
for (const [name, path, height] of HEROES) {
  const { ctx, page } = await open(1.5, path);
  await page.screenshot({ path: join(OUT, `${name}.png`), clip: { x: 0, y: 0, width: 1440, height: height }, animations: 'disabled' });
  await ctx.close();
  console.log('hero', name);
}

const card = (page, i) => page.locator('.card').nth(i);

/** Keep the first `rows` table rows and drop everything after the table, so the card ends cleanly. */
const trim = (page, i, rows) =>
  card(page, i).evaluate((el, n) => {
    el.querySelectorAll('tbody tr').forEach((tr, k) => k >= n && tr.remove());
    const wrap = el.querySelector('table')?.closest('div');
    while (wrap?.nextElementSibling) wrap.nextElementSibling.remove();
    el.style.height = 'auto'; // the grid stretches cards; let this one end after its last row
  }, rows);

async function shot(name, path, run) {
  const { ctx, page } = await open(2, path);
  await run(page);
  console.log('part', name);
  await ctx.close();
}

await shot('content-library', '/content-studio', async (p) => {
  await trim(p, 2, 3);
  await card(p, 2).screenshot({ path: join(OUT, 'content-library.png'), animations: 'disabled' });
});
await shot('brand-assets', '/content-studio', (p) => card(p, 1).screenshot({ path: join(OUT, 'brand-assets.png'), animations: 'disabled' }));
await shot('calendar-board', '/calendar', async (p) => {
  const a = await card(p, 0).boundingBox();
  const b = await card(p, 1).boundingBox();
  await p.screenshot({ path: join(OUT, 'calendar-board.png'), clip: { x: a.x - 8, y: a.y - 8, width: b.x + b.width - a.x + 16, height: 392 }, animations: 'disabled' });
});
await shot('agent-automation', '/ai-agent', (p) => card(p, 2).screenshot({ path: join(OUT, 'agent-automation.png'), animations: 'disabled' }));
await shot('agent-composer', '/ai-agent', (p) => card(p, 0).screenshot({ path: join(OUT, 'agent-composer.png'), animations: 'disabled' }));
await shot('campaigns-table', '/campaigns', async (p) => {
  await trim(p, 2, 3);
  await card(p, 2).screenshot({ path: join(OUT, 'campaigns-table.png'), animations: 'disabled' });
});
await shot('analytics-chart', '/analytics', (p) => card(p, 4).screenshot({ path: join(OUT, 'analytics-chart.png'), animations: 'disabled' }));
await shot('integrations-catalogue', '/integrations', async (p) => {
  const a = await card(p, 2).boundingBox();
  const b = await card(p, 3).boundingBox();
  await card(p, 2).evaluate((el) => el.querySelectorAll('li').forEach((li, k) => k >= 3 && li.remove()));
  await p.screenshot({ path: join(OUT, 'integrations-catalogue.png'), clip: { x: a.x - 8, y: a.y - 8, width: b.x + b.width - a.x + 16, height: 442 }, animations: 'disabled' });
});
await shot('overview-channels', '/overview', (p) => card(p, 1).screenshot({ path: join(OUT, 'overview-channels.png'), animations: 'disabled' }));

await browser.close();
console.log('done');
