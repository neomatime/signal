import { describe, expect, it } from 'vitest';
import { detectSensitiveCategory, isSubstantiveChange, needsApproval, publishEligibility } from '@/lib/approval';
import { makeContent } from './helpers';

const noGlobalApproval = { publishing: { approvalRequired: false } } as never;
const globalApproval = { publishing: { approvalRequired: true } } as never;

describe('mandatory categories', () => {
  it.each([
    ['Q3 results show record revenue', 'financial'],
    ['500 days without a lost-time injury', 'safety'],
    ['Our response to the court settlement', 'legal'],
    ['Emergency evacuation drill update', 'crisis'],
    ['Embargoed until Monday', 'confidential'],
    ['We are now carbon-neutral', 'environmental_claim'],
    ['1,200 jobs created in the region', 'community_claim'],
  ])('flags "%s" as %s', (text, category) => {
    expect(detectSensitiveCategory(text)).toBe(category);
  });

  it('leaves ordinary content unflagged', () => {
    expect(detectSensitiveCategory('Meet the team behind our new workshop')).toBeNull();
  });
});

describe('approval rules', () => {
  it('requires approval for sensitive content even when the workspace does not', () => {
    expect(needsApproval({ requiresApproval: false, sensitiveCategory: 'financial' }, noGlobalApproval)).toBe(true);
  });

  it('follows the workspace default otherwise', () => {
    expect(needsApproval({ requiresApproval: false, sensitiveCategory: null }, noGlobalApproval)).toBe(false);
    expect(needsApproval({ requiresApproval: false, sensitiveCategory: null }, globalApproval)).toBe(true);
  });

  it('blocks publishing without approval for the current version', () => {
    const c = makeContent({ status: 'approved', version: 2, approvals: [{ id: 'a', version: 1, decision: 'approved', requestedBy: 'u', requestedAt: '', decidedBy: 'u', decidedAt: '', note: '' }] });
    expect(publishEligibility(c, globalApproval).ok).toBe(false);
    const approved = makeContent({ ...c, version: 1 });
    expect(publishEligibility(approved, globalApproval).ok).toBe(true);
  });

  it('never publishes archived or already-published content', () => {
    expect(publishEligibility(makeContent({ status: 'archived' }), noGlobalApproval).ok).toBe(false);
    expect(publishEligibility(makeContent({ status: 'published' }), noGlobalApproval).ok).toBe(false);
  });

  it('treats body edits as substantive but campaign links as not', () => {
    const c = makeContent();
    expect(isSubstantiveChange(c, { body: 'New copy' })).toBe(true);
    expect(isSubstantiveChange(c, { campaignId: 'cp_1' })).toBe(false);
  });
});
