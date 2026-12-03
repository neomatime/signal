import type { Variants } from 'motion/react';
import { EASE } from '@/config/motion.config';

/** Coordinated entrance used on the public pages. Transforms are dropped automatically under reduced motion. */
export const reveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE.entrance, delay } }),
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: (delay: number = 0) => ({ opacity: 1, transition: { duration: 0.6, ease: EASE.standard, delay } }),
};
