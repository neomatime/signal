import { useEffect } from 'react';
import { SITE, absoluteUrl } from '../content/site';

interface SeoInput {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  jsonLd?: object;
}

function upsert(selector: string, create: () => HTMLElement, set: (el: HTMLElement) => void) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  set(el);
}

const meta = (attr: 'name' | 'property', key: string, content: string) =>
  upsert(
    `meta[${attr}="${key}"]`,
    () => {
      const m = document.createElement('meta');
      m.setAttribute(attr, key);
      return m;
    },
    (el) => el.setAttribute('content', content),
  );

/**
 * Keeps the document head in step with client-side navigation. The static HTML for each route is
 * written at build time (see vite-plugin-seo), which is what crawlers and link previews read first.
 */
export function useSeo({ title, description, path, noindex, jsonLd }: SeoInput) {
  useEffect(() => {
    document.title = title;
    const url = absoluteUrl(path);
    const image = `${SITE.url}${SITE.ogImage}`;
    meta('name', 'description', description);
    meta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:url', url);
    meta('property', 'og:type', 'website');
    meta('property', 'og:site_name', SITE.name);
    meta('property', 'og:image', image);
    meta('name', 'twitter:card', 'summary_large_image');
    meta('name', 'twitter:title', title);
    meta('name', 'twitter:description', description);
    meta('name', 'twitter:image', image);
    upsert(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement('link');
        l.setAttribute('rel', 'canonical');
        return l;
      },
      (el) => el.setAttribute('href', url),
    );
    const prior = document.head.querySelector('script[data-seo-jsonld]');
    prior?.remove();
    if (jsonLd) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.setAttribute('data-seo-jsonld', '');
      s.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(s);
    }
    return () => document.head.querySelector('script[data-seo-jsonld]')?.remove();
  }, [title, description, path, noindex, jsonLd]);
}
