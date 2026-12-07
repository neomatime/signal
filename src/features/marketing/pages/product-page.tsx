import { ArrowRight, Check } from 'lucide-react';
import { Navigate } from 'react-router';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { PublicButton } from '@/features/landing/components/public-button';
import { CapabilityStrip } from '../components/capability-strip';
import { ClosingCTA } from '../components/closing-cta';
import { Breadcrumb, Eyebrow, IconTile, PreviewImage, Reveal, Swoop } from '../components/primitives';
import { usePublicActions } from '../components/public-shell';
import { AGENT_GOVERNANCE, INTEGRATION_CATALOGUE, INTEGRATION_STATUS_NOTE, PRODUCTS, type ProductContent } from '../content/products';
import { useSeo } from '../lib/use-seo';

export default function ProductPage({ slug }: { slug: string }) {
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) return <Navigate to="/" replace />;
  return <ProductView p={p} />;
}

function ProductView({ p }: { p: ProductContent }) {
  const { getStarted, openDemo } = usePublicActions();
  useSeo({ title: p.seoTitle, description: p.seoDescription, path: p.path });
  const [first, ...rest] = p.workflow.steps;

  return (
    <>
      <div className="mk-container pt-6">
        <Breadcrumb trail={[{ label: 'Product' }, { label: p.name }]} />
      </div>

      <section aria-labelledby="page-title" className="mk-container grid items-center gap-12 pb-[clamp(2.5rem,5vw,4.5rem)] pt-[clamp(2rem,5vw,4.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Eyebrow>{p.name}</Eyebrow>
          <h1 id="page-title" className="mk-display mk-h1 mt-7">{p.tagline}</h1>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <PublicButton onClick={getStarted} className="group h-14 px-8 text-base">
              Get Started <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
            </PublicButton>
            <PublicButton variant="outline-ink" onClick={openDemo} className="h-14 px-8 text-base">Book a Demo</PublicButton>
          </div>
        </div>
        <Reveal delay={0.18} from="right">
          <PreviewImage id={p.heroImage} priority caption crop="aspect-[16/10]" sizes="(min-width:1024px) 58vw, 100vw" />
        </Reveal>
      </section>

      <CapabilityStrip items={p.capabilities} label={`${p.name} capabilities`} />

      <section aria-labelledby="showcase-title" className="mk-container grid items-center gap-12 py-[clamp(3rem,7vw,6.5rem)] lg:grid-cols-2 lg:gap-20">
        <Swoop side="left" className="order-2 lg:order-1">
          <div className="rounded-[14px] bg-surface-muted p-[clamp(1rem,3vw,2.5rem)]">
            <PreviewImage id={p.showcase.image} sizes="(min-width:1024px) 45vw, 100vw" />
          </div>
        </Swoop>
        <Reveal delay={0.14} from="right" className="order-1 lg:order-2">
          <Eyebrow>{p.name === 'Integrations' ? 'Your stack' : 'Built for your workflow'}</Eyebrow>
          <h2 id="showcase-title" className="mk-display mk-h2 mt-6">{p.showcase.headline}</h2>
          <p className="mk-lede mt-5">{p.showcase.body}</p>
          {p.showcase.checklist && (
            <ul className="mt-6 space-y-3">
              {p.showcase.checklist.map((c) => (
                <li key={c} className="flex gap-3 text-fg">
                  <Check className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          )}
          {p.showcase.note && <p className="mt-5 text-sm text-fg-subtle">{p.showcase.note}</p>}
        </Reveal>
      </section>

      {p.extra === 'governance' && <Governance />}
      {p.extra === 'integration-catalogue' && <Catalogue />}

      <section aria-labelledby="workflow-title" className="mk-container py-[clamp(2.5rem,6vw,5rem)]">
        <Reveal>
          <h2 id="workflow-title" className="mk-display mk-h2">{p.workflow.heading}</h2>
          <p className="mk-lede mt-3 max-w-2xl">{p.workflow.subheading}</p>
        </Reveal>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
          {[first, ...rest].map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.16} from={i === 1 ? 'scale' : i === 0 ? 'left' : 'right'} className="relative border-t border-line pt-6">
              <span className="text-sm font-medium tracking-[0.2em] text-accent" aria-hidden>0{i + 1}</span>
              <h3 className="mt-3 text-xl font-normal text-fg">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-fg-muted">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <ClosingCTA title={p.closing.title} subtitle={p.closing.subtitle} />
    </>
  );
}

function Governance() {
  return (
    <section aria-labelledby="gov-title" className="bg-surface-muted py-[clamp(3rem,7vw,5.5rem)]">
      <div className="mk-container">
        <Reveal className="max-w-3xl">
          <Eyebrow>Governance</Eyebrow>
          <h2 id="gov-title" className="mk-display mk-h2 mt-6">{AGENT_GOVERNANCE.heading}</h2>
          <p className="mk-lede mt-4">{AGENT_GOVERNANCE.body}</p>
        </Reveal>
        <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {AGENT_GOVERNANCE.controls.map((c, i) => (
            <Reveal as="li" key={c.title} delay={i * 0.11} from="scale">
              <IconTile icon={c.icon} className="size-7" />
              <h3 className="mt-3 text-base font-medium text-fg">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{c.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Catalogue() {
  return (
    <section aria-labelledby="cat-title" className="mk-container pb-[clamp(2.5rem,6vw,5rem)]">
      <h2 id="cat-title" className="sr-only">Integration catalogue</h2>
      <div role="note" className="mb-8 rounded-[var(--radius-md)] border border-line bg-surface-accent p-5 text-[0.95rem] leading-relaxed text-fg">
        <strong className="font-medium">Status: simulated. </strong>
        {INTEGRATION_STATUS_NOTE}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {INTEGRATION_CATALOGUE.map((i) => (
          <li key={i.name} className="flex flex-col rounded-[var(--radius-md)] border border-line bg-surface-raised p-5">
            <span className="flex size-10 items-center justify-center rounded-md border border-line text-fg" aria-hidden>
              {i.channel ? <ChannelIcon channel={i.channel} title="" /> : <span className="text-sm font-medium">{i.letters}</span>}
            </span>
            <h3 className="mt-4 text-base font-medium text-fg">{i.name}</h3>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{i.description}</p>
            <span className="mt-4 inline-flex w-fit items-center rounded-full bg-surface-muted px-2.5 py-1 text-xs text-fg-muted">Simulated in prototype</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
