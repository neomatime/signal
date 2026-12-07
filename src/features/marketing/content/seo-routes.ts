import { FAQ_CATEGORIES } from './faqs';
import { GUIDES } from './guides';
import { PRODUCTS } from './products';
import { RELEASES } from './releases';
import { SEO_HOME } from './seo-home';
import { SITE, absoluteUrl } from './site';
import { SOLUTIONS } from './solutions';

export interface SeoEntry {
  path: string;
  title: string;
  description: string;
  /** Excluded from the sitemap and marked noindex. */
  noindex?: boolean;
}

const t = (s: string) => `${s} — SIGNAL.`;

/** Every public, indexable route. The build uses this for per-page HTML metadata and the sitemap. */
export const PUBLIC_SEO: SeoEntry[] = [
  { path: '/', ...SEO_HOME },
  ...PRODUCTS.map((p) => ({ path: p.path, title: p.seoTitle, description: p.seoDescription })),
  ...SOLUTIONS.map((s) => ({ path: s.path, title: s.seoTitle, description: s.seoDescription })),
  { path: '/pricing', title: 'Pricing — SIGNAL.', description: 'Simple pricing for modern marketing teams, in South African rand: Starter, Growth, Scale and Enterprise.' },
  { path: '/resources/getting-started', title: 'Getting Started — SIGNAL.', description: 'Your first steps in SIGNAL: set up the workspace, create content, run a campaign and read the results.' },
  { path: '/resources/product-guides', title: 'Product Guides — SIGNAL.', description: 'Step-by-step guides for every area of SIGNAL. Search by keyword or browse by category.' },
  { path: '/resources/faq', title: 'Frequently Asked Questions — SIGNAL.', description: 'Answers about getting started, content creation, publishing, analytics, billing and security.' },
  { path: '/resources/whats-new', title: 'What’s New — SIGNAL.', description: 'Release notes for SIGNAL, drawn from the product’s own build history.' },
  ...GUIDES.map((g) => ({ path: `/resources/guides/${g.slug}`, title: t(g.title), description: g.summary })),
  ...RELEASES.map((r) => ({ path: `/resources/releases/${r.slug}`, title: t(r.title), description: r.summary })),
  { path: '/privacy', title: 'Privacy — SIGNAL.', description: 'How the SIGNAL prototype handles information: what it keeps, where, and what it never sends.' },
  { path: '/terms', title: 'Terms — SIGNAL.', description: 'Terms of use for the SIGNAL prototype: what it is, how to use it, and what it does not promise.' },
];

export const seoFor = (path: string) => PUBLIC_SEO.find((e) => e.path === path);

/** FAQ structured data uses the real answers rendered on the page. */
export const faqJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_CATEGORIES.flatMap((c) => c.items).map((i) => ({ '@type': 'Question', name: i.question, acceptedAnswer: { '@type': 'Answer', text: i.answer } })),
});

export const sitemapXml = (lastmod: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_SEO.filter((e) => !e.noindex)
    .map((e) => `  <url><loc>${absoluteUrl(e.path)}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;

export { SITE };
