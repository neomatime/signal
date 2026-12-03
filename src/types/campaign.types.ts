import type { ChannelId } from './channel.types';
import type { ContentType } from './content.types';

export type CampaignStatus = 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'archived';

export interface CampaignPlanItem {
  id: string;
  week: number;
  title: string;
  channel: ChannelId;
  type: ContentType;
  contentId: string | null;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  objective: string;
  audience: string;
  coverImage: string;
  startDate: string; // yyyy-MM-dd
  endDate: string;
  channels: ChannelId[];
  memberIds: string[];
  status: CampaignStatus;
  statusBeforePause: CampaignStatus | null;
  contentRequirements: string;
  plan: CampaignPlanItem[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
