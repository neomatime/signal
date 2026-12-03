import { useCallback } from 'react';
import { ROLES, type Permission } from '@/config/permissions.config';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { RoleId } from '@/types/user.types';

/** Reactive permission check for the signed-in user (respecting a lower preview role). */
export function usePermissions() {
  const userId = useUserStore((s) => s.user.id);
  const preview = useUserStore((s) => s.previewRole);
  const assigned: RoleId = useWorkspaceStore((s) => s.team.find((m) => m.id === userId)?.role ?? 'viewer');
  const role: RoleId = preview && ROLES[preview].rank <= ROLES[assigned].rank ? preview : assigned;
  const can = useCallback((p: Permission) => ROLES[role].permissions.includes(p), [role]);
  return { role, assigned, previewing: role !== assigned, can };
}
