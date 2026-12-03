import type { Transition, Variants } from 'motion/react';

/** Centralised SIGNAL motion tokens. Every animated component reads from here. */
export const EASE = {
  standard: [0.2, 0, 0, 1] as const,
  entrance: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
};

export const DURATION = {
  hover: 0.13,
  small: 0.18,
  dropdown: 0.2,
  page: 0.26,
  modal: 0.24,
  drawer: 0.3,
  chart: 0.5,
  reveal: 0.32,
};

export const SPRING: Transition = { type: 'spring', stiffness: 420, damping: 38, mass: 0.9 };
export const SPRING_SOFT: Transition = { type: 'spring', stiffness: 260, damping: 32 };

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: DURATION.page, ease: EASE.entrance } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16, ease: EASE.exit } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.reveal, ease: EASE.entrance } },
};

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
};

export const dropdownMotion = {
  initial: { opacity: 0, y: -4, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: DURATION.dropdown, ease: EASE.entrance } },
  exit: { opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12, ease: EASE.exit } },
};

export const modalMotion = {
  initial: { opacity: 0, scale: 0.97, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: DURATION.modal, ease: EASE.entrance } },
  exit: { opacity: 0, scale: 0.98, y: 4, transition: { duration: 0.16, ease: EASE.exit } },
};

export const drawerMotion = {
  initial: { x: '100%' },
  animate: { x: 0, transition: { duration: DURATION.drawer, ease: EASE.entrance } },
  exit: { x: '100%', transition: { duration: 0.22, ease: EASE.exit } },
};

export const backdropMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};
