import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { Campaign } from '@/types/campaign.types';
import { patchById, removeById, upsertById } from './helpers';

interface CampaignState {
  campaigns: Campaign[];
  upsertCampaign: (c: Campaign) => void;
  patchCampaign: (id: string, patch: Partial<Campaign>) => void;
  removeCampaign: (id: string) => void;
}

export const useCampaignStore = create<CampaignState>()(
  persist(
    (set) => ({
      campaigns: getInitialDemo().campaigns,
      upsertCampaign: (c) => set((s) => ({ campaigns: upsertById(s.campaigns, c) })),
      patchCampaign: (id, patch) => set((s) => ({ campaigns: patchById(s.campaigns, id, patch) })),
      removeCampaign: (id) => set((s) => ({ campaigns: removeById(s.campaigns, id) })),
    }),
    { name: storageKey('campaigns'), storage: jsonStorage, version: 1 },
  ),
);
