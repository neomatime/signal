import { beforeEach, describe, expect, it } from 'vitest';
import { canAssignRole } from '@/lib/permissions/can';
import { getEffectiveRole } from '@/lib/permissions/effective-role';
import { contentService, integrationService, schedulingService, workspaceService } from '@/services';
import { simulatePublish } from '@/services/mock/mock-publishing.service';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import { useUserStore } from '@/stores/user-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { contentInput, freshDemo, inDays } from './helpers';

beforeEach(freshDemo);

function approvedPost(channel: 'linkedin' | 'blog' = 'linkedin') {
  const c = contentService.create(contentInput({ channel }));
  contentService.submitForApproval(c.id);
  return contentService.approve(c.id);
}

describe('content workflow', () => {
  it('auto-detects sensitive categories on create', () => {
    const c = contentService.create(contentInput({ body: 'Our interim results are in.' }));
    expect(c.sensitiveCategory).toBe('financial');
    expect(c.status).toBe('draft');
  });

  it('cannot schedule unapproved content when approval is required', () => {
    const c = contentService.create(contentInput());
    expect(() => schedulingService.schedule(c.id, inDays(2))).toThrow(/approval/i);
  });

  it('invalidates approval and cancels schedules on substantive edits', () => {
    const c = approvedPost();
    const s = schedulingService.schedule(c.id, inDays(2));
    const { content, approvalInvalidated } = contentService.update(c.id, { body: 'Rewritten copy' });
    expect(approvalInvalidated).toBe(true);
    expect(content.status).toBe('draft');
    expect(content.version).toBe(c.version + 1);
    expect(useCalendarStore.getState().schedules.find((x) => x.id === s.id)?.status).toBe('cancelled');
  });

  it('rejects scheduling in the past', () => {
    const c = approvedPost();
    expect(() => schedulingService.schedule(c.id, inDays(-1))).toThrow(/future/i);
  });

  it('reschedule moves the existing schedule rather than duplicating it', () => {
    const c = approvedPost();
    const s = schedulingService.schedule(c.id, inDays(2));
    schedulingService.reschedule(s.id, inDays(4));
    const active = useCalendarStore.getState().schedules.filter((x) => x.contentId === c.id && x.status === 'scheduled');
    expect(active).toHaveLength(1);
    expect(active[0].scheduledAt).toBe(inDays(4).slice(0, 10) + active[0].scheduledAt.slice(10));
  });
});

describe('integrations', () => {
  it('a disconnected channel blocks scheduling and fails publishing', async () => {
    const c = approvedPost();
    integrationService.disconnect('linkedin');
    expect(integrationService.canPublishTo('linkedin').ok).toBe(false);
    expect(() => schedulingService.schedule(c.id, inDays(2))).toThrow(/not connected/i);
    await expect(simulatePublish(c.id, { latency: false })).rejects.toThrow(/not connected/i);
    expect(useContentStore.getState().contents.find((x) => x.id === c.id)?.status).toBe('failed');
  });

  it('owned channels need no connection', async () => {
    const c = approvedPost('blog');
    const published = await simulatePublish(c.id, { latency: false });
    expect(published.status).toBe('published');
  });
});

describe('permissions and roles', () => {
  it('roles can only be assigned at or below the actor rank', () => {
    expect(canAssignRole('marketing_manager', 'editor')).toBe(true);
    expect(canAssignRole('marketing_manager', 'administrator')).toBe(false);
    expect(canAssignRole('editor', 'viewer')).toBe(false); // editors cannot manage the team
  });

  it('users cannot change their own role', () => {
    expect(() => workspaceService.changeRole(useUserStore.getState().user.id, 'owner')).toThrow(/own role/i);
  });

  it('cannot promote others above your own rank', () => {
    const editor = useWorkspaceStore.getState().team.find((m) => m.role === 'editor')!;
    expect(() => workspaceService.changeRole(editor.id, 'administrator')).toThrow(/above your own/i);
    workspaceService.changeRole(editor.id, 'approver');
    expect(useWorkspaceStore.getState().team.find((m) => m.id === editor.id)?.role).toBe('approver');
  });

  it('role preview only lowers privileges', () => {
    expect(() => workspaceService.setPreviewRole('owner')).toThrow();
    workspaceService.setPreviewRole('viewer');
    expect(getEffectiveRole()).toBe('viewer');
    expect(() => contentService.create(contentInput())).toThrow();
  });

  it('only owners can delete the workspace; security and billing need admin', async () => {
    await expect(workspaceService.deleteLocalWorkspace()).rejects.toThrow(/owner/i);
    expect(() => workspaceService.updateWorkspace({ plan: useWorkspaceStore.getState().workspace.plan })).toThrow(/administrators/i);
  });
});

describe('demonstration authentication', () => {
  it('rejects short passwords, signs in otherwise, and never stores the password', async () => {
    const { authService } = await import('@/services');
    const { useAuthenticationStore } = await import('@/stores/authentication-store');
    authService.signOut();
    await expect(authService.signIn({ email: 'a@b.co', password: 'short' })).rejects.toThrow(/incorrect/i);
    expect(useAuthenticationStore.getState().session).toBeNull();
    const session = await authService.signIn({ email: 'A@B.co', password: 'long-enough' });
    expect(session).toMatchObject({ method: 'password', email: 'a@b.co' });
    expect(JSON.stringify(localStorage)).not.toContain('long-enough');
    authService.signOut();
    expect(useAuthenticationStore.getState().session).toBeNull();
  });
});
