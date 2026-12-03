import { createJSONStorage } from 'zustand/middleware';
import { APP } from '@/config/app.config';

export const storageKey = (name: string) => `${APP.storagePrefix}.${name}`;
export const jsonStorage = createJSONStorage(() => localStorage);

export function clearPersistedData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(APP.storagePrefix))
    .forEach((k) => localStorage.removeItem(k));
}
