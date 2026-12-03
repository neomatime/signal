import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { PUBLIC_BACKGROUNDS } from '@/components/layout/public-layout';
import { PRICING_PREVIEW, type NavEntry } from '../landing-content';
import { DemoRequestDialog } from '../components/demo-request-dialog';
import { FeatureStrip } from '../components/feature-strip';
import { HeroSection } from '../components/hero-section';
import { InfoPreviewDialog, type PreviewContent } from '../components/info-preview-dialog';
import { LandingNavigation } from '../components/landing-navigation';
import { fadeIn } from '../components/reveal';

const preloadLogin = () => import('@/features/authentication/pages/login-page');

export default function LandingPage() {
  const navigate = useNavigate();
  const [demoOpen, setDemoOpen] = useState(false);
  const [preview, setPreview] = useState<PreviewContent | null>(null);

  // Warm the sign-in route so "Get Started" transitions without a loading pause.
  useEffect(() => {
    void preloadLogin();
    document.title = 'SIGNAL. — Make your presence felt.';
  }, []);

  const goToLogin = (from?: string) => navigate('/login', from ? { state: { from } } : undefined);
  const select = (e: NavEntry) => setPreview({ ...e.preview, route: e.route });

  return (
    <div className="flex min-h-dvh flex-col">
      <motion.div variants={fadeIn} custom={0} initial="hidden" animate="show">
        <LandingNavigation onSelect={select} onPricing={() => setPreview(PRICING_PREVIEW)} onDemo={() => setDemoOpen(true)} onGetStarted={() => goToLogin()} />
      </motion.div>

      <main id="main" className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-between gap-16 px-[clamp(20px,6.3vw,108px)] pb-12 pt-[clamp(2.5rem,9vh,5.75rem)] lg:pb-[clamp(2.5rem,7vh,4.5rem)]">
        <HeroSection onGetStarted={() => goToLogin()} onDemo={() => setDemoOpen(true)} />
        {/* Below lg the supplied artwork sits in the flow (cropped, never stretched) so it never runs behind text. */}
        <motion.div variants={fadeIn} custom={0.5} initial="hidden" animate="show" className="relative -mx-[clamp(20px,6.3vw,108px)] aspect-square overflow-hidden sm:aspect-[16/10] lg:hidden" aria-hidden>
          <img src={PUBLIC_BACKGROUNDS.landing} alt="" draggable={false} className="absolute left-[-132%] top-[-16%] w-[260%] max-w-none select-none sm:left-[-80%] sm:top-[-30%] sm:w-[200%]" />
        </motion.div>
        <FeatureStrip />
      </main>

      <DemoRequestDialog open={demoOpen} onOpenChange={setDemoOpen} />
      <InfoPreviewDialog
        preview={preview}
        onOpenChange={(o) => !o && setPreview(null)}
        onDemo={() => {
          setPreview(null);
          setDemoOpen(true);
        }}
        onExplore={(route) => {
          setPreview(null);
          goToLogin(route);
        }}
      />
    </div>
  );
}
