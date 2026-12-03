import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PublicButton } from './public-button';
import { reveal } from './reveal';

export function HeroSection({ onGetStarted, onDemo }: { onGetStarted: () => void; onDemo: () => void }) {
  return (
    <section aria-labelledby="hero-heading" className="max-w-[56rem]">
      <motion.p variants={reveal} custom={0.15} initial="hidden" animate="show" className="public-eyebrow flex items-center gap-6 text-white/85">
        The marketing operating system
        <span className="hidden h-[2px] w-16 bg-vermilion sm:block" aria-hidden />
      </motion.p>
      <motion.h1
        id="hero-heading"
        variants={reveal}
        custom={0.25}
        initial="hidden"
        animate="show"
        className="mt-8 text-[clamp(2.6rem,4.6vw,4.85rem)] font-light leading-[1.06] tracking-[-0.02em] text-white"
      >
        Create, publish and <br className="hidden sm:block" />
        measure with intelligence.
      </motion.h1>
      <motion.p variants={reveal} custom={0.37} initial="hidden" animate="show" className="mt-7 max-w-[44rem] text-[clamp(1.05rem,1.35vw,1.4rem)] font-light leading-[1.55] text-white/85">
        A modern marketing platform that brings content, campaigns, publishing and performance together, powered by an AI agent built for your brand.
      </motion.p>
      <motion.div variants={reveal} custom={0.48} initial="hidden" animate="show" className="mt-11 flex flex-wrap gap-6">
        <PublicButton onClick={onGetStarted} className="group h-16 w-full text-lg sm:w-[236px]">
          Get Started <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.75} />
        </PublicButton>
        <PublicButton variant="outline" onClick={onDemo} className="h-16 w-full text-lg sm:w-[212px]">
          Book a Demo
        </PublicButton>
      </motion.div>
    </section>
  );
}
