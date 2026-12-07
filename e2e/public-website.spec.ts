import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { GUIDES } from '../src/features/marketing/content/guides';
import { NAV_MENUS } from '../src/features/marketing/content/navigation';
import { RELEASES } from '../src/features/marketing/content/releases';
import { PUBLIC_SEO } from '../src/features/marketing/content/seo-routes';

const PAGES = PUBLIC_SEO.map((e) => e.path);

async function noHorizontalScroll(page: Page) {
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw, 'horizontal overflow').toBeLessThanOrEqual(cw);
}

test.describe('every public route loads with real content', () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      expect(await page.title()).toBeTruthy();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path === '/' ? '' : path}$`));
      expect(errors).toEqual([]);
    });
  }
});

test('all 15 required pages are reachable from the navigation, with no dead links', async ({ page }) => {
  await page.goto('/product/content-studio');
  const links = new Set<string>();
  for (const m of NAV_MENUS) for (const i of m.items) links.add(i.to);
  expect(links.size).toBe(15);
  for (const to of links) {
    const res = await page.request.get(to);
    expect(res.status(), to).toBe(200);
  }
});

test('footer has the required links and nothing extra', async ({ page }) => {
  await page.goto('/resources/faq');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByText('© 2026 SIGNAL · A HIMARK product')).toBeVisible();
  for (const name of ['Content Studio', 'Marketing Teams', 'Getting Started', 'Privacy', 'Terms']) await expect(footer.getByRole('link', { name })).toBeVisible();
  for (const name of ['Careers', 'Blog', 'About', 'Contact']) await expect(footer.getByRole('link', { name })).toHaveCount(0);
});

test.describe('navigation menus', () => {
  test('hover opens, one at a time, Escape and outside click close, active category is marked', async ({ page }) => {
    await page.goto('/solutions/brand-management');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.locator('[data-active-indicator]')).toHaveCount(1);
    await expect(nav.getByRole('button', { name: 'Solutions' }).locator('[data-active-indicator]')).toHaveCount(1);

    await nav.getByRole('button', { name: 'Product' }).hover();
    await expect(nav.getByRole('button', { name: 'Product' })).toHaveAttribute('aria-expanded', 'true');
    await nav.getByRole('button', { name: 'Resources' }).hover();
    await expect(nav.getByRole('button', { name: 'Resources' })).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('button', { name: 'Product' })).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press('Escape');
    await expect(nav.getByRole('button', { name: 'Resources' })).toHaveAttribute('aria-expanded', 'false');

    await nav.getByRole('button', { name: 'Product' }).click();
    await page.mouse.click(10, 600);
    await expect(nav.getByRole('button', { name: 'Product' })).toHaveAttribute('aria-expanded', 'false');
  });

  test('keyboard opens a menu, arrows move, Enter navigates', async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Resources' });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('link', { name: /Getting Started/ }).first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/resources\/product-guides$/);
  });

  test('the Product menu is two columns', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Product' }).click();
    const links = page.getByRole('navigation', { name: 'Main' }).getByRole('link');
    const a = await links.nth(0).boundingBox();
    const b = await links.nth(1).boundingBox();
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(4);
    expect(b!.x).toBeGreaterThan(a!.x + 100);
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('expandable menu navigates and closes', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const nav = page.getByRole('navigation', { name: 'Mobile' });
    await nav.getByRole('button', { name: 'Solutions' }).click();
    await nav.getByRole('link', { name: /Brand Management/ }).click();
    await expect(page).toHaveURL(/\/solutions\/brand-management$/);
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden();
    await noHorizontalScroll(page);
  });
});

test.describe('responsive: no horizontal scroll', () => {
  for (const width of [375, 768, 1024, 1440, 1920]) {
    test(`${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/', '/pricing', '/product/integrations', '/solutions/marketing-teams', '/resources/getting-started', '/resources/product-guides', '/resources/faq', '/resources/whats-new', `/resources/guides/${GUIDES[0].slug}`]) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await noHorizontalScroll(page);
      }
    });
  }
});

