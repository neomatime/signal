import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { RoleId, SessionRecord, User, UserPreferences } from '@/types/user.types';

interface UserState {
  user: User;
  preferences: UserPreferences;
  sessions: SessionRecord[];
  signedIn: boolean;
  /** Demo-only: preview the interface with a role at or below your own. Never raises privileges. */
  previewRole: RoleId | null;
  setUser: (user: User) => void;
  setPreferences: (prefs: UserPreferences) => void;
  setSessions: (sessions: SessionRecord[]) => void;
  setSignedIn: (signedIn: boolean) => void;
  setPreviewRole: (role: RoleId | null) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: getInitialDemo().user,
      preferences: getInitialDemo().preferences,
      sessions: getInitialDemo().sessions,
      signedIn: true,
      previewRole: null,
      setUser: (user) => set({ user }),
      setPreferences: (preferences) => set({ preferences }),
      setSessions: (sessions) => set({ sessions }),
      setSignedIn: (signedIn) => set({ signedIn }),
      setPreviewRole: (previewRole) => set({ previewRole }),
    }),
    { name: storageKey('user'), storage: jsonStorage, version: 1 },
  ),
);
