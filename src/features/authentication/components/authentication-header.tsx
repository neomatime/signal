import { motion } from 'motion/react';
import { BrandIconGlyph, Wordmark } from '@/components/shared/brand';
import { reveal } from '@/features/landing/components/reveal';

export function AuthenticationHeader() {
  return (
    <header className="flex flex-col items-center text-center">
      <motion.div variants={reveal} custom={0.05} initial="hidden" animate="show" className="flex flex-col items-center gap-[clamp(1.25rem,3.5vh,2.5rem)]">
        <BrandIconGlyph variant="white" size="clamp(64px,11vh,104px)" />
        <Wordmark variant="white" className="h-[clamp(22px,3.6vh,33px)]" />
      </motion.div>
      <motion.h1 variants={reveal} custom={0.15} initial="hidden" animate="show" className="mt-[clamp(2rem,6vh,3.5rem)] text-[clamp(2.25rem,4vw,3.6rem)] font-light leading-tight tracking-[-0.01em] text-white">
        Sign in to Signal
      </motion.h1>
      <motion.p variants={reveal} custom={0.22} initial="hidden" animate="show" className="mt-3 text-[clamp(1rem,1.3vw,1.3rem)] font-light text-white/78">
        Create, manage and measure your marketing presence.
      </motion.p>
    </header>
  );
}
