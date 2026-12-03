import type { Campaign } from '@/types/campaign.types';
import type { ChannelId } from '@/types/channel.types';
import type { ApprovalRecord, Content, ContentStatus, ContentType } from '@/types/content.types';
import type { PublishingSchedule } from '@/types/calendar.types';
import type { MandatoryCategory } from '@/types/agent.types';
import type { SeedContext } from './context';

const IMG = (n: string) => `/images/content/${n}.webp`;
export const IMAGE_POOL = [
  'haul-trucks-pair', 'dark-steel', 'quarry-plain', 'excavator-site', 'desert-dunes', 'misty-valley', 'steel-curves',
  'sunset-road', 'sand-ridge', 'dusk-mountains', 'truck-dusk', 'architecture-curve', 'red-canyon', 'mountain-dawn',
  'haul-truck', 'steel-diagonal', 'blue-ridge', 'peach-dunes', 'mist-blue', 'clay-folds',
].map(IMG);

const HISTORICAL_TITLES = [
  'Autonomous haulage: lessons from the pit', 'Inside our remote operations centre', 'Five metrics that matter on site',
  'Meet the engineers behind fleet insight', 'Predictive maintenance in practice', 'Why data quality starts at the face',
  'Safety moments: listening first', 'From pilot to production in 90 days', 'What operators asked us this month',
  'Skills for the next decade of mining', 'Water stewardship on site', 'A day with our field team', 'Partner spotlight',
  'Reducing idle time across the fleet', 'Monthly insights: what we learned', 'Digital twins without the jargon',
  'How we test before we deploy', 'Building trust with host communities', 'Event recap: industry indaba', 'Ask an engineer',
];

const BODY = (title: string) =>
  `${title}.\n\nAt HIMARK we work alongside operators to make mining safer, smarter and more productive. This piece shares practical lessons from the field and what they mean for teams on site.\n\nRead more and tell us what you are seeing in your operation.`;

function channelFor(r: number): ChannelId {
  if (r < 0.45) return 'linkedin';
  if (r < 0.73) return 'instagram';
  if (r < 0.87) return 'x';
  if (r < 0.95) return 'blog';
  return 'newsletter';
}

const TYPE_FOR: Record<ChannelId, ContentType> = {
  linkedin: 'social_post', instagram: 'social_graphic', x: 'social_post', youtube: 'social_post', facebook: 'social_post', blog: 'blog_article', newsletter: 'newsletter',
};

function approval(ctx: SeedContext, version: number, decision: ApprovalRecord['decision'], hoursAgo: number, decidedBy: string | null, note = ''): ApprovalRecord {
  return {
    id: `ap_${Math.round(ctx.rand() * 1e9).toString(36)}`,
    version,
    decision,
    requestedBy: 'u_avery',
    requestedAt: ctx.ago(hoursAgo + 2),
    decidedBy,
    decidedAt: decidedBy ? ctx.ago(hoursAgo) : null,
    note,
  };
}

export interface ContentSeed {
  contents: Content[];
  schedules: PublishingSchedule[];
}