test('CTAs open the existing demo request and sign-in', async ({ page }) => {
  await page.goto('/product/ai-agent');
  await page.getByRole('region', { name: /Make more possible/ }).getByRole('button', { name: 'Book a Demo' }).click();
  await expect(page.getByRole('dialog', { name: 'Book a demo' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('region', { name: /Make more possible/ }).getByRole('button', { name: 'Get Started' }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test.describe('product guides', () => {
  test('search filters, announces a count and recovers from no results', async ({ page }) => {
    await page.goto('/resources/product-guides');
    const box = page.getByRole('searchbox', { name: 'Search guides' });
    await box.fill('schedule');
    await expect(page.getByRole('link', { name: /schedule/i }).first()).toBeVisible();
    await box.fill('zzzqqq');
    await expect(page.getByText('No guides match that search.')).toBeVisible();
    await page.getByRole('button', { name: 'Clear search and filters' }).click();
    await expect(page.getByText(`${GUIDES.length} guides`)).toBeVisible();
  });

  test('category filter narrows the list', async ({ page }) => {
    await page.goto('/resources/product-guides');
    await page.getByRole('group', { name: 'Filter by category' }).getByRole('button', { name: 'Analytics' }).click();
    const n = GUIDES.filter((g) => g.category === 'analytics').length;
    await expect(page.getByText(new RegExp(`^${n} guides?$`))).toBeVisible();
  });

  test('article has breadcrumb, steps, related and working previous/next', async ({ page }) => {
    const g = GUIDES[1];
    await page.goto(`/resources/guides/${g.slug}`);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Product Guides' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(g.title);
    await expect(page.locator('ol li').first()).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Related' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Guide navigation' }).getByRole('link', { name: GUIDES[2].shortTitle }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(GUIDES[2].title);
  });

  test('an unknown guide returns to the guides index', async ({ page }) => {
    await page.goto('/resources/guides/not-a-guide');
    await expect(page).toHaveURL(/\/resources\/product-guides$/);
  });
});

test.describe('FAQ', () => {
  test('accordion opens one answer at a time with correct aria', async ({ page }) => {
    await page.goto('/resources/faq');
    const first = page.getByRole('button', { name: 'What is SIGNAL?' });
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('region', { name: 'What is SIGNAL?' })).toBeVisible();
    await page.getByRole('button', { name: 'How do I create an account?' }).click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
  });

  test('search spans categories; categories switch', async ({ page }) => {
    await page.goto('/resources/faq');
    await page.getByRole('tab', { name: 'Analytics' }).click();
    await expect(page.getByRole('button', { name: 'What analytics are available?' })).toBeVisible();
    await page.getByRole('searchbox', { name: 'Search questions' }).fill('trial');
    await expect(page.getByRole('button', { name: 'Is there a free trial?' })).toBeVisible();
    await page.getByRole('searchbox', { name: 'Search questions' }).fill('qqqzzz');
    await expect(page.getByText('No questions match that search.')).toBeVisible();
  });

  test('an answer link opens the demo request', async ({ page }) => {
    await page.goto('/resources/faq');
    await page.getByRole('button', { name: 'Is there a free trial?' }).click();
    await page.getByRole('button', { name: 'Book a demo', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Book a demo' })).toBeVisible();
  });

  test('has FAQ structured data', async ({ page }) => {
    await page.goto('/resources/faq');
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(ld!)['@type']).toBe('FAQPage');
  });
});

test.describe("What's New", () => {
  test('timeline filters and opens release notes with older/newer navigation', async ({ page }) => {
    await page.goto('/resources/whats-new');
    await expect(page.getByRole('article')).toHaveCount(RELEASES.length);
    await page.getByRole('group', { name: 'Filter by type' }).getByRole('button', { name: 'Fix' }).click();
    await expect(page.getByRole('article')).toHaveCount(RELEASES.filter((r) => r.category === 'fix').length);
    await page.getByRole('link', { name: RELEASES[1].title }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(RELEASES[1].title);
    await page.getByRole('navigation', { name: 'Release navigation' }).getByRole('link', { name: RELEASES[0].title }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(RELEASES[0].title);
  });
});

test.describe('SEO', () => {
  test('client navigation updates title and canonical', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Resources' }).click();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Frequently Asked/ }).click();
    await expect(page).toHaveTitle(/Frequently Asked Questions/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://signal.himark.co.za/resources/faq');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Frequently Asked/);
  });

  test('static HTML carries each page’s own metadata, and sitemap/robots exist', async ({ request }) => {
    // Read the built file: `vite preview` serves the SPA fallback for extensionless paths, while the host serves the directory index.
    const html = readFileSync('dist/product/analytics/index.html', 'utf8');
    expect(html).toContain('<title>Analytics — SIGNAL.</title>');
    expect(html).toContain('rel="canonical" href="https://signal.himark.co.za/product/analytics"');
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const p of PAGES) expect(sitemap).toContain(`<loc>https://signal.himark.co.za${p === '/' ? '' : p}</loc>`);
    expect(sitemap).not.toContain('/login');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://signal.himark.co.za/sitemap.xml');
  });

  test('the sign-in is not indexable', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test('reduced motion: content is visible without animation', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/product/content-studio');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole('heading', { name: /How teams use Content Studio/ })).toBeVisible();
  await ctx.close();
});

test.describe('pricing', () => {
  test('shows the four plans with the supplied prices and Growth highlighted', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Simple pricing for modern marketing teams.');
    for (const [name, price] of [['Starter', 'R1,499'], ['Growth', 'R3,999'], ['Scale', 'R7,999']]) {
      await expect(page.getByRole('article', { name }).getByText(price)).toBeVisible();
    }
    await expect(page.getByRole('article', { name: 'Enterprise' }).getByText('Let’s talk')).toBeVisible();
    await expect(page.getByRole('article', { name: 'Growth' }).getByText('Most popular')).toBeVisible();
    await expect(page.getByText(/Prices exclude VAT/)).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' }).locator('[data-active-indicator]')).toHaveCount(1);
  });

  test('annual billing shows the 15% discounted monthly price', async ({ page }) => {
    await page.goto('/pricing');
    await page.getByRole('button', { name: /Annual/ }).click();
    await expect(page.getByRole('article', { name: 'Growth' }).getByText('R3,399')).toBeVisible();
    await expect(page.getByRole('article', { name: 'Starter' }).getByText('R1,274')).toBeVisible();
    await expect(page.getByRole('article', { name: 'Starter' }).getByText(/Billed annually/)).toBeVisible();
    await page.getByRole('button', { name: 'Monthly' }).click();
    await expect(page.getByRole('article', { name: 'Growth' }).getByText('R3,999')).toBeVisible();
  });

  test('plan buttons reach the sign-in and the demo request', async ({ page }) => {
    await page.goto('/pricing');
    await page.getByRole('button', { name: 'Talk to Sales: Enterprise' }).click();
    await expect(page.getByRole('dialog', { name: 'Book a demo' })).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('button', { name: 'Get Started: Growth' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('common questions open and answer', async ({ page }) => {
    await page.goto('/pricing');
    await page.getByRole('button', { name: 'How does billing work?' }).click();
    await expect(page.getByRole('region', { name: 'How does billing work?' })).toBeVisible();
  });
});
