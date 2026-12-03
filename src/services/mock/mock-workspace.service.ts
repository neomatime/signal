import { ROLES } from '@/config/permissions.config';
import { canAssignRole } from '@/lib/permissions/can';
import { assertCan, getAssignedRole, getEffectiveRole, PermissionError } from '@/lib/permissions/effective-role';
import { uid } from '@/lib/utils';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { RoleId, TeamMember, User, UserPreferences } from '@/types/user.types';
import type { Workspace } from '@/types/workspace.types';
import { ServiceError, actorId, log } from './context';
import { resetDemoData } from './demo.service';

const ADMIN_RANK = ROLES.administrator.rank;
const isAdmin = () => ROLES[getEffectiveRole()].rank >= ADMIN_RANK;

/** Workspace, team and personal settings. Mock implementation over local stores. */
export const workspaceService = {
  updateWorkspace(patch: Partial<Workspace>): Workspace {
    assertCan('settings.manage', 'Your role cannot change workspace settings.');
    if ((patch.security || patch.plan) && !isAdmin()) throw new PermissionError('Only administrators and owners can change security or billing settings.');
    if (patch.name !== undefined && patch.name.trim().length < 2) throw new ServiceError('The workspace name must be at least 2 characters.');
    const next = { ...useWorkspaceStore.getState().workspace, ...patch };
    useWorkspaceStore.getState().setWorkspace(next);
    log({ kind: 'settings_updated', title: 'Workspace settings updated', detail: Object.keys(patch).join(', '), entityType: 'workspace', entityId: null, actorId: actorId() });
    return next;
  },

  inviteMember(input: { name: string; email: string; role: RoleId; title: string }): TeamMember {
    assertCan('team.manage', 'Your role cannot invite team members.');
    if (!canAssignRole(getEffectiveRole(), input.role)) throw new PermissionError(`You can’t assign the ${ROLES[input.role].label} role — it is above your own.`);
    const team = useWorkspaceStore.getState().team;
    if (team.some((m) => m.email.toLowerCase() === input.email.trim().toLowerCase())) throw new ServiceError('Someone with this email is already in the workspace.');
    const seats = useWorkspaceStore.getState().workspace.plan.seats;
    if (team.length >= seats) throw new ServiceError(`All ${seats} seats are in use. Remove a member or change plan (illustrative).`);
    const member: TeamMember = { id: uid('u'), name: input.name.trim(), email: input.email.trim(), title: input.title.trim(), role: input.role, status: 'invited', avatar: null, teams: [], joinedAt: new Date().toISOString() };
    useWorkspaceStore.getState().upsertMember(member);
    log({ kind: 'team_updated', title: `Invited ${member.name}`, detail: `${ROLES[member.role].label} · simulated invitation (no email sent)`, entityType: 'team', entityId: member.id, actorId: actorId() });
    return member;
  },

  changeRole(memberId: string, role: RoleId) {
    assertCan('team.manage', 'Your role cannot change roles.');
    if (memberId === actorId()) throw new PermissionError('You can’t change your own role.');
    const actor = getEffectiveRole();
    const m = useWorkspaceStore.getState().team.find((x) => x.id === memberId);
    if (!m) throw new ServiceError('Team member not found.');
    if (ROLES[m.role].rank > ROLES[actor].rank) throw new PermissionError(`You can’t change the role of someone above you (${ROLES[m.role].label}).`);
    if (!canAssignRole(actor, role)) throw new PermissionError(`You can’t assign the ${ROLES[role].label} role — it is above your own.`);
    if (m.role === 'owner' && useWorkspaceStore.getState().team.filter((x) => x.role === 'owner').length === 1) throw new ServiceError('The workspace must keep at least one owner.');
    useWorkspaceStore.getState().patchMember(memberId, { role });
    log({ kind: 'team_updated', title: `${m.name} is now ${ROLES[role].label}`, detail: `Changed from ${ROLES[m.role].label}`, entityType: 'team', entityId: memberId, actorId: actorId() });
  },

  removeMember(memberId: string) {
    assertCan('team.manage', 'Your role cannot remove team members.');
    if (memberId === actorId()) throw new PermissionError('You can’t remove yourself.');
    const m = useWorkspaceStore.getState().team.find((x) => x.id === memberId);
    if (!m) throw new ServiceError('Team member not found.');
    if (ROLES[m.role].rank > ROLES[getEffectiveRole()].rank || m.role === 'owner') throw new PermissionError(`You can’t remove ${m.name} (${ROLES[m.role].label}).`);
    useWorkspaceStore.getState().removeMember(memberId);
    log({ kind: 'team_updated', title: `Removed ${m.name}`, detail: 'Their content and history are kept', entityType: 'team', entityId: null, actorId: actorId() });
  },

  /** Preview the interface as a lower role. Never raises privileges. */
  setPreviewRole(role: RoleId | null) {
    if (role && ROLES[role].rank > ROLES[getAssignedRole()].rank) throw new PermissionError('You can only preview roles at or below your own.');
    useUserStore.getState().setPreviewRole(role && role !== getAssignedRole() ? role : null);
  },

  updateProfile(patch: Partial<Pick<User, 'name' | 'title' | 'department' | 'phone' | 'location' | 'avatar'>>): User {
    if (patch.name !== undefined && patch.name.trim().length < 2) throw new ServiceError('Enter your full name.');
    const user = { ...useUserStore.getState().user, ...patch };
    useUserStore.getState().setUser(user);
    useWorkspaceStore.getState().patchMember(user.id, { name: user.name, title: user.title, avatar: user.avatar });
    return user;
  },

  updatePreferences(patch: Partial<UserPreferences>): UserPreferences {
    const prefs = { ...useUserStore.getState().preferences, ...patch };
    useUserStore.getState().setPreferences(prefs);
    return prefs;
  },

  signOutSession(sessionId: string) {
    const sessions = useUserStore.getState().sessions;
    const s = sessions.find((x) => x.id === sessionId);
    if (!s) throw new ServiceError('Session not found.');
    if (s.current) throw new ServiceError('Use Sign out to end this session.');
    useUserStore.getState().setSessions(sessions.filter((x) => x.id !== sessionId));
  },

  /** Danger zone: affects only this browser's local prototype data. */
  async deleteLocalWorkspace() {
    if (!can('workspace.delete')) throw new PermissionError('Only the workspace owner can delete the workspace.');
    await resetDemoData({ signedIn: false });
  },
};

function can(p: Parameters<typeof assertCan>[0]) {
  try {
    assertCan(p);
    return true;
  } catch {
    return false;
  }
}
