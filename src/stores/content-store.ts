import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { BrandAsset, Content, ContentTemplate } from '@/types/content.types';
import { patchById, removeById, upsertById } from './helpers';

interface ContentState {
  contents: Content[];
  templates: ContentTemplate[];
  assets: BrandAsset[];
  upsertContent: (c: Content) => void;
  patchContent: (id: string, patch: Partial<Content>) => void;
  removeContent: (id: string) => void;
  upsertTemplate: (t: ContentTemplate) => void;
  removeTemplate: (id: string) => void;
  upsertAsset: (a: BrandAsset) => void;
  removeAsset: (id: string) => void;
}

export const useContentStore = create<ContentState>()(
  persist(
    (set) => ({
      contents: getInitialDemo().contents,
      templates: getInitialDemo().templates,
      assets: getInitialDemo().assets,
      upsertContent: (c) => set((s) => ({ contents: upsertById(s.contents, c) })),
      patchContent: (id, patch) => set((s) => ({ contents: patchById(s.contents, id, patch) })),
      removeContent: (id) => set((s) => ({ contents: removeById(s.contents, id) })),
      upsertTemplate: (t) => set((s) => ({ templates: upsertById(s.templates, t) })),
      removeTemplate: (id) => set((s) => ({ templates: removeById(s.templates, id) })),
      upsertAsset: (a) => set((s) => ({ assets: upsertById(s.assets, a) })),
      removeAsset: (id) => set((s) => ({ assets: removeById(s.assets, id) })),
    }),
    { name: storageKey('content'), storage: jsonStorage, version: 1 },
  ),
);
