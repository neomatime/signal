import { authService } from '@/services';
import { useAuthenticationStore } from '@/stores/authentication-store';

/** Demonstration session state and actions for components. */
export function useAuthentication() {
  const session = useAuthenticationStore((s) => s.session);
  return {
    session,
    isAuthenticated: session !== null,
    signIn: authService.signIn,
    signInWithMicrosoft: authService.signInWithMicrosoft,
    signOut: authService.signOut,
  };
}
