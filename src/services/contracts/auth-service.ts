import type { DemoSession, SignInCredentials } from '@/features/authentication/types/authentication.types';

/**
 * Contract a real identity backend would satisfy.
 * - `signIn` → your own credential endpoint (passwords are only ever sent over HTTPS to the server, never stored client-side).
 * - `signInWithMicrosoft` → Microsoft Entra ID via a server-side OAuth/OIDC redirect; the browser never holds tokens it doesn't need.
 */
export interface AuthService {
  signIn(credentials: SignInCredentials): Promise<DemoSession>;
  signInWithMicrosoft(): Promise<DemoSession>;
  signOut(): void;
}
