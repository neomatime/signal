import { ROLES, type Permission } from '@/config/permissions.config';
import type { RoleId } from '@/types/user.types';

export function roleCan(role: RoleId, permission: Permission): boolean {
  return ROLES[role].permissions.includes(permission);
}

/** A user may only assign roles at or below their own rank, and never change their own role. */
export function canAssignRole(actorRole: RoleId, targetRole: RoleId): boolean {
  return ROLES[targetRole].rank <= ROLES[actorRole].rank && actorRole !== 'viewer' && roleCan(actorRole, 'team.manage');
}
