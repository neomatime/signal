import type { Campaign, CampaignPlanItem, CampaignStatus } from '@/types/campaign.types';

export type CampaignInput = Pick<Campaign, 'name' | 'description' | 'objective' | 'audience' | 'coverImage' | 'startDate' | 'endDate' | 'channels' | 'memberIds' | 'contentRequirements' | 'plan'> & { status: CampaignStatus };

export interface CampaignService {
  create(input: CampaignInput): Campaign;
  update(id: string, input: Partial<CampaignInput>): Campaign;
  duplicate(id: string): Campaign;
  setStatus(id: string, action: 'pause' | 'resume' | 'complete' | 'archive' | 'activate'): Campaign;
  remove(id: string): { detachedContent: number };
  attachContent(contentId: string, campaignId: string | null): void;
  generatePlan(input: Pick<Campaign, 'name' | 'objective' | 'channels' | 'startDate' | 'endDate' | 'contentRequirements'>): Promise<CampaignPlanItem[]>;
}
