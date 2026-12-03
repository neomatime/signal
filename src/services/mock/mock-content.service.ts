import { detectSensitiveCategory, isApprovedForCurrentVersion, isSubstantiveChange, needsApproval } from '@/lib/approval';
import { assertCan } from '@/lib/permissions/effective-role';
import { deleteMedia } from '@/lib/storage/media-db';
import { uid } from '@/lib/utils';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import { useAnalyticsStore } from '@/stores/analytics-store';
import type { ApprovalRecord, Content } from '@/types/content.types';
import type { ContentService } from '../contracts/content-service';
import { ServiceError, actorId, log, notify, workspace } from './context';
import { simulatePublish } from './mock-publishing.service';

const find = (id: string) => {
  const c = useContentStore.getState().contents.find((x) => x.id === id);
  if (!c) throw new ServiceError('Content not found.');
  return c;
};

const save = (c: Content) => {
  useContentStore.getState().upsertContent(c);
  return c;
};

function cancelActiveSchedules(contentId: string) {
  const now = new Date().toISOString();
  useCalendarStore
    .getState()
    .schedules.filter((s) => s.contentId === contentId && s.status === 'scheduled')
    .forEach((s) => useCalendarStore.getState().patchSchedule(s.id, { status: 'cancelled', updatedAt: now }));
}

const classify = (title: string, body: string, explicit: Content['sensitiveCategory']) => explicit ?? detectSensitiveCategory(`${title}\n${body}`);

