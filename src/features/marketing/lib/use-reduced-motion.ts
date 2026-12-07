import { useReducedMotion } from 'motion/react';
import { useUserStore } from '@/stores/user-store';

/** True when motion should be minimal: the OS asks for it, or the user chose it in Profile. Scroll-linked transforms check this themselves. */
export function useMotionReduced() {
  const os = useReducedMotion();
  const pref = useUserStore((s) => s.preferences.motion);
  return pref === 'reduce' || (pref !== 'full' && !!os);
}
