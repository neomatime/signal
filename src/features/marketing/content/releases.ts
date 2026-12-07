import type { PreviewKey } from './previews';

export type ReleaseCategory = 'new-feature' | 'improvement' | 'fix';

export const RELEASE_CATEGORIES: Record<ReleaseCategory, { label: string; description: string }> = {
  'new-feature': { label: 'New feature', description: 'Major additions that expand what you can do with SIGNAL.' },
  improvement: { label: 'Improvement', description: 'Enhancements to make your workflow faster and smoother.' },
  fix: { label: 'Fix', description: 'Resolutions for bugs and reported issues.' },
};

export interface Release {
  slug: string;
  /** ISO date of the build. */
  date: string;
  /** Short git commit of the build — the verifiable identifier until formal version numbers exist. */
  build: string;
  category: ReleaseCategory;
  title: string;
  summary: string;
  details: string[];
  image: PreviewKey;
}

/**
 * Release history comes from the repository's commit history, newest first. SIGNAL has no tagged versions
 * yet, so each entry is identified by its build (commit) rather than an invented version number.
 */
export const RELEASES: Release[] = [
  {
    slug: 'public-website',
    date: '2026-12-07',
    build: '3d82612',
    category: 'new-feature',
    title: 'The SIGNAL public website',
    summary: 'Fifteen product, solution and resource pages, with working search, guides and release notes.',
    details: [
      'Product and Solutions pages, product guides with search, an FAQ with an accordion, and these release notes.',
      'Navigation menus now open real pages, and every call to action reaches the sign-in or the demo request.',
      'Previews on the site are real captures of the prototype. Integrations are labelled as simulated, and no pricing is published.',
    ],
    image: 'overview',
  },
  {
    slug: 'settings-channel-layout-fix',
    date: '2026-12-04',
    build: '0fe28fc',
    category: 'fix',
    title: 'Channel preferences fit their card',
    summary: 'Long labels in the Settings channel preferences no longer run past the edge of their card.',
    details: [
      'Dropdowns now shrink to fit their space and shorten long labels instead of overflowing.',
      'Each channel’s name sits above its two dropdowns until the card is wide enough for a single row.',
    ],
    image: 'integrations-catalogue',
  },
  {
    slug: 'direct-links-to-every-page',
    date: '2026-12-03',
    build: '07e07e9',
    category: 'fix',
    title: 'Direct links to every page',
    summary: 'Opening or refreshing a SIGNAL address directly now loads the right page.',
    details: ['Addresses such as the sign-in page and the Overview load correctly when visited directly or refreshed, rather than returning a not-found error.'],
    image: 'overview',
  },
  {
    slug: 'faster-public-backgrounds',
    date: '2026-12-03',
    build: 'ff6c0ac',
    category: 'improvement',
    title: 'Faster public page backgrounds',
    summary: 'The landing and sign-in backgrounds are about 45% smaller, with identical artwork.',
    details: ['Backgrounds now ship as lossless WebP, so they look exactly as designed while downloading faster.'],
    image: 'content-studio',
  },
  {
    slug: 'landing-page-and-sign-in',
    date: '2026-12-03',
    build: '54a57ae',
    category: 'new-feature',
    title: 'Landing page and simulated sign-in',
    summary: 'A dark, cinematic landing page and sign-in lead into the SIGNAL workspace.',
    details: [
      'Landing page with navigation menus and a demo request form.',
      'Sign-in with email and password, plus a simulated Microsoft sign-in. Both are demonstrations: nothing is sent to a server.',
      'Signing out returns to the sign-in page.',
    ],
    image: 'overview',
  },
  {
    slug: 'functional-prototype',
    date: '2026-12-03',
    build: 'f9291e6',
    category: 'new-feature',
    title: 'SIGNAL functional prototype',
    summary: 'The first working build of the SIGNAL workspace, running on demonstration data.',
    details: [
      'Overview, Content Studio with approvals, Calendar, AI Agent, Campaigns, Analytics and Integrations.',
      'Settings with team roles, and a profile with light and dark themes.',
      'All services are simulated and data stays in your browser.',
    ],
    image: 'ai-agent',
  },
];

export const releaseBySlug = (slug: string) => RELEASES.find((r) => r.slug === slug);