export const contentService: ContentService = {
  create(input, source = 'manual') {
    assertCan('content.create');
    const now = new Date().toISOString();
    const content: Content = {
      id: uid('ct'),
      ...input,
      sensitiveCategory: classify(input.title, input.body, input.sensitiveCategory),
      createdBy: actorId(),
      createdAt: now,
      updatedAt: now,
      status: 'draft',
      statusBeforeArchive: null,
      version: 1,
      approvals: [],
      publishedAt: null,
      failureReason: null,
      source,
    };
    save(content);
    log({ kind: 'content_created', title: `Draft: ${content.title}`, detail: source === 'manual' ? 'Created' : 'Created with SIGNAL AI', entityType: 'content', entityId: content.id, actorId: actorId() });
    return content;
  },

  update(id, input) {
    assertCan('content.edit');
    const before = find(id);
    if (before.status === 'archived') throw new ServiceError('Restore archived content before editing it.');
    const merged: Content = { ...before, ...input, updatedAt: new Date().toISOString() };
    merged.sensitiveCategory = classify(merged.title, merged.body, input.sensitiveCategory ?? before.sensitiveCategory ?? null);
    const substantive = isSubstantiveChange(before, { ...input, sensitiveCategory: merged.sensitiveCategory });
    let approvalInvalidated = false;
    if (substantive && before.status !== 'published') {
      merged.version = before.version + 1;
      const hadApproval = ['approved', 'scheduled', 'awaiting_approval'].includes(before.status);
      if (hadApproval && needsApproval(merged, workspace())) {
        approvalInvalidated = before.status !== 'awaiting_approval';
        merged.status = 'draft';
        merged.approvals = before.approvals.map((a) => (a.decision === 'pending' ? { ...a, decision: 'changes_requested', note: 'Superseded by a newer version.', decidedAt: merged.updatedAt, decidedBy: 'system' } : a));
        cancelActiveSchedules(id);
      }
      if (before.status === 'failed') merged.status = 'draft';
    }
    save(merged);
    if (input.campaignId !== undefined && input.campaignId !== before.campaignId) useAnalyticsStore.getState().patchCampaignForContent(id, input.campaignId);
    log({ kind: 'content_updated', title: `Edited: ${merged.title}`, detail: approvalInvalidated ? 'Approval invalidated by substantive changes' : 'Updated', entityType: 'content', entityId: id, actorId: actorId() });
    return { content: merged, approvalInvalidated };
  },

  submitForApproval(id) {
    assertCan('content.edit');
    const c = find(id);
    if (!['draft', 'changes_requested', 'failed'].includes(c.status)) throw new ServiceError('Only drafts can be submitted for approval.');
    if (!c.title.trim() || !c.body.trim()) throw new ServiceError('Add a title and body before submitting.');
    const approval: ApprovalRecord = { id: uid('ap'), version: c.version, decision: 'pending', requestedBy: actorId(), requestedAt: new Date().toISOString(), decidedBy: null, decidedAt: null, note: '' };
    const next = save({ ...c, status: 'awaiting_approval', approvals: [...c.approvals, approval], updatedAt: approval.requestedAt });
    log({ kind: 'content_submitted', title: `Review: ${c.title}`, detail: 'Awaiting approval', entityType: 'content', entityId: id, actorId: actorId() });
    notify({ kind: 'approval', title: 'Approval requested', body: `${c.title} is awaiting review.`, href: `/content-studio/content/${id}`, clearable: false });
    return next;
  },

  approve(id, note = '') {
    assertCan('content.approve', 'Your role cannot approve content.');
    const c = find(id);
    if (c.status !== 'awaiting_approval') throw new ServiceError('Only content awaiting approval can be approved.');
    const now = new Date().toISOString();
    const approvals = c.approvals.map((a) => (a.version === c.version && a.decision === 'pending' ? { ...a, decision: 'approved' as const, decidedBy: actorId(), decidedAt: now, note } : a));
    const next = save({ ...c, status: 'approved', approvals, updatedAt: now });
    log({ kind: 'content_approved', title: `Approved: ${c.title}`, detail: `Version ${c.version}`, entityType: 'content', entityId: id, actorId: actorId() });
    return next;
  },

  requestChanges(id, note) {
    assertCan('content.approve', 'Your role cannot review content.');
    const c = find(id);
    if (c.status !== 'awaiting_approval') throw new ServiceError('Only content awaiting approval can be reviewed.');
    if (!note.trim()) throw new ServiceError('Explain what needs to change.');
    const now = new Date().toISOString();
    const approvals = c.approvals.map((a) => (a.version === c.version && a.decision === 'pending' ? { ...a, decision: 'changes_requested' as const, decidedBy: actorId(), decidedAt: now, note } : a));
    const next = save({ ...c, status: 'changes_requested', approvals, updatedAt: now });
    log({ kind: 'content_changes_requested', title: `Changes requested: ${c.title}`, detail: note, entityType: 'content', entityId: id, actorId: actorId() });
    return next;
  },

  async publishNow(id) {
    assertCan('content.publish', 'Your role cannot publish content.');
    return simulatePublish(id);
  },

  duplicate(id) {
    assertCan('content.create');
    const c = find(id);
    const now = new Date().toISOString();
    const copy: Content = { ...c, id: uid('ct'), title: `${c.title} (copy)`, status: 'draft', statusBeforeArchive: null, version: 1, approvals: [], publishedAt: null, failureReason: null, createdAt: now, updatedAt: now, createdBy: actorId(), source: 'manual' };
    save(copy);
    log({ kind: 'content_created', title: `Draft: ${copy.title}`, detail: 'Duplicated', entityType: 'content', entityId: copy.id, actorId: actorId() });
    return copy;
  },

  archive(id) {
    assertCan('content.edit');
    const c = find(id);
    if (c.status === 'archived') return c;
    cancelActiveSchedules(id);
    const next = save({ ...c, status: 'archived', statusBeforeArchive: c.status === 'scheduled' ? (isApprovedForCurrentVersion(c) ? 'approved' : 'draft') : c.status, updatedAt: new Date().toISOString() });
    log({ kind: 'content_archived', title: `Archived: ${c.title}`, detail: 'Removed from active views', entityType: 'content', entityId: id, actorId: actorId() });
    return next;
  },

  restore(id) {
    assertCan('content.edit');
    const c = find(id);
    if (c.status !== 'archived') return c;
    const next = save({ ...c, status: c.statusBeforeArchive ?? 'draft', statusBeforeArchive: null, updatedAt: new Date().toISOString() });
    log({ kind: 'content_updated', title: `Restored: ${c.title}`, detail: 'Restored from archive', entityType: 'content', entityId: id, actorId: actorId() });
    return next;
  },

  remove(id) {
    assertCan('content.delete', 'Your role cannot delete content.');
    const c = find(id);
    useCalendarStore.getState().removeSchedulesForContent(id);
    useContentStore.getState().removeContent(id);
    c.mediaKeys.forEach((k) => void deleteMedia(k));
    // Analytics history is retained: deleting a local record never removes a post from an external platform.
    log({ kind: 'content_deleted', title: `Deleted: ${c.title}`, detail: c.status === 'published' ? 'Local record removed. The live post on the channel is unaffected.' : 'Deleted', entityType: 'content', entityId: null, actorId: actorId() });
  },

  saveTemplate(t) {
    assertCan('templates.manage');
    const now = new Date().toISOString();
    const existing = t.id ? useContentStore.getState().templates.find((x) => x.id === t.id) : undefined;
    const tpl = { ...t, id: t.id ?? uid('tpl'), createdAt: existing?.createdAt ?? now, updatedAt: now };
    useContentStore.getState().upsertTemplate(tpl);
    return tpl;
  },

  removeTemplate(id) {
    assertCan('templates.manage');
    useContentStore.getState().removeTemplate(id);
  },

  saveAsset(a) {
    assertCan('assets.manage');
    const now = new Date().toISOString();
    const existing = a.id ? useContentStore.getState().assets.find((x) => x.id === a.id) : undefined;
    const asset = { ...a, id: a.id ?? uid('as'), createdAt: existing?.createdAt ?? now, createdBy: existing?.createdBy ?? actorId(), updatedAt: now };
    useContentStore.getState().upsertAsset(asset);
    if (!existing) log({ kind: 'asset_created', title: `Brand asset added: ${asset.name}`, detail: asset.category, entityType: 'asset', entityId: asset.id, actorId: actorId() });
    return asset;
  },

  async removeAsset(id) {
    assertCan('assets.manage');
    const asset = useContentStore.getState().assets.find((x) => x.id === id);
    if (!asset) return;
    const inUse = useContentStore.getState().contents.filter((c) => c.assetIds.includes(id));
    inUse.forEach((c) => useContentStore.getState().patchContent(c.id, { assetIds: c.assetIds.filter((x) => x !== id) }));
    if (asset.mediaKey) await deleteMedia(asset.mediaKey);
    useContentStore.getState().removeAsset(id);
    log({ kind: 'asset_deleted', title: `Brand asset removed: ${asset.name}`, detail: inUse.length ? `Detached from ${inUse.length} content item(s)` : 'Removed', entityType: 'asset', entityId: null, actorId: actorId() });
  },
};
