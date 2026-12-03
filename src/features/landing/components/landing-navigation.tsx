import { ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BrandIconGlyph, Wordmark } from '@/components/shared/brand';
import { cn } from '@/lib/utils';
import { NAV_MENUS, type NavEntry } from '../landing-content';
import { NavigationDropdown } from './navigation-dropdown';
import { PublicButton } from './public-button';

interface Props {
  onSelect: (entry: NavEntry) => void;
  onPricing: () => void;
  onDemo: () => void;
  onGetStarted: () => void;
}

export function PublicLogo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex shrink-0 items-center gap-4', className)} aria-label="SIGNAL — home">
      <BrandIconGlyph variant="white" size="clamp(36px,5.3vh,50px)" />
      <Wordmark variant="white" className="h-[18px] sm:h-[22px]" />
    </Link>
  );
}

export function LandingNavigation({ onSelect, onPricing, onDemo, onGetStarted }: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="relative z-40">
      <div className="mx-auto flex h-[100px] max-w-[1600px] items-center gap-8 px-[clamp(20px,6.3vw,108px)] xl:gap-12">
        <PublicLogo />
        <span className="hidden h-10 w-px bg-white/25 lg:block" aria-hidden />

        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-10 xl:gap-16">
            {NAV_MENUS.map((m) => (
              <li key={m.id}>
                <NavigationDropdown menu={m} open={openMenu === m.id} onOpenChange={(o) => setOpenMenu((cur) => (o ? m.id : cur === m.id ? null : cur))} onSelect={onSelect} />
              </li>
            ))}
            <li>
              <button type="button" onClick={onPricing} className="h-10 px-1 text-[15px] text-white/88 transition-colors duration-200 hover:text-white">
                Pricing
              </button>
            </li>
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-7 lg:flex">
          <PublicButton variant="outline" className="h-[42px] w-[158px] text-[15px]" onClick={onDemo}>
            Get a Demo
          </PublicButton>
          <PublicButton className="h-[42px] w-[158px] text-[15px]" onClick={onGetStarted}>
            Get Started
          </PublicButton>
        </div>

        <button
          type="button"
          className="ml-auto flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-white hover:bg-white/[0.06] lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-nav"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="size-6" strokeWidth={1.5} /> : <Menu className="size-6" strokeWidth={1.5} />}
        </button>
      </div>

      <MobileNavigation open={mobileOpen} onClose={() => setMobileOpen(false)} onSelect={onSelect} onPricing={onPricing} onDemo={onDemo} onGetStarted={onGetStarted} />
    </header>
  );
}

function MobileNavigation({ open, onClose, onSelect, onPricing, onDemo, onGetStarted }: Props & { open: boolean; onClose: () => void }) {
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  const run = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.nav
          id="public-mobile-nav"
          aria-label="Main"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, y: -6, transition: { duration: 0.16 } }}
          className="absolute inset-x-0 top-full z-50 h-[calc(100dvh-100px)] overflow-y-auto border-y border-white/10 bg-[#0d1532]/97 px-[clamp(20px,6.3vw,108px)] pb-8 pt-2 backdrop-blur-md lg:hidden"
        >
          <ul className="divide-y divide-white/10">
            {NAV_MENUS.map((m) => {
              const expanded = section === m.id;
              return (
                <li key={m.id}>
                  <button type="button" aria-expanded={expanded} onClick={() => setSection(expanded ? null : m.id)} className="flex w-full items-center justify-between py-4 text-lg font-light text-white">
                    {m.label}
                    <motion.span animate={{ rotate: expanded ? 180 : 0 }} className="flex">
                      <ChevronDown className="size-5 text-white/70" strokeWidth={1.5} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }} className="overflow-hidden">
                        {m.entries.map((e) => (
                          <li key={e.id}>
                            <button type="button" onClick={run(() => onSelect(e))} className="block w-full py-2.5 pl-1 text-left">
                              <span className="block text-[15px] text-white/90">{e.label}</span>
                              <span className="block text-xs text-white/55">{e.description}</span>
                            </button>
                          </li>
                        ))}
                        <li className="h-3" aria-hidden />
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            <li>
              <button type="button" onClick={run(onPricing)} className="w-full py-4 text-left text-lg font-light text-white">
                Pricing
              </button>
            </li>
          </ul>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <PublicButton variant="outline" className="h-12 text-[15px]" onClick={run(onDemo)}>
              Get a Demo
            </PublicButton>
            <PublicButton className="h-12 text-[15px]" onClick={run(onGetStarted)}>
              Get Started
            </PublicButton>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
