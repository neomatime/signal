import { motion } from 'motion/react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Avatar, DuneArt, Wordmark } from '@/components/shared/brand';
import { Button } from '@/components/ui/button';
import { fadeUp, staggerParent } from '@/config/motion.config';
import { useUserStore } from '@/stores/user-store';

/** Simulated authentication. No credentials are requested or stored. */
export default function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signedIn, setSignedIn } = useUserStore();
  if (signedIn) return <Navigate to="/overview" replace />;
  const from = (location.state as { from?: string } | null)?.from ?? '/overview';
  return (
    <div className="relative flex min-h-dvh items-center overflow-hidden bg-bg">
      <DuneArt className="absolute inset-y-0 right-0 h-full w-[60%] opacity-80" />
      <motion.div variants={staggerParent} initial="hidden" animate="show" className="page-gutter relative w-full max-w-xl">
        <motion.div variants={fadeUp}>
          <Wordmark className="h-6" />
        </motion.div>
        <motion.h1 variants={fadeUp} className="type-display mt-12">
          Make your presence felt.
        </motion.h1>
        <motion.p variants={fadeUp} className="type-lede mt-4">
          You have signed out of this demonstration workspace.
        </motion.p>
        <motion.div variants={fadeUp} className="card mt-10 flex items-center gap-4 p-5">
          <Avatar name={user.name} src={user.avatar} size={48} />
          <div className="min-w-0 flex-1">
            <p className="text-fg">{user.name}</p>
            <p className="truncate text-sm text-fg-muted">{user.email}</p>
          </div>
          <Button
            onClick={() => {
              setSignedIn(true);
              navigate(from, { replace: true });
            }}
          >
            Continue
          </Button>
        </motion.div>
        <motion.p variants={fadeUp} className="mt-4 text-xs text-fg-subtle">
          Prototype sign-in — no password or real authentication is involved.
        </motion.p>
      </motion.div>
    </div>
  );
}
