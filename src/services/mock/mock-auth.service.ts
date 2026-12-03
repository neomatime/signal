import type { DemoSession } from '@/features/authentication/types/authentication.types';
import { sleep } from '@/lib/utils';
import { useAuthenticationStore } from '@/stores/authentication-store';
import { useUserStore } from '@/stores/user-store';
import type { AuthService } from '../contracts/auth-service';
import { LATENCY, ServiceError } from './context';

/** Demonstration rule: any well-formed email with a password of at least this many characters signs in. */
export const DEMO_MIN_PASSWORD_LENGTH = 8;

/**
 * Simulated authentication. Nothing leaves the browser, the password is checked only for length
 * and is never stored, and the Microsoft option does not contact Microsoft.
 */
export const authService: AuthService = {
  async signIn({ email, password }) {
    await sleep(LATENCY.auth);
    if (password.length < DEMO_MIN_PASSWORD_LENGTH) {
      throw new ServiceError(`The email or password is incorrect. For this demo, use any password with at least ${DEMO_MIN_PASSWORD_LENGTH} characters.`);
    }
    return start({ method: 'password', email: email.trim().toLowerCase(), startedAt: new Date().toISOString() });
  },

  async signInWithMicrosoft() {
    await sleep(LATENCY.auth);
    return start({ method: 'microsoft', email: useUserStore.getState().user.email, startedAt: new Date().toISOString() });
  },

  signOut() {
    useAuthenticationStore.getState().setSession(null);
    useUserStore.getState().setPreviewRole(null);
  },
};

function start(session: DemoSession) {
  useAuthenticationStore.getState().setSession(session);
  return session;
}
