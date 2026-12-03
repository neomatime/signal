import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/primitives';
import { useApplyPreferences, useResolvedTheme } from '@/hooks/use-theme';
import { useUserStore } from '@/stores/user-store';

export function Providers({ children }: { children: ReactNode }) {
  useApplyPreferences();
  const theme = useResolvedTheme();
  const motionPref = useUserStore((s) => s.preferences.motion);
  // "system" respects prefers-reduced-motion; users can also force reduced motion in Profile.
  const reducedMotion = motionPref === 'reduce' ? 'always' : motionPref === 'full' ? 'never' : 'user';
  return (
    <MotionConfig reducedMotion={reducedMotion}>
      <TooltipProvider>
        {children}
        <Toaster
          theme={theme}
          position="bottom-right"
          offset={20}
          toastOptions={{
            classNames: {
              toast: '!rounded-[var(--radius-md)] !border !border-line !bg-surface-raised !text-fg !shadow-pop !font-sans',
              description: '!text-fg-muted',
              actionButton: '!bg-accent !text-white',
            },
          }}
        />
      </TooltipProvider>
    </MotionConfig>
  );
}
