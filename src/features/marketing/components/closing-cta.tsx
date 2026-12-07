import { ArrowRight } from 'lucide-react';
import { PublicButton } from '@/features/landing/components/public-button';
import { Parallax, Reveal } from './primitives';
import { usePublicActions } from './public-shell';

/** Decorative sweep in the SIGNAL gradient family, echoing the approved closing band. Pure SVG: no raster, no layout cost. */
function Ribbon() {
  return (
    <svg className="pointer-events-none absolute inset-y-0 right-0 h-full w-[70%] min-w-[420px]" viewBox="0 0 800 300" preserveAspectRatio="xMaxYMid slice" aria-hidden>
      <defs>
        <linearGradient id="cta-a" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#1b2a5c" stopOpacity="0" />
          <stop offset="0.55" stopColor="#2a3d82" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f05a40" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="cta-b" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#f05a40" stopOpacity="0" />
          <stop offset="1" stopColor="#b93824" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <path d="M0 300 C 240 290 470 220 800 20 L800 300 Z" fill="url(#cta-a)" />
      <path d="M120 300 C 360 296 560 250 800 120 L800 300 Z" fill="url(#cta-b)" />
      <path d="M0 300 C 240 290 470 220 800 20" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1" />
    </svg>
  );
}

export function ClosingCTA({ title, subtitle }: { title: string; subtitle: string }) {
  const { openDemo, getStarted } = usePublicActions();
  return (
    <section aria-labelledby="closing-cta-title" className="mk-container py-[clamp(2.5rem,6vw,5rem)]">
      <Reveal from="scale">
        <div className="relative isolate overflow-hidden rounded-[14px] bg-[#0d1532] px-[clamp(1.5rem,5vw,4.5rem)] py-[clamp(2.5rem,5vw,4rem)] text-white">
          <Parallax range={22} className="pointer-events-none absolute -inset-y-8 inset-x-0"><Ribbon /></Parallax>
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 id="closing-cta-title" className="mk-display text-[clamp(1.9rem,3.6vw,3.2rem)]">{title}</h2>
              <p className="mt-3 text-lg font-light text-white/80">{subtitle}</p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <PublicButton onClick={getStarted} className="group h-14 px-8 text-base">
                Get Started <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.75} />
              </PublicButton>
              <PublicButton variant="outline" onClick={openDemo} className="h-14 px-8 text-base">
                Book a Demo
              </PublicButton>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
