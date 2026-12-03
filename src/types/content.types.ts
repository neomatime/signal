import type { ChannelId } from './channel.types';
import type { MandatoryCategory } from './agent.types';

export type ContentType = 'social_post' | 'blog_article' | 'newsletter' | 'social_graphic' | 'campaign_copy' | 'announcement';

export type ContentStatus =
  | 'draft'
  | 'awaiting_approval'
  | 'changes_requested'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'failed'
  | 'archived';

export type ContentSource = 'manual' | 'ai_assistant' | 'agent';

export interface ApprovalRecord {
  id: string;
  version: number;
  decision: 'pending' | 'approved' | 'changes_requested';
  requestedBy: string;
  requestedAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  note: string;
}

export interface Content {
  id: string;
  title: string;
  summary: string;
  type: ContentType;
  channel: ChannelId;
  body: string;
  hashtags: string[];
  assetIds: string[];
  mediaKeys: string[]; // IndexedDB keys of uploaded media
  thumbnail: string | null;
  campaignId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  status: ContentStatus;
  statusBeforeArchive: ContentStatus | null;
  requiresApproval: boolean;
  sensitiveCategory: MandatoryCategory | null;
  version: number;
  approvals: ApprovalRecord[];
  publishedAt: string | null;
  failureReason: string | null;
  source: ContentSource;
}

export interface ContentTemplate {
  id: string;
  name: string;
  description: string;
  type: ContentType;
  channel: ChannelId;
  body: string;
  hashtags: string[];
  createdAt: string;
  updatedAt: string;
}

export type BrandAssetCategory =
  | 'logo'
  | 'photography'
  | 'video'
  | 'guidelines'
  | 'template'
  | 'graphic'
  | 'colour'
  | 'tone'
  | 'messaging';

export interface BrandAsset {
  id: string;
  name: string;
  category: BrandAssetCategory;
  description: string;
  url: string | null; // static URL for seeded assets
  mediaKey: string | null; // IndexedDB key for uploaded files
  mimeType: string | null;
  value: string | null; // colour hex, tone or messaging text
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
