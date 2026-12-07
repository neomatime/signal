import { Link } from 'react-router';
import { PublicButton } from '@/features/landing/components/public-button';
import { ClosingCTA } from '../components/closing-cta';
import { PageIntro } from '../components/page-intro';
import { IconTile, Reveal, TextLink } from '../components/primitives';
import { usePublicActions } from '../components/public-shell';
import { GUIDES, QUICK_START_SLUGS, START_HERE_SLUGS, categoryById, guideBySlug } from '../content/guides';
import { useSeo } from '../lib/use-seo';

export default function GettingStartedPage() {
  const { getStarted, openDemo } = usePublicActions();
  useSeo({ title: 'Getting Started — SIGNAL.', description: 'Your first steps in SIGNAL: set up the workspace, create content, run a campaign and read the results.', path: '/resources/getting-started' });
  const quick = QUICK_START_SLUGS.map(guideBySlug).filter((g): g is NonNullable<typeof g> => !!g);
  const start = START_HERE_SLUGS.map(guideBySlug).filter((g): g is NonNullable<typeof g> => !!g);

  return (
    <>
      <PageIntro
        trail={[{ label: 'Resources' }, { label: 'Getting Started' }]}
        eyebrow="Getting started"
        title="Your first steps in SIGNAL."
        lede="A short route through the workspace, from setting it up to reading your first results. The demonstration workspace is open now, with illustrative data."
      >
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <PublicButton onClick={getStarted} className="h-14 px-8 text-base">Get Started</PublicButton>
          <PublicButton variant="outline-ink" onClick={openDemo} className="h-14 px-8 text-base">Book a Demo</PublicButton>
        </div>
      </PageIntro>

      <section aria-labelledby="quick-title" className="mk-container py-[clamp(2rem,5vw,4rem)]">
        <h2 id="quick-title" className="mk-display mk-h2">Quick start</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {quick.map((g, i) => (
            <Reveal as="li" key={g.slug} delay={i * 0.12} className="border-t border-line pt-5">
              <span className="text-sm font-medium tracking-[0.2em] text-accent" aria-hidden>0{i + 1}</span>
              <h3 className="mt-3 text-xl font-normal text-fg">{g.shortTitle}</h3>
              <p className="mt-2 leading-relaxed text-fg-muted">{g.summary}</p>
              <div className="mt-4"><TextLink to={`/resources/guides/${g.slug}`}>Read the guide</TextLink></div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="here-title" className="bg-surface-muted py-[clamp(3rem,6vw,5rem)]">
        <div className="mk-container">
          <h2 id="here-title" className="mk-display mk-h2">Start here</h2>
          <p className="mk-lede mt-3 max-w-2xl">Three guides cover most of what a new team needs.</p>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {start.map((g) => (
              <li key={g.slug}>
                <Link to={`/resources/guides/${g.slug}`} className="group flex h-full flex-col rounded-[var(--radius-md)] border border-line bg-surface-raised p-6 transition-shadow duration-300 hover:shadow-soft">
                  <IconTile icon={categoryById(g.category).icon} />
                  <h3 className="mt-4 text-lg font-normal text-fg">{g.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-fg-muted">{g.summary}</p>
                  <span className="mt-4 text-sm text-fg-subtle">{g.readMinutes} min read</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="about-title" className="mk-container py-[clamp(3rem,6vw,5rem)]">
        <div className="max-w-3xl">
          <h2 id="about-title" className="mk-display mk-h2">What to expect today</h2>
          <p className="mk-lede mt-4">
            SIGNAL is currently a functional prototype. The sign-in accepts any email address and a password of eight or more characters, nothing is sent to a server, and publishing, AI and integrations are simulated.
            There are {GUIDES.length} guides, each marking what works today and what is planned.
          </p>
          <div className="mt-6"><TextLink to="/resources/product-guides">Browse all product guides</TextLink></div>
        </div>
      </section>

      <ClosingCTA title="Ready to find your way around?" subtitle="Make your presence felt with SIGNAL." />
    </>
  );
}
