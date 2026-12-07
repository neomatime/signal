import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { PUBLIC_SEO, sitemapXml, faqJsonLd } from './src/features/marketing/content/seo-routes';
import { absoluteUrl } from './src/features/marketing/content/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function setTag(html: string, pattern: RegExp, replacement: string) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html;
}

/**
 * After the build, writes a copy of index.html for every public route with that page's own title,
 * description, canonical and social tags, plus sitemap.xml. Crawlers and link previews read these
 * without running the app; the SPA then takes over exactly as before.
 */
export function seoPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'signal-seo',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const e of PUBLIC_SEO) {
        const url = absoluteUrl(e.path);
        let html = template;
        html = setTag(html, /<title>[^<]*<\/title>/, `<title>${esc(e.title)}</title>`);
        html = setTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(e.description)}" />`);
        html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
        html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(e.title)}" />`);
        html = setTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(e.description)}" />`);
        html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
        html = setTag(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(e.title)}" />`);
        html = setTag(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(e.description)}" />`);
        if (e.path === '/resources/faq') html = html.replace('</head>', `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(faqJsonLd())}</script></head>`);
        if (e.path === '/') {
          writeFileSync(join(outDir, 'index.html'), html);
          continue;
        }
        const file = join(outDir, e.path, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      }
      writeFileSync(join(outDir, 'sitemap.xml'), sitemapXml(new Date().toISOString().slice(0, 10)));
    },
  };
}
