import { create } from 'zustand';

/** Which public identity is on screen: the dark cinematic landing/sign-in, or the light ivory marketing pages. */
export type PublicTone = 'dark' | 'light';

interface UiState {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  /** Set while a public page is mounted; forces that tone regardless of the signed-in user's theme preference. */
  publicTone: PublicTone | null;
  setPublicTone: (tone: PublicTone | null) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  searchOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  publicTone: null,
  setPublicTone: (publicTone) => set({ publicTone }),
}));
