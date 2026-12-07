import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router';
import { ClosingCTA } from '../components/closing-cta';
import { Breadcrumb, PreviewImage } from '../components/primitives';
import { RELEASES, releaseBySlug } from '../content/releases';
import { useSeo } from '../lib/use-seo';
import { CategoryTag, formatDate } from './whats-new-page';

export default function ReleasePage() {
  const { slug = '' } = useParams();
  const r = releaseBySlug(slug);
  useSeo({ title: r ? `${r.title} — SIGNAL.` : 'Release — SIGNAL.', description: r?.summary ?? '', path: `/resources/releases/${slug}`, noindex: !r });
  if (!r) return <Navigate to="/resources/whats-new" replace />;
  const i = RELEASES.findIndex((x) => x.slug === r.slug);
  const newer = RELEASES[i - 1];
  const older = RELEASES[i + 1];

  return (
    <>
      <div className="mk-container pt-6">
        <Breadcrumb trail={[{ label: 'Resources' }, { label: 'What’s New', to: '/resources/whats-new' }, { label: r.title }]} />
      </div>
      <article className="mk-container max-w-[60rem] py-[clamp(2rem,5vw,4rem)]">
        <div className="flex flex-wrap items-center gap-3 text-sm text-fg-muted">
          <CategoryTag c={r.category} />
          <time dateTime={r.date}>{formatDate(r.date)}</time>
          <span>Build {r.build}</span>
        </div>
        <h1 className="mk-display mt-6 text-[clamp(2.2rem,4vw,3.4rem)]">{r.title}</h1>
        <p className="mk-lede mt-5">{r.summary}</p>
        <PreviewImage id={r.image} className="mt-10" priority />
        <h2 className="mk-display mk-h2 mt-12">What changed</h2>
        <ul className="mt-5 space-y-3">
          {r.details.map((d) => (
            <li key={d} className="flex gap-3 leading-relaxed text-fg">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              {d}
            </li>
          ))}
        </ul>
        <nav aria-label="Release navigation" className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {older ? (
            <Link to={`/resources/releases/${older.slug}`} rel="prev" className="rounded-[var(--radius-md)] border border-line p-5 hover:shadow-soft">
              <span className="flex items-center gap-2 text-sm text-fg-subtle"><ArrowLeft className="size-4" aria-hidden /> Older</span>
              <span className="mt-1 block text-fg">{older.title}</span>
            </Link>
          ) : <span />}
          {newer && (
            <Link to={`/resources/releases/${newer.slug}`} rel="next" className="rounded-[var(--radius-md)] border border-line p-5 text-right hover:shadow-soft">
              <span className="flex items-center justify-end gap-2 text-sm text-fg-subtle">Newer <ArrowRight className="size-4" aria-hidden /></span>
              <span className="mt-1 block text-fg">{newer.title}</span>
            </Link>
          )}
        </nav>
      </article>
      <ClosingCTA title="See what’s new for yourself." subtitle="Make your presence felt with SIGNAL." />
    </>
  );
}
