import { resetDemoData } from '@/services';
import type { ContentInput } from '@/services';
import type { Content } from '@/types/content.types';

/** Fresh seeded stores for every service test. Runs entirely in memory. */
export async function freshDemo() {
  localStorage.clear();
  await resetDemoData();
}

export function contentInput(overrides: Partial<ContentInput> = {}): ContentInput {
  return {
    title: 'Test post',
    summary: '',
    type: 'social_post',
    channel: 'linkedin',
    body: 'A friendly update about our people and craft.',
    hashtags: [],
    assetIds: [],
    mediaKeys: [],
    thumbnail: null,
    campaignId: null,
    requiresApproval: false,
    sensitiveCategory: null,
    ...overrides,
  };
}

export function makeContent(overrides: Partial<Content> = {}): Content {
  const now = new Date().toISOString();
  return {
    id: 'ct_test',
    ...contentInput(),
    createdBy: 'u_avery',
    createdAt: now,
    updatedAt: now,
    status: 'draft',
    statusBeforeArchive: null,
    version: 1,
    approvals: [],
    publishedAt: null,
    failureReason: null,
    source: 'manual',
    ...overrides,
  } as Content;
}

export const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
