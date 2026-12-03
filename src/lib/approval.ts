import type { MandatoryCategory } from '@/types/agent.types';
import type { Content, ContentStatus } from '@/types/content.types';
import type { Workspace } from '@/types/workspace.types';

export const MANDATORY_CATEGORIES: Record<MandatoryCategory, { label: string; keywords: RegExp }> = {
  financial: { label: 'Financial announcement', keywords: /\b(results?|revenue|profit|earnings|dividend|financial|share price|guidance)\b/i },
  safety: { label: 'Safety incident or milestone', keywords: /\b(incident|injur|fatalit|LTI|lost[- ]time|safety milestone|accident)\w*/i },
  legal: { label: 'Legal statement', keywords: /\b(lawsuit|litigation|legal|regulator|court|settlement|compliance breach)\b/i },
  crisis: { label: 'Crisis communication', keywords: /\b(crisis|emergency|spill|collapse|evacuat\w*|outage)\b/i },
  confidential: { label: 'Confidential information', keywords: /\b(confidential|internal only|embargo\w*|under nda)\b/i },
  environmental_claim: { label: 'Unverified environmental claim', keywords: /\b(carbon[- ]neutral|net[- ]zero|zero emissions?|eco[- ]friendly|environmentally friendly|green mining)\b/i },
  community_claim: { label: 'Unverified community impact claim', keywords: /\b(households?|jobs created|community impact|lives changed|beneficiar\w*)\b/i },
};

export const MANDATORY_CATEGORY_IDS = Object.keys(MANDATORY_CATEGORIES) as MandatoryCategory[];

/** Simulated content classifier — flags categories that always require human review. */
export function detectSensitiveCategory(text: string): MandatoryCategory | null {
  for (const id of MANDATORY_CATEGORY_IDS) if (MANDATORY_CATEGORIES[id].keywords.test(text)) return id;
  return null;
}

export function needsApproval(content: Pick<Content, 'requiresApproval' | 'sensitiveCategory'>, workspace: Pick<Workspace, 'publishing'>): boolean {
  return content.sensitiveCategory !== null || content.requiresApproval || workspace.publishing.approvalRequired;
}

export function isApprovedForCurrentVersion(content: Content): boolean {
  return content.approvals.some((a) => a.version === content.version && a.decision === 'approved');
}

/** Can this content be scheduled or published given approval rules? */
export function publishEligibility(content: Content, workspace: Pick<Workspace, 'publishing'>): { ok: true } | { ok: false; reason: string } {
  if (content.status === 'archived') return { ok: false, reason: 'Archived content cannot be published. Restore it first.' };
  if (content.status === 'published') return { ok: false, reason: 'This content has already been published.' };
  if (needsApproval(content, workspace) && !isApprovedForCurrentVersion(content)) {
    const why = content.sensitiveCategory ? `${MANDATORY_CATEGORIES[content.sensitiveCategory].label} requires human approval.` : 'Approval is required before publishing.';
    return { ok: false, reason: why };
  }
  return { ok: true };
}

/** Fields whose change invalidates an existing approval. */
export const SUBSTANTIVE_FIELDS = ['title', 'body', 'channel', 'type', 'hashtags', 'assetIds', 'mediaKeys', 'sensitiveCategory'] as const;

export function isSubstantiveChange(before: Content, after: Partial<Content>): boolean {
  return SUBSTANTIVE_FIELDS.some((f) => f in after && JSON.stringify(before[f]) !== JSON.stringify(after[f]));
}

export const STATUS_META: Record<ContentStatus, { label: string; tone: 'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'accent' }> = {
  draft: { label: 'Draft', tone: 'neutral' },
  awaiting_approval: { label: 'Awaiting Approval', tone: 'warning' },
  changes_requested: { label: 'Changes Requested', tone: 'accent' },
  approved: { label: 'Approved', tone: 'success' },
  scheduled: { label: 'Scheduled', tone: 'info' },
  published: { label: 'Published', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  archived: { label: 'Archived', tone: 'neutral' },
};
