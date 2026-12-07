import { describe, expect, it } from 'vitest';
import { ALL_FAQS, FAQ_CATEGORIES } from '@/features/marketing/content/faqs';
import { FEATURED_GUIDE_SLUGS, GUIDES, QUICK_START_SLUGS, START_HERE_SLUGS, guideBySlug } from '@/features/marketing/content/guides';
import { NAV_MENUS, activeMenuId } from '@/features/marketing/content/navigation';
import { PREVIEWS } from '@/features/marketing/content/previews';
import { PRODUCTS } from '@/features/marketing/content/products';
import { RELEASES } from '@/features/marketing/content/releases';
import { PUBLIC_SEO, sitemapXml } from '@/features/marketing/content/seo-routes';
import { SOLUTIONS } from '@/features/marketing/content/solutions';
import { score, search } from '@/features/marketing/lib/search';

const ROUTES = new Set(PUBLIC_SEO.map((e) => e.path));

describe('marketing content integrity', () => {
  it('has the 15 required pages and every nav target is a real route', () => {
    const nav = NAV_MENUS.flatMap((m) => m.items.map((i) => i.to));
    expect(nav).toHaveLength(15);
    for (const to of nav) expect(ROUTES.has(to), to).toBe(true);
    expect(PRODUCTS).toHaveLength(6);
    expect(SOLUTIONS).toHaveLength(5);
  });

  it('has unique paths and slugs', () => {
    expect(ROUTES.size).toBe(PUBLIC_SEO.length);
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    expect(new Set(RELEASES.map((r) => r.slug)).size).toBe(RELEASES.length);
  });

  it('every guide reference, related link and image resolves', () => {
    for (const s of [...FEATURED_GUIDE_SLUGS, ...QUICK_START_SLUGS, ...START_HERE_SLUGS]) expect(guideBySlug(s), s).toBeDefined();
    for (const g of GUIDES) {
      for (const r of g.related) expect(guideBySlug(r), `${g.slug} → ${r}`).toBeDefined();
      expect(PREVIEWS[g.image], g.slug).toBeDefined();
      expect(g.steps.length).toBeGreaterThan(0);
    }
    for (const p of PRODUCTS) expect(PREVIEWS[p.heroImage]).toBeDefined();
    for (const s of SOLUTIONS) for (const r of s.related) expect(PRODUCTS.some((p) => p.slug === r), r).toBe(true);
  });

  it('FAQ has five categories of three, and every internal link resolves', () => {
    expect(FAQ_CATEGORIES).toHaveLength(5);
    expect(ALL_FAQS).toHaveLength(15);
    for (const f of ALL_FAQS) if (f.link && f.link.to !== 'demo') expect(ROUTES.has(f.link.to), f.link.to).toBe(true);
  });

  it('SEO titles and descriptions are present and sized for search', () => {
    for (const e of PUBLIC_SEO) {
      expect(e.title.length, e.path).toBeGreaterThan(10);
      expect(e.description.length, e.path).toBeGreaterThan(40);
      expect(e.description.length, e.path).toBeLessThanOrEqual(200);
    }
  });

  it('sitemap lists every indexable route and no sign-in or app route', () => {
    const xml = sitemapXml('2026-12-07');
    for (const e of PUBLIC_SEO) expect(xml).toContain(`<loc>https://signal.himark.co.za${e.path === '/' ? '' : e.path}</loc>`);
    expect(xml).not.toMatch(/\.za\/(login|overview|settings|profile|calendar|campaigns)</);
  });

  it('makes no claims the product cannot back up', () => {
    const text = JSON.stringify([PRODUCTS, SOLUTIONS, GUIDES, ALL_FAQS, RELEASES]).toLowerCase();
    for (const banned of ['soc 2', 'iso 27001', 'gdpr compliant', 'hipaa', '99.9%', 'free trial for', 'per month', '/month', 'uptime']) expect(text, banned).not.toContain(banned);
  });

  it('release entries are real builds: short sha and an ISO date', () => {
    for (const r of RELEASES) {
      expect(r.build).toMatch(/^[0-9a-f]{7}$/);
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect([...RELEASES].sort((a, b) => b.date.localeCompare(a.date))[0]).toBe(RELEASES[0]);
  });

  it('highlights the owning nav category', () => {
    expect(activeMenuId('/product/analytics')).toBe('product');
    expect(activeMenuId('/resources/guides/x')).toBe('resources');
    expect(activeMenuId('/privacy')).toBeNull();
  });
});

describe('search', () => {
  const item = (title: string, body: string[] = [], keywords: string[] = []) => ({ title, body, keywords });
  it('requires every word, ranks title above body, ignores case and accents', () => {
    expect(score(item('Schedule a post'), 'SCHEDULE post')).toBeGreaterThan(0);
    expect(score(item('Schedule a post'), 'schedule export')).toBe(0);
    expect(score(item('Other', ['schedule']), 'schedule')).toBeLessThan(score(item('Schedule'), 'schedule'));
    expect(score(item('Café'), 'cafe')).toBeGreaterThan(0);
  });
  it('returns everything for an empty query and finds guides by keyword', () => {
    expect(search(GUIDES, '  ', (g) => ({ title: g.title, body: [g.summary] }))).toHaveLength(GUIDES.length);
    const hits = search(GUIDES, 'approval', (g) => ({ title: g.title, keywords: g.keywords, body: [g.summary, g.intro] }));
    expect(hits.length).toBeGreaterThan(0);
  });
});

describe('pricing', () => {
  it('is a public route and nav link, and uses the supplied prices', async () => {
    const { PLANS, annualMonthly, formatRand } = await import('@/features/marketing/content/pricing');
    expect(ROUTES.has('/pricing')).toBe(true);
    expect(PLANS.map((p) => p.monthly)).toEqual([1499, 3999, 7999, null]);
    expect(PLANS.filter((p) => p.popular).map((p) => p.id)).toEqual(['growth']);
    expect(annualMonthly(3999)).toBe(3399);
    expect(formatRand(1499)).toBe('R1,499');
  });
});
