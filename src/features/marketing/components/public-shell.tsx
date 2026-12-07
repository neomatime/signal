import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { DemoRequestDialog } from '@/features/landing/components/demo-request-dialog';

interface PublicActions {
  openDemo: () => void;
  getStarted: () => void;
}

const Ctx = createContext<PublicActions | null>(null);

export function usePublicActions() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePublicActions must be used inside PublicShell');
  return v;
}

const preloadLogin = () => import('@/features/authentication/pages/login-page');

/**
 * Wraps every public page. It owns the two shared dialogs so each page's buttons — navigation, hero,
 * closing call to action, footer — all reach the same existing demo request and sign-in.
 */
export function PublicShell() {
  const navigate = useNavigate();
  const [demoOpen, setDemoOpen] = useState(false);

  // Warm the sign-in route so "Get Started" transitions without a loading pause.
  useEffect(() => void preloadLogin(), []);

  const openDemo = useCallback(() => setDemoOpen(true), []);
  const getStarted = useCallback(() => navigate('/login'), [navigate]);
  const value = useMemo(() => ({ openDemo, getStarted }), [openDemo, getStarted]);

  return (
    <Ctx.Provider value={value}>
      <Outlet />
      <DemoRequestDialog open={demoOpen} onOpenChange={setDemoOpen} />
    </Ctx.Provider>
  );
}
