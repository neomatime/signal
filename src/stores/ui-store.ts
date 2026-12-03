import { create } from 'zustand';

interface UiState {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  /** True while a public page (landing, sign-in) is mounted — they always use the dark navy identity. */
  publicSurface: boolean;
  setPublicSurface: (on: boolean) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  searchOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  publicSurface: false,
  setPublicSurface: (publicSurface) => set({ publicSurface }),
}));
