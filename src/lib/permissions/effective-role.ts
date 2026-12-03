import { ROLES, type Permission } from '@/config/permissions.config';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { RoleId } from '@/types/user.types';

export class PermissionError extends Error {
  constructor(message = 'Your role does not allow this action.') {
    super(message);
    this.name = 'PermissionError';
  }
}

export function getAssignedRole(): RoleId {
  const userId = useUserStore.getState().user.id;
  return useWorkspaceStore.getState().team.find((m) => m.id === userId)?.role ?? 'viewer';
}

/** Assigned role, or a lower preview role. A preview can never raise privileges. */
export function getEffectiveRole(): RoleId {
  const assigned = getAssignedRole();
  const preview = useUserStore.getState().previewRole;
  if (preview && ROLES[preview].rank <= ROLES[assigned].rank) return preview;
  return assigned;
}

export function can(permission: Permission): boolean {
  return ROLES[getEffectiveRole()].permissions.includes(permission);
}

export function assertCan(permission: Permission, message?: string) {
  if (!can(permission)) throw new PermissionError(message);
}
