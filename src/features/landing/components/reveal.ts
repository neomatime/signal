import type { Variants } from 'motion/react';

/** Coordinated entrance used on the public pages. Transforms are dropped automatically under reduced motion. */
export const reveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1], delay } }),
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: (delay: number = 0) => ({ opacity: 1, transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1], delay } }),
};
