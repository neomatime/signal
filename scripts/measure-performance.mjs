// Measures LCP, CLS and transfer size on key public pages with a real Chromium (not Lighthouse).
import { chromium } from '@playwright/test';
const base = process.env.BASE ?? 'http://localhost:4180';
const pages = ['/', '/product/content-studio', '/solutions/marketing-teams', '/resources/faq', '/resources/product-guides'];
const browser = await chromium.launch();
for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, deviceScaleFactor: 1 });
  for (const path of pages) {
    const page = await ctx.newPage();
    let bytes = 0;
    page.on('response', async (r) => { try { bytes += (await r.body()).length; } catch {} });
    await page.addInitScript(() => {
      window.__m = { lcp: 0, cls: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => window.__m);
    console.log(`${name.padEnd(8)} ${path.padEnd(30)} LCP ${Math.round(m.lcp)}ms  CLS ${m.cls.toFixed(3)}  ${(bytes / 1024).toFixed(0)} KB`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
