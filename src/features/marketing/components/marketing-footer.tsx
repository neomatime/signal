import { Link } from 'react-router';
import { Wordmark, BrandIconGlyph } from '@/components/shared/brand';
import { FOOTER_LEGAL, NAV_MENUS } from '../content/navigation';
import { SITE } from '../content/site';

/** Global footer. Only links that exist: no Careers, Blog, About or Contact. */
export function MarketingFooter() {
  return (
    <footer className="border-t border-line bg-bg" aria-label="Site">
      <div className="mk-container py-[clamp(2.5rem,5vw,4.5rem)]">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_repeat(3,1fr)]">
          <div>
            <Link to="/" aria-label="SIGNAL — home" className="inline-flex items-center gap-3">
              <BrandIconGlyph variant="black" size="34px" />
              <Wordmark variant="black" className="h-[18px]" />
            </Link>
            <p className="mt-5 max-w-[16rem] text-[0.95rem] leading-relaxed text-fg-muted">
              The marketing operating system.
              <br />
              {SITE.tagline}
            </p>
          </div>
          {NAV_MENUS.map((m) => (
            <nav key={m.id} aria-label={`${m.label} links`}>
              <h2 className="text-base font-medium text-fg">{m.label}</h2>
              <ul className="mt-4 space-y-2.5">
                {m.items.map((i) => (
                  <li key={i.id}>
                    <Link to={i.to} className="text-[0.95rem] text-fg-muted transition-colors duration-300 hover:text-fg">{i.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {SITE.year} SIGNAL · A HIMARK product</p>
          <ul className="flex gap-6">
            {FOOTER_LEGAL.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-fg">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
