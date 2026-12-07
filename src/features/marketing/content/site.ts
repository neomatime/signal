/** Site-wide constants. Plain data only — the build reads this to generate per-page metadata and the sitemap. */
export const SITE = {
  name: 'SIGNAL',
  /** Configured production domain (Vercel project domain). */
  url: 'https://signal.himark.co.za',
  tagline: 'Make your presence felt.',
  positioning: 'The marketing operating system',
  developer: 'HIMARK',
  year: 2026,
  ogImage: '/images/marketing/og/signal-og.jpg',
} as const;

export const absoluteUrl = (path: string) => `${SITE.url}${path === '/' ? '' : path}`;

export const PRICING_NOTICE = {
  title: 'Pricing',
  body: 'Pricing is still being finalised. Book a demo and we’ll walk you through SIGNAL for your team.',
};
