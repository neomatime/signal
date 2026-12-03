import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { Integration } from '@/types/integration.types';
import { patchById } from './helpers';

interface IntegrationState {
  integrations: Integration[];
  patchIntegration: (id: string, patch: Partial<Integration>) => void;
}

export const useIntegrationStore = create<IntegrationState>()(
  persist(
    (set) => ({
      integrations: getInitialDemo().integrations,
      patchIntegration: (id, patch) => set((s) => ({ integrations: patchById(s.integrations, id, patch) })),
    }),
    { name: storageKey('integrations'), storage: jsonStorage, version: 1 },
  ),
);
