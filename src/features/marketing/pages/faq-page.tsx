import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { cn } from '@/lib/utils';
import { ClosingCTA } from '../components/closing-cta';
import { PageIntro } from '../components/page-intro';
import { IconTile } from '../components/primitives';
import { usePublicActions } from '../components/public-shell';
import { SearchBox } from '../components/search-box';
import { ALL_FAQS, FAQ_CATEGORIES, type FaqItem } from '../content/faqs';
import { faqJsonLd } from '../content/seo-routes';
import { search } from '../lib/search';
import { useSeo } from '../lib/use-seo';

const JSON_LD = faqJsonLd();

export function Question({ item, open, onToggle }: { item: FaqItem; open: boolean; onToggle: () => void }) {
  const { openDemo } = usePublicActions();
  const id = useId();
  return (
    <div className="border-b border-line">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`${id}-a`} id={`${id}-q`} onClick={onToggle} className="flex min-h-16 w-full items-center justify-between gap-6 py-5 text-left text-lg text-fg">
          {item.question}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.35 }} className="flex shrink-0">
            <ChevronDown className="size-5 text-fg-muted" strokeWidth={1.5} aria-hidden />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`${id}-a`} role="region" aria-labelledby={`${id}-q`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <p className="max-w-3xl pb-4 leading-relaxed text-fg-muted">{item.answer}</p>
            {item.link && (
              <p className="pb-6">
                {item.link.to === 'demo' ? (
                  <button type="button" onClick={openDemo} className="mk-link">{item.link.label}</button>
                ) : (
                  <Link to={item.link.to} className="mk-link">{item.link.label}</Link>
                )}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FaqPage() {
  useSeo({ title: 'Frequently Asked Questions — SIGNAL.', description: 'Answers about getting started, content creation, publishing, analytics, billing and security.', path: '/resources/faq', jsonLd: JSON_LD });
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [cat, setCat] = useState<string>('getting-started');
  const [openId, setOpenId] = useState<string | null>(null);
  const setQ = (v: string) => setParams(v ? { q: v } : {}, { replace: true });
  const searching = q.trim() !== '';

  const results = useMemo(() => search(ALL_FAQS, q, (f) => ({ title: f.question, body: [f.answer, f.categoryLabel] })), [q]);
  const category = FAQ_CATEGORIES.find((c) => c.id === cat)!;
  const list = searching ? results : category.items;

  return (
    <>
      <PageIntro trail={[{ label: 'Resources' }, { label: 'Frequently Asked Questions' }]} eyebrow="FAQ" title="Answers to common questions." lede="Honest answers about the current prototype — including what is not decided yet.">
        <SearchBox className="mt-8 max-w-2xl" value={q} onChange={setQ} label="Search questions" placeholder="Search questions, e.g. pricing, schedule, security" />
      </PageIntro>

      <section aria-label="Questions" className="mk-container grid gap-10 pb-[clamp(3rem,6vw,5rem)] lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
        {!searching && (
          <div role="tablist" aria-label="Question categories" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {FAQ_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={cat === c.id}
                onClick={() => { setCat(c.id); setOpenId(null); }}
                className={cn('flex min-h-12 shrink-0 items-center gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-left transition-colors duration-300 lg:w-full', cat === c.id ? 'border-carbon bg-surface-raised text-fg' : 'border-transparent text-fg-muted hover:text-fg')}
              >
                <IconTile icon={c.icon} className="size-5" />
                <span className="whitespace-nowrap lg:whitespace-normal">{c.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className={cn('min-w-0', searching && 'lg:col-span-2')} role={searching ? undefined : 'tabpanel'}>
          {searching ? (
            <p role="status" aria-live="polite" className="mb-2 text-sm text-fg-subtle">{results.length} {results.length === 1 ? 'question' : 'questions'} for “{q.trim()}”</p>
          ) : (
            <div className="mb-2">
              <h2 className="mk-display text-2xl">{category.label}</h2>
              <p className="mt-1 text-fg-muted">{category.description}</p>
            </div>
          )}
          {list.length ? (
            <div className="border-t border-line">
              {list.map((f) => (
                <Question key={f.id} item={f} open={openId === f.id} onToggle={() => setOpenId(openId === f.id ? null : f.id)} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[var(--radius-md)] border border-dashed border-line-strong p-10 text-center">
              <p className="text-lg text-fg">No questions match that search.</p>
              <p className="mt-2 text-fg-muted">Try another word, or book a demo and ask the team directly.</p>
              <button type="button" onClick={() => setQ('')} className="mk-link mt-5">Clear search</button>
            </div>
          )}
        </div>
      </section>

      <ClosingCTA title="Still have a question?" subtitle="Book a demo and ask the team." />
    </>
  );
}
