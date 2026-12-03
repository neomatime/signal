import type { RoleId } from '@/types/user.types';

export type Permission =
  | 'content.create'
  | 'content.edit'
  | 'content.approve'
  | 'content.schedule'
  | 'content.publish'
  | 'content.delete'
  | 'assets.manage'
  | 'templates.manage'
  | 'campaigns.manage'
  | 'campaigns.delete'
  | 'agent.configure'
  | 'agent.run'
  | 'integrations.manage'
  | 'team.manage'
  | 'settings.manage'
  | 'workspace.delete';

export interface RoleConfig {
  id: RoleId;
  label: string;
  rank: number; // higher = more privileged
  description: string;
  permissions: Permission[];
}

const ALL: Permission[] = [
  'content.create', 'content.edit', 'content.approve', 'content.schedule', 'content.publish', 'content.delete',
  'assets.manage', 'templates.manage', 'campaigns.manage', 'campaigns.delete', 'agent.configure', 'agent.run',
  'integrations.manage', 'team.manage', 'settings.manage', 'workspace.delete',
];

export const ROLES: Record<RoleId, RoleConfig> = {
  owner: { id: 'owner', label: 'Owner', rank: 6, description: 'Full control, including billing and workspace deletion.', permissions: ALL },
  administrator: { id: 'administrator', label: 'Administrator', rank: 5, description: 'Manages workspace settings, team and integrations.', permissions: ALL.filter((p) => p !== 'workspace.delete') },
  marketing_manager: {
    id: 'marketing_manager', label: 'Marketing Manager', rank: 4,
    description: 'Creates, approves and publishes content; manages campaigns and the team.',
    permissions: ['content.create', 'content.edit', 'content.approve', 'content.schedule', 'content.publish', 'content.delete', 'assets.manage', 'templates.manage', 'campaigns.manage', 'campaigns.delete', 'agent.configure', 'agent.run', 'integrations.manage', 'team.manage', 'settings.manage'],
  },
  editor: { id: 'editor', label: 'Editor', rank: 3, description: 'Creates and edits content and assets; cannot approve or publish.', permissions: ['content.create', 'content.edit', 'content.schedule', 'assets.manage', 'templates.manage', 'agent.run'] },
  approver: { id: 'approver', label: 'Approver', rank: 2, description: 'Reviews and approves content.', permissions: ['content.approve'] },
  viewer: { id: 'viewer', label: 'Viewer', rank: 1, description: 'Read-only access.', permissions: [] },
};

export const ROLE_IDS = Object.keys(ROLES) as RoleId[];

export const PERMISSION_LABELS: Partial<Record<Permission, string>> = {
  'content.create': 'Create',
  'content.edit': 'Edit',
  'content.approve': 'Approve',
  'content.publish': 'Publish',
  'campaigns.manage': 'Campaigns',
  'team.manage': 'Manage Team',
};
