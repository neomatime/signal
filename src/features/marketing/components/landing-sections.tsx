import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import { ICONS } from '../content/icons';
import { PRODUCTS } from '../content/products';
import { ClosingCTA } from './closing-cta';
import { MarketingFooter } from './marketing-footer';
import { Eyebrow, Parallax, PreviewImage, Reveal, Swoop, TextLink } from './primitives';

const FLOW = [
  { step: 'Create', slug: 'content-studio', body: 'Draft on-brand content with SIGNAL AI and keep it in one library.' },
  { step: 'Plan', slug: 'content-calendar', body: 'Place every piece on a calendar across your channels.' },
  { step: 'Publish', slug: 'campaign-management', body: 'Tie content to campaigns and send it through approval.' },
  { step: 'Measure', slug: 'analytics', body: 'See reach and engagement, then act on what is working.' },
] as const;

/**
 * Below-the-fold content of the landing page. It sits on ivory (the light token scope) beneath the
 * dark hero, and every image is a real capture of the app.
 */
export function LandingSections() {
  return (
    <div data-theme="light" className="mk-page relative">
      <section aria-labelledby="overview-title" className="mk-container py-[clamp(3.5rem,8vw,7rem)]">
        <Reveal className="max-w-3xl">
          <Eyebrow>Your workspace</Eyebrow>
          <h2 id="overview-title" className="mk-display mk-h2 mt-6">Everything your marketing needs, in one place.</h2>
          <p className="mk-lede mt-5">The Overview shows what has gone out, what is scheduled and how it is performing — the moment you sign in.</p>
        </Reveal>
        <Reveal delay={0.18} from="scale" className="mt-10">
          <Parallax range={26}>
            <PreviewImage id="overview" caption sizes="(min-width:1440px) 1300px, 92vw" />
          </Parallax>
        </Reveal>
      </section>

      <section aria-labelledby="ai-title" className="bg-surface-muted py-[clamp(3.5rem,8vw,7rem)]">
        <div className="mk-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal from="left">
            <Eyebrow>SIGNAL AI</Eyebrow>
            <h2 id="ai-title" className="mk-display mk-h2 mt-6">An assistant that works inside your guardrails.</h2>
            <p className="mk-lede mt-5">SIGNAL AI drafts, plans and summarises for your brand. Sensitive topics always go to a person for approval, and you can pause all agent publishing at any time.</p>
            <ul className="mt-6 space-y-3">
              {['Three autonomy modes: assisted, controlled and full', 'Mandatory human approval for sensitive categories', 'A master pause and a full activity log'].map((t) => (
                <li key={t} className="flex gap-3 text-fg">
                  <Check className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8"><TextLink to="/product/ai-agent">Explore the AI Agent</TextLink></div>
          </Reveal>
          <Swoop side="right">
            <PreviewImage id="agent-composer" caption sizes="(min-width:1024px) 45vw, 92vw" />
          </Swoop>
        </div>
      </section>

      <section aria-labelledby="flow-title" className="mk-container py-[clamp(3.5rem,8vw,7rem)]">
        <Reveal className="max-w-3xl">
          <Eyebrow>Connected workflow</Eyebrow>
          <h2 id="flow-title" className="mk-display mk-h2 mt-6">From first draft to final report, without switching tools.</h2>
        </Reveal>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {FLOW.map((f, i) => {
            const p = PRODUCTS.find((x) => x.slug === f.slug)!;
            const Icon = ICONS[p.capabilities[0].icon];
            return (
              <Reveal as="li" key={f.step} delay={i * 0.12} from={i % 2 ? 'right' : 'left'} className="border-t border-line pt-6">
                <Icon className="size-7 text-accent" strokeWidth={1.25} aria-hidden />
                <h3 className="mt-4 text-xl font-normal text-fg"><span className="mr-2 text-sm tracking-[0.2em] text-fg-subtle" aria-hidden>0{i + 1}</span>{f.step}</h3>
                <p className="mt-2 leading-relaxed text-fg-muted">{f.body}</p>
                <Link to={p.path} className="mk-link mt-4">{p.name}<ArrowRight className="size-4" aria-hidden /></Link>
              </Reveal>
            );
          })}
        </ol>
      </section>

      <ClosingCTA title="Make your presence felt." subtitle="Create, publish and measure with intelligence." />
    </div>
  );
}

/** The global footer on ivory, for use beneath the dark landing page. */
export function LandingFooter() {
  return (
    <div data-theme="light" className="mk-page">
      <MarketingFooter />
    </div>
  );
}
