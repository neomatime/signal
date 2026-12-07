import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { PublicButton } from '@/features/landing/components/public-button';
import { cn } from '@/lib/utils';
import { ClosingCTA } from '../components/closing-cta';
import { Eyebrow, IconTile, Parallax, Reveal } from '../components/primitives';
import { Breadcrumb } from '../components/primitives';
import { usePublicActions } from '../components/public-shell';
import { ANNUAL_DISCOUNT, PLANS, PRICING_FAQS, PRICING_HIGHLIGHTS, PRICING_NOTE, annualMonthly, formatRand, type Plan } from '../content/pricing';
import { useSeo } from '../lib/use-seo';
import { Question } from './faq-page';

type Billing = 'monthly' | 'annual';

function Swoosh() {
  return (
    <svg className="pointer-events-none absolute right-0 top-0 -z-10 hidden h-full w-[55%] md:block" viewBox="0 0 700 360" preserveAspectRatio="xMaxYMin slice" aria-hidden>
      <defs>
        <linearGradient id="pr-a" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#f05a40" stopOpacity="0" />
          <stop offset="0.6" stopColor="#f05a40" stopOpacity="0.16" />
          <stop offset="1" stopColor="#f05a40" stopOpacity="0.32" />
        </linearGradient>
      </defs>
      <path d="M0 300 C 160 330 300 230 420 170 C 520 120 600 90 700 20 L700 0 L700 150 C 600 200 480 250 380 300 C 260 350 120 360 0 300 Z" fill="url(#pr-a)" />
    </svg>
  );
}

function Price({ plan, billing }: { plan: Plan; billing: Billing }) {
  if (plan.monthly === null) {
    return (
      <div className="mt-6 min-h-[5.5rem]">
        <p className="text-[2.4rem] font-light leading-none tracking-tight text-fg">Let’s talk</p>
        <p className="mt-3 text-fg-muted">{plan.customNote}</p>
      </div>
    );
  }
  const amount = billing === 'annual' ? annualMonthly(plan.monthly) : plan.monthly;
  return (
    <div className="mt-6 min-h-[5.5rem]">
      <p className="flex items-baseline gap-2 text-fg">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={billing} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }} className="text-[2.4rem] font-light leading-none tracking-tight">
            {formatRand(amount)}
          </motion.span>
        </AnimatePresence>
        <span className="text-fg-muted">per month</span>
      </p>
      <p className="mt-3 h-5 text-sm text-fg-subtle">{billing === 'annual' ? `Billed annually · save ${Math.round(ANNUAL_DISCOUNT * 100)}%` : 'Billed monthly'}</p>
    </div>
  );
}

export default function PricingPage() {
  useSeo({ title: 'Pricing — SIGNAL.', description: 'Simple pricing for modern marketing teams, in South African rand: Starter, Growth, Scale and Enterprise.', path: '/pricing' });
  const { getStarted, openDemo } = usePublicActions();
  const [billing, setBilling] = useState<Billing>('monthly');
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      <section aria-labelledby="page-title" className="relative isolate">
        <Parallax range={14} className="absolute inset-0 -z-10 overflow-hidden"><Swoosh /></Parallax>
        <div className="mk-container pb-[clamp(2rem,4vw,3rem)] pt-6">
          <Breadcrumb trail={[{ label: 'SIGNAL', to: '/' }, { label: 'Pricing' }]} />
          <div className="mt-[clamp(2rem,5vw,4rem)] max-w-3xl">
            <Eyebrow>Pricing</Eyebrow>
            <h1 id="page-title" className="mk-display mk-h1 mt-7">Simple pricing for modern marketing teams.</h1>
            <p className="mk-lede mt-6">A powerful, all-in-one marketing platform to plan, create, campaign and grow — at a price that works for South African teams.</p>
          </div>
          <div role="group" aria-label="Billing period" className="mt-10 inline-flex rounded-[var(--radius-md)] border border-line bg-surface-raised p-1.5 shadow-soft">
            {(['monthly', 'annual'] as const).map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={billing === b}
                onClick={() => setBilling(b)}
                className={cn('min-h-11 rounded-[var(--radius-sm)] px-6 text-[0.95rem] transition-colors duration-300', billing === b ? 'bg-accent-soft text-fg' : 'text-fg-muted hover:text-fg')}
              >
                {b === 'monthly' ? 'Monthly' : <>Annual <span className="text-accent-strong">(Save {Math.round(ANNUAL_DISCOUNT * 100)}%)</span></>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Plans" className="mk-container">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 0.12} from={i % 2 ? 'right' : 'left'} className="flex">
              <article
                aria-labelledby={`plan-${p.id}`}
                className={cn('flex w-full flex-col rounded-[14px] border p-6 sm:p-7', p.popular ? 'border-accent bg-surface-accent shadow-[0_24px_60px_-34px_rgba(240,90,64,0.55)]' : 'border-line bg-surface-raised')}
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 id={`plan-${p.id}`} className="text-[1.9rem] font-light tracking-tight text-fg">{p.name}</h2>
                  {p.popular && <span className="mt-1.5 rounded-full bg-accent-soft px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-accent-strong">Most popular</span>}
                </div>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-fg-muted">{p.description}</p>
                <Price plan={p} billing={billing} />
                <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[0.95rem] text-fg">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={2} aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                <PublicButton
                  variant={p.popular ? 'primary' : 'outline-ink'}
                  onClick={p.cta.action === 'sales' ? openDemo : getStarted}
                  className="mt-8 h-12 w-full text-[0.95rem]"
                  aria-label={`${p.cta.label}: ${p.name}`}
                >
                  {p.cta.label}
                </PublicButton>
              </article>
            </Reveal>
          ))}
        </ul>
        <p className="mt-5 text-sm text-fg-subtle">{PRICING_NOTE} Self-service payment is not open yet: Get Started opens the demonstration workspace.</p>
      </section>

      <section aria-label="Plan benefits" className="mk-container py-[clamp(2.5rem,5vw,4rem)]">
        <ul className="grid gap-8 md:grid-cols-3 md:gap-0">
          {PRICING_HIGHLIGHTS.map((h, i) => (
            <Reveal as="li" key={h.title} delay={i * 0.14} from="scale" className={cn('flex gap-5 md:px-8 md:first:pl-0 md:last:pr-0', i > 0 && 'md:border-l md:border-line')}>
              <IconTile icon={h.icon} />
              <div>
                <h2 className="text-lg font-normal text-fg">{h.title}</h2>
                <p className="mt-1.5 leading-relaxed text-fg-muted">{h.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pricing-faq" className="mk-container pb-[clamp(1rem,3vw,2rem)]">
        <Reveal from="up" className="grid gap-6 rounded-[14px] bg-surface-accent p-[clamp(1.25rem,3vw,2.5rem)] lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="pricing-faq" className="mk-display text-[clamp(1.8rem,2.6vw,2.4rem)]">Common questions</h2>
          <div className="border-t border-line-strong/60">
            {PRICING_FAQS.map((f) => (
              <Question key={f.id} item={f} open={openId === f.id} onToggle={() => setOpenId(openId === f.id ? null : f.id)} />
            ))}
          </div>
        </Reveal>
      </section>

      <ClosingCTA title="Ready to grow your marketing with SIGNAL?" subtitle="Get started today or book a demo with our team to find the right plan for you." />
    </>
  );
}
