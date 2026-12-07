import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useSeo } from '@/features/marketing/lib/use-seo';
import { useAppTheme } from '@/hooks/use-theme';
import { useAuthentication } from '../hooks/use-authentication';
import { AuthenticationHeader } from '../components/authentication-header';
import { LoginForm } from '../components/login-form';

const APP_BACKGROUND = { light: '#F7F5F0', dark: '#121318' } as const;
const HANDOFF_MS = 620;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuthentication();
  const appTheme = useAppTheme();
  // Decide once: arriving already signed in skips the page; signing in here plays the hand-off first.
  const [arrivedSignedIn] = useState(isAuthenticated);
  const [leaving, setLeaving] = useState(false);
  const from = (location.state as { from?: string } | null)?.from;
  const target = from && from !== '/login' && from !== '/' ? from : '/overview';

  useSeo({ title: 'Sign in — SIGNAL.', description: 'Sign in to the SIGNAL demonstration workspace.', path: '/login', noindex: true });

  // Hand-off timing is driven by a timer (not animation callbacks) so it always completes,
  // including with reduced motion or a throttled background tab.
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => navigate(target, { replace: true }), HANDOFF_MS);
    return () => window.clearTimeout(t);
  }, [leaving, navigate, target]);

  if (arrivedSignedIn) return <Navigate to={target} replace />;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-[clamp(2rem,6vh,4rem)]">
      <motion.div animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: 0.3 }} className="absolute left-[clamp(20px,4vw,56px)] top-[clamp(16px,3.5vh,40px)] z-10">
        <Link to="/" className="group inline-flex min-h-11 items-center gap-2.5 rounded-[var(--radius-sm)] pr-2 text-[0.95rem] text-white/80 transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <ArrowLeft className="size-[18px] transition-transform duration-300 group-hover:-translate-x-1" strokeWidth={1.5} aria-hidden />
          Back to home
        </Link>
      </motion.div>
      <motion.main id="main" animate={leaving ? { opacity: 0, y: -12, scale: 0.99 } : { opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3, ease: [0.4, 0, 1, 1] }} className="flex w-full max-w-[620px] flex-col items-center">
        <AuthenticationHeader />
        <LoginForm locked={leaving} onAuthenticated={() => setLeaving(true)} />
      </motion.main>

      {/* Hand-off into the app: fade to the app's own background, then reveal the Overview. */}
      {leaving && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[100]"
          style={{ backgroundColor: APP_BACKGROUND[appTheme] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.2, 0, 0, 1], delay: 0.12 }}
        />
      )}
      <p className="sr-only" role="status">{leaving ? 'Signed in. Opening SIGNAL…' : ''}</p>
    </div>
  );
}