export function seedContent(ctx: SeedContext, campaigns: Campaign[]): ContentSeed {
  const contents: Content[] = [];
  const schedules: PublishingSchedule[] = [];

  const make = (p: Partial<Content> & Pick<Content, 'id' | 'title' | 'channel' | 'status'>): Content => ({
    summary: '',
    type: TYPE_FOR[p.channel],
    body: BODY(p.title),
    hashtags: ['#Mining', '#HIMARK'],
    assetIds: [],
    mediaKeys: [],
    thumbnail: IMAGE_POOL[contents.length % IMAGE_POOL.length],
    campaignId: null,
    createdBy: 'u_avery',
    createdAt: ctx.ago(72),
    updatedAt: ctx.ago(24),
    statusBeforeArchive: null,
    requiresApproval: true,
    sensitiveCategory: null,
    version: 1,
    approvals: [],
    publishedAt: null,
    failureReason: null,
    source: 'manual',
    ...p,
  });

  const schedule = (content: Content, offset: number, time: string, status: PublishingSchedule['status'] = 'scheduled') => {
    const iso = ctx.at(offset, time);
    schedules.push({ id: `sch_${content.id}`, contentId: content.id, channel: content.channel, scheduledAt: iso, status, createdBy: content.createdBy, createdAt: ctx.ago(30), updatedAt: ctx.ago(20) });
    return iso;
  };

  // ---- Historical published content (deterministic) ----
  for (let i = 0; i < 146; i++) {
    const dayOffset = -Math.floor(4 + (i / 146) * 116 + ctx.rand() * 2);
    const channel = channelFor(ctx.rand());
    const publishedAt = ctx.at(dayOffset, ['08:30', '10:00', '12:15', '14:00', '16:30'][i % 5]);
    const publishedDay = ctx.day(dayOffset);
    const campaign = campaigns.find((c) => c.status !== 'draft' && c.startDate <= publishedDay && c.endDate >= publishedDay && c.channels.includes(channel));
    const title = HISTORICAL_TITLES[i % HISTORICAL_TITLES.length] + (i >= HISTORICAL_TITLES.length ? ` (${Math.floor(i / HISTORICAL_TITLES.length) + 1})` : '');
    const created = new Date(new Date(publishedAt).getTime() - 3 * 86400000).toISOString();
    const v = 1;
    contents.push(
      make({
        id: `ct_h${i}`,
        title,
        summary: 'Published insight from the field.',
        channel,
        status: 'published',
        campaignId: campaign?.id ?? null,
        createdBy: i % 3 === 0 ? 'u_taylor' : 'u_avery',
        createdAt: created,
        updatedAt: publishedAt,
        publishedAt,
        approvals: [{ id: `ap_h${i}`, version: v, decision: 'approved', requestedBy: 'u_avery', requestedAt: created, decidedBy: 'u_jordan', decidedAt: created, note: '' }],
      }),
    );
  }

  // ---- Featured records from the approved designs ----
  const featured: Content[] = [
    make({ id: 'ct_smarter_tomorrow', title: 'Building a Smarter Tomorrow', summary: 'Innovation in mining technology.', channel: 'linkedin', status: 'published', thumbnail: IMG('haul-trucks-pair'), campaignId: 'c_innovation', publishedAt: ctx.at(-1, '10:00'), updatedAt: ctx.at(-1, '10:00'), approvals: [approval(ctx, 1, 'approved', 40, 'u_jordan')], hashtags: ['#MiningInnovation', '#HIMARK', '#FutureOfMining'] }),
    make({ id: 'ct_industry_insight', title: 'Industry Insight: Smarter haul cycles', summary: 'Data from 12 months of haul-cycle analysis.', channel: 'linkedin', status: 'published', thumbnail: IMG('haul-truck'), campaignId: 'c_innovation', publishedAt: ctx.at(-1, '08:30'), approvals: [approval(ctx, 1, 'approved', 50, 'u_jordan')] }),
    make({ id: 'ct_future_mining', title: 'The Future of Mining', summary: 'Insights and opportunities.', channel: 'blog', type: 'blog_article', status: 'scheduled', thumbnail: IMG('dark-steel'), campaignId: 'c_thought', approvals: [approval(ctx, 1, 'approved', 20, 'u_jordan')] }),
    make({ id: 'ct_opex', title: 'Operational Excellence', summary: 'Driving performance together.', channel: 'linkedin', status: 'draft', thumbnail: IMG('quarry-plain'), campaignId: 'c_opex', updatedAt: ctx.ago(30) }),
    make({ id: 'ct_look_again', title: 'LOOK AGAIN', summary: 'Our brand campaign.', channel: 'instagram', type: 'campaign_copy', status: 'draft', thumbnail: IMG('excavator-site'), campaignId: 'c_look_again', updatedAt: ctx.ago(50), hashtags: ['#LookAgain', '#HIMARK'] }),
    make({ id: 'ct_behind_scenes', title: 'Behind the Scenes', summary: 'A morning shift at the remote operations centre.', channel: 'instagram', status: 'scheduled', thumbnail: IMG('truck-dusk'), campaignId: 'c_look_again', approvals: [approval(ctx, 1, 'approved', 26, 'u_jordan')] }),
    make({ id: 'ct_blog_article', title: 'Blog Article: Data at the face', summary: 'Why data quality starts where the ore does.', channel: 'blog', status: 'scheduled', thumbnail: IMG('steel-diagonal'), campaignId: 'c_innovation', approvals: [approval(ctx, 1, 'approved', 22, 'u_jordan')] }),
    make({ id: 'ct_q1_product', title: 'Q1 Product Update', summary: 'What is new in fleet insight this quarter.', channel: 'linkedin', status: 'scheduled', thumbnail: IMG('architecture-curve'), campaignId: 'c_q1_brand', approvals: [approval(ctx, 1, 'approved', 18, 'u_jordan')] }),
    make({ id: 'ct_team_highlight', title: 'Team Highlight', summary: 'Meet our maintenance planners.', channel: 'instagram', status: 'scheduled', thumbnail: IMG('mist-blue'), campaignId: 'c_look_again', approvals: [approval(ctx, 1, 'approved', 16, 'u_jordan')] }),
    make({ id: 'ct_thought_leadership', title: 'Thought Leadership', summary: 'The operator of 2030.', channel: 'linkedin', status: 'scheduled', thumbnail: IMG('sand-ridge'), campaignId: 'c_thought', approvals: [approval(ctx, 1, 'approved', 14, 'u_jordan')] }),
    make({ id: 'ct_brand_comms', title: 'The Future of Brand Communications', summary: 'How industrial brands earn attention.', channel: 'linkedin', status: 'scheduled', thumbnail: IMG('red-canyon'), campaignId: 'c_thought', approvals: [approval(ctx, 1, 'approved', 12, 'u_jordan')] }),
    make({ id: 'ct_campaign_launch', title: 'Campaign Launch', summary: 'LOOK AGAIN goes live across channels.', channel: 'x', status: 'scheduled', thumbnail: IMG('haul-truck'), campaignId: 'c_look_again', approvals: [approval(ctx, 1, 'approved', 10, 'u_jordan')] }),
    make({ id: 'ct_event_recap', title: 'Event Recap', summary: 'Highlights from the mining innovation summit.', channel: 'instagram', status: 'scheduled', thumbnail: IMG('dusk-mountains'), campaignId: 'c_q1_brand', approvals: [approval(ctx, 1, 'approved', 9, 'u_jordan')] }),
    make({ id: 'ct_monthly_insights', title: 'Monthly Insights: Marketing Trends', summary: 'The month in numbers.', channel: 'newsletter', type: 'newsletter', status: 'scheduled', thumbnail: IMG('mountain-dawn'), campaignId: 'c_opex', approvals: [approval(ctx, 1, 'approved', 8, 'u_jordan')] }),
    make({ id: 'ct_monthly_update', title: 'Monthly Update', summary: 'Progress across our operations.', channel: 'linkedin', status: 'approved', thumbnail: IMG('blue-ridge'), campaignId: 'c_opex', approvals: [approval(ctx, 1, 'approved', 6, 'u_jordan')] }),
    make({ id: 'ct_product_feature', title: 'Product Feature Highlight', summary: 'Shift handover in two taps.', channel: 'linkedin', status: 'scheduled', thumbnail: IMG('steel-curves'), campaignId: 'c_q1_brand', approvals: [approval(ctx, 1, 'approved', 4, 'u_jordan')] }),
    make({ id: 'ct_q1_creative', title: 'Q1 Campaign Creative', summary: 'Hero visual and copy for Q1.', channel: 'instagram', type: 'social_graphic', status: 'awaiting_approval', thumbnail: IMG('desert-dunes'), campaignId: 'c_q1_brand', approvals: [approval(ctx, 1, 'pending', 3, null)] }),
    make({ id: 'ct_year_review', title: 'Year-in-Review Campaign', summary: 'A look back at the year’s milestones.', channel: 'newsletter', type: 'newsletter', status: 'draft', thumbnail: IMG('sunset-road'), campaignId: 'c_yir', updatedAt: ctx.ago(2) }),
    make({ id: 'ct_results', title: 'Half-year results highlights', summary: 'Key financial highlights for stakeholders.', channel: 'linkedin', type: 'announcement', status: 'awaiting_approval', thumbnail: IMG('steel-diagonal'), sensitiveCategory: 'financial' as MandatoryCategory, campaignId: 'c_growth', approvals: [approval(ctx, 1, 'pending', 5, null)] }),
    make({ id: 'ct_safety', title: 'Safety milestone at our Limpopo site', summary: 'Celebrating a safety milestone with the team.', channel: 'linkedin', type: 'announcement', status: 'awaiting_approval', thumbnail: IMG('quarry-plain'), sensitiveCategory: 'safety' as MandatoryCategory, approvals: [approval(ctx, 1, 'pending', 7, null)] }),
    make({ id: 'ct_community', title: 'Community water project update', summary: 'Progress on the borehole programme.', channel: 'instagram', status: 'changes_requested', thumbnail: IMG('clay-folds'), sensitiveCategory: 'community_claim' as MandatoryCategory, approvals: [approval(ctx, 1, 'changes_requested', 20, 'u_thandi', 'Please cite the verified number of households before publishing.')] }),
    make({ id: 'ct_webinar', title: 'Webinar reminder: fleet insight live', summary: 'Join our live product walkthrough.', channel: 'x', status: 'failed', thumbnail: IMG('misty-valley'), campaignId: 'c_q1_brand', failureReason: 'Simulated failure: the attached video exceeds the X media limit.', approvals: [approval(ctx, 1, 'approved', 30, 'u_jordan')] }),
    make({ id: 'ct_archived', title: 'Winter safety campaign teaser', summary: 'Archived after the campaign ended.', channel: 'instagram', status: 'archived', statusBeforeArchive: 'draft', thumbnail: IMG('peach-dunes'), updatedAt: ctx.ago(400) }),
  ];

  const schedulePlan: Record<string, [number, string]> = {
    ct_behind_scenes: [1, '12:00'],
    ct_blog_article: [6, '09:00'],
    ct_product_feature: [6, '14:00'],
    ct_q1_product: [8, '10:00'],
    ct_team_highlight: [12, '11:00'],
    ct_thought_leadership: [14, '10:00'],
    ct_brand_comms: [15, '14:00'],
    ct_campaign_launch: [20, '09:00'],
    ct_future_mining: [22, '10:00'],
    ct_event_recap: [22, '14:00'],
    ct_monthly_insights: [23, '09:00'],
  };
  for (const c of featured) {
    const plan = schedulePlan[c.id];
    if (plan) schedule(c, plan[0], plan[1]);
    if (c.id === 'ct_webinar') schedule(c, -2, '11:00', 'failed');
  }
  contents.push(...featured);
  return { contents, schedules };
}

export type { ContentStatus };
