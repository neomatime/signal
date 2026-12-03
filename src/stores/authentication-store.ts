import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DemoSession } from '@/features/authentication/types/authentication.types';
import { jsonStorage, storageKey } from '@/lib/storage/persist';

interface AuthenticationState {
  /** Demonstration session only — never a credential. Front-end route guards are for UX, not security. */
  session: DemoSession | null;
  setSession: (session: DemoSession | null) => void;
}

export const useAuthenticationStore = create<AuthenticationState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
    }),
    { name: storageKey('auth'), storage: jsonStorage, version: 1 },
  ),
);
