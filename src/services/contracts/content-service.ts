import type { MandatoryCategory } from '@/types/agent.types';
import type { BrandAsset, Content, ContentSource, ContentTemplate } from '@/types/content.types';

export interface ContentInput {
  title: string;
  summary: string;
  type: Content['type'];
  channel: Content['channel'];
  body: string;
  hashtags: string[];
  assetIds: string[];
  mediaKeys: string[];
  thumbnail: string | null;
  campaignId: string | null;
  requiresApproval: boolean;
  sensitiveCategory: MandatoryCategory | null;
}

/** Contract a real content API would satisfy. */
export interface ContentService {
  create(input: ContentInput, source?: ContentSource): Content;
  update(id: string, input: Partial<ContentInput>): { content: Content; approvalInvalidated: boolean };
  submitForApproval(id: string): Content;
  approve(id: string, note?: string): Content;
  requestChanges(id: string, note: string): Content;
  publishNow(id: string): Promise<Content>;
  duplicate(id: string): Content;
  archive(id: string): Content;
  restore(id: string): Content;
  remove(id: string): void;
  saveTemplate(t: Omit<ContentTemplate, 'createdAt' | 'updatedAt' | 'id'> & { id?: string }): ContentTemplate;
  removeTemplate(id: string): void;
  saveAsset(a: Omit<BrandAsset, 'createdAt' | 'updatedAt' | 'createdBy' | 'id'> & { id?: string }): BrandAsset;
  removeAsset(id: string): Promise<void>;
}
