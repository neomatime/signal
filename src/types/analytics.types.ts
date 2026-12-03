import type { ChannelId } from './channel.types';

/** One simulated performance record per published content item. Totals accrue over the days after publishing. */
export interface AnalyticsRecord {
  id: string;
  contentId: string;
  campaignId: string | null;
  channel: ChannelId;
  publishedOn: string; // yyyy-MM-dd
  reach: number;
  impressions: number;
  engagements: number;
  followers: number;
  profileVisits: number;
}

export interface AudienceInsights {
  keyMarketsShare: number | null;
  geography: { region: string; share: number }[];
  newAudienceShare: number | null;
  primaryAgeRange: string | null;
  ageRanges: { range: string; share: number }[];
  gender: { label: string; share: number }[] | null;
  /** Estimated share of summed reach that is a unique audience (simulated deduplication). */
  uniqueAudienceFactor: number;
}

export type ReportingPeriod = '7d' | '30d' | '90d' | '12m';
export type MetricKey = 'reach' | 'impressions' | 'engagements' | 'followers' | 'published';
