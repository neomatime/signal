/** How a demonstration session was started. A future backend adds real identity data here. */
export type AuthMethod = 'password' | 'microsoft';

/**
 * Lightweight demonstration session. It deliberately holds no password, token or secret —
 * it only records that the visitor walked through the simulated sign-in.
 */
export interface DemoSession {
  method: AuthMethod;
  email: string;
  startedAt: string;
}

export interface SignInCredentials {
  email: string;
  password: string;
}
