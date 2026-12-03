import type { AnalyticsRecord, AudienceInsights } from '@/types/analytics.types';
import type { ChannelId } from '@/types/channel.types';
import type { Content } from '@/types/content.types';
import { dateKeyInZone } from '@/lib/format';
import type { SeedContext } from './context';

/** Simulated baseline reach and engagement rate per channel. Illustrative only. */
export const CHANNEL_BASELINE: Record<ChannelId, { reach: number; rate: number }> = {
  linkedin: { reach: 13500, rate: 0.052 },
  instagram: { reach: 10800, rate: 0.055 },
  x: { reach: 8600, rate: 0.032 },
  youtube: { reach: 9000, rate: 0.04 },
  facebook: { reach: 7000, rate: 0.035 },
  blog: { reach: 5200, rate: 0.026 },
  newsletter: { reach: 4300, rate: 0.041 },
};

export function simulateRecord(content: Content, tz: string, rand: () => number, growth = 1): AnalyticsRecord {
  const base = CHANNEL_BASELINE[content.channel];
  const reach = Math.round(base.reach * growth * (0.6 + rand() * 0.8));
  const engagements = Math.round(reach * base.rate * (0.8 + rand() * 0.4));
  return {
    id: `an_${content.id}`,
    contentId: content.id,
    campaignId: content.campaignId,
    channel: content.channel,
    publishedOn: dateKeyInZone(content.publishedAt ?? new Date().toISOString(), tz),
    reach,
    impressions: Math.round(reach * (1.5 + rand() * 0.3)),
    engagements,
    followers: Math.round(reach * 0.004 * (0.7 + rand() * 0.6)),
    profileVisits: Math.round(reach * 0.012 * (0.7 + rand() * 0.6)),
  };
}

export function seedAnalytics(ctx: SeedContext, contents: Content[]): AnalyticsRecord[] {
  return contents
    .filter((c) => c.status === 'published' && c.publishedAt)
    .map((c) => {
      const ageDays = (ctx.now.getTime() - new Date(c.publishedAt!).getTime()) / 86400000;
      const growth = 0.72 + Math.max(0, 1 - ageDays / 125) * 0.6; // reach trends upward over time
      return simulateRecord(c, ctx.tz, ctx.rand, growth);
    });
}

export function seedAudience(): AudienceInsights {
  return {
    keyMarketsShare: 0.68,
    geography: [
      { region: 'Gauteng', share: 0.34 },
      { region: 'Western Cape', share: 0.14 },
      { region: 'Limpopo & North West', share: 0.11 },
      { region: 'KwaZulu-Natal', share: 0.09 },
      { region: 'Rest of Africa', share: 0.17 },
      { region: 'International', share: 0.15 },
    ],
    newAudienceShare: 0.32,
    primaryAgeRange: '25–44',
    ageRanges: [
      { range: '18–24', share: 0.09 },
      { range: '25–34', share: 0.31 },
      { range: '35–44', share: 0.29 },
      { range: '45–54', share: 0.19 },
      { range: '55+', share: 0.12 },
    ],
    gender: [
      { label: 'Male', share: 0.62 },
      { label: 'Female', share: 0.38 },
    ],
    uniqueAudienceFactor: 0.78,
  };
}
