import { ArrowRight } from 'lucide-react';
import { Navigate } from 'react-router';
import { PublicButton } from '@/features/landing/components/public-button';
import { CapabilityStrip } from '../components/capability-strip';
import { ClosingCTA } from '../components/closing-cta';
import { Breadcrumb, Eyebrow, PreviewImage, Reveal, Swoop, TextLink } from '../components/primitives';
import { usePublicActions } from '../components/public-shell';
import { PRODUCTS } from '../content/products';
import { SOLUTIONS } from '../content/solutions';
import { useSeo } from '../lib/use-seo';

export default function SolutionPage({ slug }: { slug: string }) {
  const s = SOLUTIONS.find((x) => x.slug === slug);
  const { getStarted, openDemo } = usePublicActions();
  useSeo({ title: s?.seoTitle ?? 'SIGNAL', description: s?.seoDescription ?? '', path: s?.path ?? '/' });
  if (!s) return <Navigate to="/" replace />;
  // Alternate the swoop direction from page to page.
  const flip = SOLUTIONS.indexOf(s) % 2 === 1;

  return (
    <>
      <div className="mk-container pt-6">
        <Breadcrumb trail={[{ label: 'Solutions' }, { label: s.name }]} />
      </div>

      <section aria-labelledby="page-title" className="mk-container grid items-center gap-12 pb-[clamp(2.5rem,5vw,4.5rem)] pt-[clamp(2rem,5vw,4.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Eyebrow>{s.name}</Eyebrow>
          <h1 id="page-title" className="mk-display mk-h1 mt-7">
            {s.headline.map((l) => (
              <span key={l} className="block">{l}</span>
            ))}
          </h1>
          <p className="mk-lede mt-6 max-w-xl">{s.description}</p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <PublicButton onClick={getStarted} className="group h-14 px-8 text-base">
              Get Started <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
            </PublicButton>
            <PublicButton variant="outline-ink" onClick={openDemo} className="h-14 px-8 text-base">Book a Demo</PublicButton>
          </div>
        </div>
        <Reveal delay={0.18} from="right">
          <PreviewImage id={s.heroImage} priority caption crop="aspect-[16/10]" sizes="(min-width:1024px) 58vw, 100vw" />
        </Reveal>
      </section>

      <CapabilityStrip items={s.benefits} label={`${s.name} benefits`} />

      <section aria-labelledby="editorial-title" className="mk-container grid items-center gap-12 py-[clamp(3rem,7vw,6.5rem)] lg:grid-cols-2 lg:gap-20">
        <Swoop side={flip ? 'right' : 'left'} className={flip ? 'order-2' : 'order-2 lg:order-1'}>
          <div className="rounded-[14px] bg-surface-muted p-[clamp(1rem,3vw,2.5rem)]">
            <PreviewImage id={s.editorial.image} sizes="(min-width:1024px) 45vw, 100vw" />
          </div>
        </Swoop>
        <Reveal delay={0.14} from={flip ? 'left' : 'right'} className={flip ? 'order-1' : 'order-1 lg:order-2'}>
          <Eyebrow>Built for your workflow</Eyebrow>
          <h2 id="editorial-title" className="mk-display mk-h2 mt-6">{s.editorial.headline}</h2>
          <p className="mk-lede mt-5">{s.editorial.body}</p>
          <ul className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
            {s.related.map((slug) => {
              const p = PRODUCTS.find((x) => x.slug === slug);
              return p ? (
                <li key={slug}>
                  <TextLink to={p.path}>{p.name}</TextLink>
                </li>
              ) : null;
            })}
          </ul>
        </Reveal>
      </section>

      <ClosingCTA title={s.closing.title} subtitle={s.closing.subtitle} />
    </>
  );
}
