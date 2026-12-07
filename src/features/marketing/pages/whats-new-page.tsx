import { useState } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { ClosingCTA } from '../components/closing-cta';
import { PageIntro } from '../components/page-intro';
import { PreviewImage, Reveal, Swoop } from '../components/primitives';
import { RELEASES, RELEASE_CATEGORIES, type ReleaseCategory } from '../content/releases';
import { useSeo } from '../lib/use-seo';

export const formatDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function CategoryTag({ c }: { c: ReleaseCategory }) {
  return <span className="inline-flex rounded-full bg-surface-muted px-3 py-1 text-xs uppercase tracking-[0.14em] text-fg-muted">{RELEASE_CATEGORIES[c].label}</span>;
}

export default function WhatsNewPage() {
  useSeo({ title: 'What’s New — SIGNAL.', description: 'Release notes for SIGNAL, drawn from the product’s own build history.', path: '/resources/whats-new' });
  const [cat, setCat] = useState<ReleaseCategory | 'all'>('all');
  const list = RELEASES.filter((r) => cat === 'all' || r.category === cat);

  return (
    <>
      <PageIntro trail={[{ label: 'Resources' }, { label: 'What’s New' }]} eyebrow="What’s new" title="Recent updates to SIGNAL." lede="Each entry comes from the product’s build history and is identified by its build number. SIGNAL has no formal version numbers yet.">
        <div role="group" aria-label="Filter by type" className="mt-8 flex flex-wrap gap-2">
          {(['all', 'new-feature', 'improvement', 'fix'] as const).map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn('min-h-10 rounded-full border px-4 text-sm transition-colors duration-300', cat === c ? 'border-carbon bg-carbon text-white' : 'border-line-strong text-fg hover:border-carbon')}>
              {c === 'all' ? 'All' : RELEASE_CATEGORIES[c].label}
            </button>
          ))}
        </div>
      </PageIntro>

      <section aria-label="Release timeline" className="mk-container pb-[clamp(3rem,6vw,5rem)]">
        <ol className="relative space-y-10 border-l border-line-strong pl-6 sm:pl-10">
          {list.map((r, i) => (
            <Reveal as="li" key={r.slug} from={i % 2 ? 'right' : 'left'} className="relative">
              <span className="absolute -left-[1.85rem] top-2 size-3 rounded-full border-2 border-accent bg-bg sm:-left-[2.85rem]" aria-hidden />
              <article className="grid gap-6 rounded-[var(--radius-md)] border border-line bg-surface-raised p-5 sm:p-7 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-fg-muted">
                    <CategoryTag c={r.category} />
                    <time dateTime={r.date}>{formatDate(r.date)}</time>
                    <span>Build {r.build}</span>
                  </div>
                  <h2 className="mt-4 text-2xl font-light text-fg">
                    <Link to={`/resources/releases/${r.slug}`} className="hover:text-accent-strong">{r.title}</Link>
                  </h2>
                  <p className="mt-2 leading-relaxed text-fg-muted">{r.summary}</p>
                  <Link to={`/resources/releases/${r.slug}`} className="mk-link mt-4" aria-label={`Read the notes for ${r.title}`}>Read release notes</Link>
                </div>
                <Swoop side={i % 2 ? 'left' : 'right'} className="hidden lg:block"><PreviewImage id={r.image} sizes="(min-width:1024px) 30vw, 100vw" /></Swoop>
              </article>
            </Reveal>
          ))}
        </ol>
        {list.length === 0 && <p className="text-fg-muted">No updates of this type yet.</p>}
      </section>

      <ClosingCTA title="See what’s new for yourself." subtitle="Make your presence felt with SIGNAL." />
    </>
  );
}
