import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/stores/user-store';

export function MicrosoftLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 21" className={cn('size-8', className)} aria-hidden>
      <rect x="0" y="0" width="10" height="10" fill="#F25022" />
      <rect x="11" y="0" width="10" height="10" fill="#7FBA00" />
      <rect x="0" y="11" width="10" height="10" fill="#00A4EF" />
      <rect x="11" y="11" width="10" height="10" fill="#FFB900" />
    </svg>
  );
}

/**
 * "Sign in with Microsoft" — simulated for this phase. It does not contact Microsoft, open an
 * account picker or collect credentials. A future backend replaces `onContinue` with a server-side
 * Microsoft Entra ID (OIDC) redirect via `authService.signInWithMicrosoft`.
 */
export function MicrosoftSignIn({ disabled, onContinue }: { disabled?: boolean; onContinue: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const user = useUserStore((s) => s.user);
  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="flex h-[clamp(56px,7vh,66px)] w-full items-center justify-center gap-6 rounded-[6px] border border-white/80 text-[clamp(1rem,1.25vw,1.3rem)] text-white transition-[background-color,border-color,transform] duration-200 hover:border-white hover:bg-white/[0.06] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
      >
        <MicrosoftLogo />
        Sign in with Microsoft
      </button>
      <Dialog
        open={open}
        onOpenChange={(o) => !busy && setOpen(o)}
        size="sm"
        title="Demonstration Microsoft sign-in"
        description="This prototype doesn’t contact Microsoft or ask for your Microsoft account."
        footer={
          <>
            <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              loading={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onContinue();
                } finally {
                  setBusy(false);
                  setOpen(false);
                }
              }}
            >
              Continue as {user.name.split(' ')[0]}
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-4">
          <MicrosoftLogo className="size-7" />
          <div className="min-w-0">
            <p className="text-fg">{user.name}</p>
            <p className="truncate text-sm text-fg-muted">{user.email} · demo workspace account</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-fg-muted">You’ll be signed in to the demonstration workspace. In the live product this button will use your organisation’s Microsoft Entra ID sign-in.</p>
      </Dialog>
    </>
  );
}
