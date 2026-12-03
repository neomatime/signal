import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { Workspace } from '@/types/workspace.types';
import type { TeamMember } from '@/types/user.types';
import { patchById, removeById, upsertById } from './helpers';

interface WorkspaceState {
  workspace: Workspace;
  team: TeamMember[];
  setWorkspace: (workspace: Workspace) => void;
  upsertMember: (member: TeamMember) => void;
  patchMember: (id: string, patch: Partial<TeamMember>) => void;
  removeMember: (id: string) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      workspace: getInitialDemo().workspace,
      team: getInitialDemo().team,
      setWorkspace: (workspace) => set({ workspace }),
      upsertMember: (member) => set((s) => ({ team: upsertById(s.team, member, false) })),
      patchMember: (id, patch) => set((s) => ({ team: patchById(s.team, id, patch) })),
      removeMember: (id) => set((s) => ({ team: removeById(s.team, id) })),
    }),
    { name: storageKey('workspace'), storage: jsonStorage, version: 1 },
  ),
);

export const useTimeZone = () => useWorkspaceStore((s) => s.workspace.timeZone);
