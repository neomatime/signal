import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ClosingCTA } from '../components/closing-cta';
import { PageIntro } from '../components/page-intro';
import { IconTile, Reveal } from '../components/primitives';
import { SearchBox } from '../components/search-box';
import { FEATURED_GUIDE_SLUGS, GUIDES, GUIDE_CATEGORIES, categoryById, guideBySlug, type Guide, type GuideCategoryId } from '../content/guides';
import { search } from '../lib/search';
import { useSeo } from '../lib/use-seo';
import { cn } from '@/lib/utils';

const toSearchable = (g: Guide) => ({ title: g.title, keywords: g.keywords, body: [g.summary, g.intro, ...g.steps.flatMap((s) => [s.title, s.body])] });

function GuideCard({ g }: { g: Guide }) {
  const cat = categoryById(g.category);
  return (
    <Link to={`/resources/guides/${g.slug}`} className="group flex h-full flex-col rounded-[var(--radius-md)] border border-line bg-surface-raised p-6 transition-shadow duration-300 hover:shadow-soft">
      <span className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-fg-subtle">
        <IconTile icon={cat.icon} className="size-5" /> {cat.label}
      </span>
      <h3 className="mt-4 text-lg font-normal text-fg group-hover:text-accent-strong">{g.title}</h3>
      <p className="mt-2 flex-1 leading-relaxed text-fg-muted">{g.summary}</p>
      <span className="mt-4 text-sm text-fg-subtle">{g.readMinutes} min read</span>
    </Link>
  );
}

export default function ProductGuidesPage() {
  useSeo({ title: 'Product Guides — SIGNAL.', description: 'Step-by-step guides for every area of SIGNAL. Search by keyword or browse by category.', path: '/resources/product-guides' });
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [cat, setCat] = useState<GuideCategoryId | 'all'>('all');
  const setQ = (v: string) => setParams(v ? { q: v } : {}, { replace: true });

  const results = useMemo(() => search(GUIDES.filter((g) => cat === 'all' || g.category === cat), q, toSearchable), [q, cat]);
  const filtering = q.trim() !== '' || cat !== 'all';
  const featured = FEATURED_GUIDE_SLUGS.map(guideBySlug).filter((g): g is Guide => !!g);

  return (
    <>
      <PageIntro trail={[{ label: 'Resources' }, { label: 'Product Guides' }]} eyebrow="Product guides" title="How each area of SIGNAL works." lede="Practical, step-by-step guides written against the current prototype.">
        <SearchBox className="mt-8 max-w-2xl" value={q} onChange={setQ} label="Search guides" placeholder="Search guides, e.g. schedule, approval, export" />
        <div role="group" aria-label="Filter by category" className="mt-5 flex flex-wrap gap-2">
          {[{ id: 'all' as const, label: 'All' }, ...GUIDE_CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
              className={cn('min-h-10 rounded-full border px-4 text-sm transition-colors duration-300', cat === c.id ? 'border-carbon bg-carbon text-white' : 'border-line-strong text-fg hover:border-carbon')}
            >
              {c.label}
            </button>
          ))}
        </div>
      </PageIntro>

      {!filtering && (
        <section aria-labelledby="feat-title" className="mk-container pb-[clamp(2rem,4vw,3rem)]">
          <h2 id="feat-title" className="text-sm font-medium uppercase tracking-[0.2em] text-fg-muted">Featured</h2>
          <ul className="mt-5 grid gap-5 md:grid-cols-3">
            {featured.map((g, i) => (
              <Reveal as="li" key={g.slug} delay={i * 0.11}><GuideCard g={g} /></Reveal>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all-title" className="mk-container pb-[clamp(3rem,6vw,5rem)]">
        <h2 id="all-title" className="text-sm font-medium uppercase tracking-[0.2em] text-fg-muted">{filtering ? 'Results' : 'All guides'}</h2>
        <p role="status" aria-live="polite" className="mt-2 text-sm text-fg-subtle">{results.length} {results.length === 1 ? 'guide' : 'guides'}{q.trim() && ` for “${q.trim()}”`}</p>
        {results.length ? (
          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {results.map((g) => (
              <li key={g.slug}><GuideCard g={g} /></li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-[var(--radius-md)] border border-dashed border-line-strong p-10 text-center">
            <p className="text-lg text-fg">No guides match that search.</p>
            <p className="mt-2 text-fg-muted">Try a different word, or clear the filters to see everything.</p>
            <button type="button" onClick={() => { setQ(''); setCat('all'); }} className="mk-link mt-5">Clear search and filters</button>
          </div>
        )}
      </section>

      <ClosingCTA title="Prefer a guided walkthrough?" subtitle="Make your presence felt with SIGNAL." />
    </>
  );
}
