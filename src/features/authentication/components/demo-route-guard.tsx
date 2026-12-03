import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuthentication } from '../hooks/use-authentication';

/**
 * Sends visitors without a demonstration session to /login, remembering where they were going.
 * This demonstrates the intended journey only — it is NOT a security boundary. A real backend must
 * authorise every request server-side.
 */
export function DemoRouteGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthentication();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  return <>{children}</>;
}
