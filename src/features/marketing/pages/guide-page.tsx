import { ArrowLeft, ArrowRight, Info, Lightbulb, Clock3 } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router';
import { cn } from '@/lib/utils';
import { ClosingCTA } from '../components/closing-cta';
import { Breadcrumb, Eyebrow, PreviewImage, TextLink } from '../components/primitives';
import { GUIDES, categoryById, guideBySlug, type GuideNote } from '../content/guides';
import { useSeo } from '../lib/use-seo';

const NOTE: Record<GuideNote['kind'], { label: string; icon: typeof Info; tone: string }> = {
  available: { label: 'Available in the prototype', icon: Info, tone: 'bg-surface-muted' },
  planned: { label: 'Planned', icon: Clock3, tone: 'bg-surface-accent' },
  tip: { label: 'Tip', icon: Lightbulb, tone: 'bg-surface-muted' },
};

export default function GuidePage() {
  const { slug = '' } = useParams();
  const g = guideBySlug(slug);
  useSeo({ title: g ? `${g.title} — SIGNAL.` : 'Guide — SIGNAL.', description: g?.summary ?? '', path: `/resources/guides/${slug}`, noindex: !g });
  if (!g) return <Navigate to="/resources/product-guides" replace />;

  const i = GUIDES.findIndex((x) => x.slug === g.slug);
  const prev = GUIDES[i - 1];
  const next = GUIDES[i + 1];
  const related = g.related.map(guideBySlug).filter((x): x is NonNullable<typeof x> => !!x);
  const cat = categoryById(g.category);

  return (
    <>
      <div className="mk-container pt-6">
        <Breadcrumb trail={[{ label: 'Resources' }, { label: 'Product Guides', to: '/resources/product-guides' }, { label: g.shortTitle }]} />
      </div>

      <article className="mk-container grid gap-12 py-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-16">
        <div className="min-w-0">
          <Eyebrow>{cat.label}</Eyebrow>
          <h1 className="mk-display mk-h1 mt-7 !text-[clamp(2.2rem,4vw,3.4rem)]">{g.title}</h1>
          <p className="mt-4 text-sm text-fg-subtle">{g.readMinutes} min read</p>
          <p className="mk-lede mt-6">{g.intro}</p>

          <PreviewImage id={g.image} className="mt-10" sizes="(min-width:1024px) 60vw, 100vw" priority />

          <h2 className="mk-display mk-h2 mt-14">Steps</h2>
          <ol className="mt-6 space-y-7">
            {g.steps.map((s, n) => (
              <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                <span className="flex size-10 items-center justify-center rounded-full border border-line-strong text-sm text-fg" aria-hidden>{n + 1}</span>
                <div>
                  <h3 className="text-lg font-medium text-fg"><span className="sr-only">Step {n + 1}: </span>{s.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-fg-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          {g.notes.length > 0 && (
            <div className="mt-12 space-y-4">
              {g.notes.map((n) => {
                const { label, icon: I, tone } = NOTE[n.kind];
                return (
                  <aside key={n.text} className={cn('flex gap-4 rounded-[var(--radius-md)] border border-line p-5', tone)}>
                    <I className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.5} aria-hidden />
                    <p className="leading-relaxed text-fg"><strong className="font-medium">{label}. </strong>{n.text}</p>
                  </aside>
                );
              })}
            </div>
          )}

          <nav aria-label="Guide navigation" className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
            {prev ? (
              <Link to={`/resources/guides/${prev.slug}`} rel="prev" className="group rounded-[var(--radius-md)] border border-line p-5 hover:shadow-soft">
                <span className="flex items-center gap-2 text-sm text-fg-subtle"><ArrowLeft className="size-4" aria-hidden /> Previous</span>
                <span className="mt-1 block text-fg group-hover:text-accent-strong">{prev.shortTitle}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link to={`/resources/guides/${next.slug}`} rel="next" className="group rounded-[var(--radius-md)] border border-line p-5 text-right hover:shadow-soft">
                <span className="flex items-center justify-end gap-2 text-sm text-fg-subtle">Next <ArrowRight className="size-4" aria-hidden /></span>
                <span className="mt-1 block text-fg group-hover:text-accent-strong">{next.shortTitle}</span>
              </Link>
            )}
          </nav>
        </div>

        <aside aria-label="Related" className="lg:pt-24">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-fg-muted">Related guides</h2>
            <ul className="mt-4 space-y-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link to={`/resources/guides/${r.slug}`} className="block rounded-[var(--radius-md)] border border-line bg-surface-raised p-4 hover:shadow-soft">
                    <span className="block text-fg">{r.shortTitle}</span>
                    <span className="mt-1 block text-sm text-fg-muted">{r.readMinutes} min read</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6"><TextLink to="/resources/product-guides">All product guides</TextLink></div>
          </div>
        </aside>
      </article>

      <ClosingCTA title="See it in the workspace." subtitle="Make your presence felt with SIGNAL." />
    </>
  );
}
