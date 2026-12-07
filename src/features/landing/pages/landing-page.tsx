import { motion } from 'motion/react';
import { PUBLIC_BACKGROUNDS } from '@/components/layout/public-layout';
import { MarketingNavbar } from '@/features/marketing/components/marketing-navbar';
import { LandingFooter, LandingSections } from '@/features/marketing/components/landing-sections';
import { usePublicActions } from '@/features/marketing/components/public-shell';
import { SEO_HOME } from '@/features/marketing/content/seo-home';
import { useSeo } from '@/features/marketing/lib/use-seo';
import { FeatureStrip } from '../components/feature-strip';
import { HeroSection } from '../components/hero-section';
import { fadeIn } from '../components/reveal';

export default function LandingPage() {
  const { getStarted, openDemo } = usePublicActions();
  useSeo({ ...SEO_HOME, path: '/' });

  return (
    <>
      <motion.div variants={fadeIn} custom={0} initial="hidden" animate="show">
        <MarketingNavbar tone="dark" />
      </motion.div>

      <main id="main">
        <div className="relative flex min-h-dvh flex-col">
          <div className="h-[84px] shrink-0 sm:h-[100px]" aria-hidden />
          <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-between gap-16 px-[clamp(20px,6.3vw,108px)] pb-12 pt-[clamp(1rem,5vh,2.5rem)] lg:pb-[clamp(2.5rem,7vh,4.5rem)]">
            <HeroSection onGetStarted={getStarted} onDemo={openDemo} />
            {/* Below lg the supplied artwork sits in the flow (cropped, never stretched) so it never runs behind text. */}
            <motion.div variants={fadeIn} custom={0.5} initial="hidden" animate="show" className="relative -mx-[clamp(20px,6.3vw,108px)] aspect-square overflow-hidden sm:aspect-[16/10] lg:hidden" aria-hidden>
              <img src={PUBLIC_BACKGROUNDS.landing} alt="" draggable={false} className="absolute left-[-132%] top-[-16%] w-[260%] max-w-none select-none sm:left-[-80%] sm:top-[-30%] sm:w-[200%]" />
            </motion.div>
            <FeatureStrip />
          </div>
        </div>
        <LandingSections />
      </main>
      <LandingFooter />
    </>
  );
}
