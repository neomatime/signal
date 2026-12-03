import { assertCan } from '@/lib/permissions/effective-role';
import { sleep, uid } from '@/lib/utils';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import type { Campaign, CampaignPlanItem } from '@/types/campaign.types';
import type { ContentType } from '@/types/content.types';
import type { CampaignService } from '../contracts/campaign-service';
import { LATENCY, ServiceError, actorId, log, notify, workspace } from './context';

const find = (id: string) => {
  const c = useCampaignStore.getState().campaigns.find((x) => x.id === id);
  if (!c) throw new ServiceError('Campaign not found.');
  return c;
};

const TYPE_FOR_CHANNEL: Record<string, ContentType> = { blog: 'blog_article', newsletter: 'newsletter', instagram: 'social_graphic' };

export const campaignService: CampaignService = {
  create(input) {
    assertCan('campaigns.manage', 'Your role cannot create campaigns.');
    if (input.endDate < input.startDate) throw new ServiceError('The end date must be after the start date.');
    const now = new Date().toISOString();
    const campaign: Campaign = { ...input, id: uid('c'), statusBeforePause: null, createdBy: actorId(), createdAt: now, updatedAt: now };
    useCampaignStore.getState().upsertCampaign(campaign);
    log({ kind: 'campaign_created', title: `Campaign created: ${campaign.name}`, detail: campaign.status, entityType: 'campaign', entityId: campaign.id, actorId: actorId() });
    return campaign;
  },

  update(id, input) {
    assertCan('campaigns.manage', 'Your role cannot edit campaigns.');
    const next = { ...find(id), ...input, updatedAt: new Date().toISOString() };
    if (next.endDate < next.startDate) throw new ServiceError('The end date must be after the start date.');
    useCampaignStore.getState().upsertCampaign(next);
    log({ kind: 'campaign_updated', title: `Campaign updated: ${next.name}`, detail: 'Details saved', entityType: 'campaign', entityId: id, actorId: actorId() });
    return next;
  },

  duplicate(id) {
    const c = find(id);
    return this.create({ ...c, name: `${c.name} (copy)`, status: 'draft', plan: c.plan.map((p) => ({ ...p, id: uid('pl'), contentId: null })) });
  },

  setStatus(id, action) {
    assertCan('campaigns.manage', 'Your role cannot change campaign status.');
    const c = find(id);
    let status = c.status;
    let statusBeforePause = c.statusBeforePause;
    if (action === 'pause') {
      if (!['active', 'scheduled'].includes(c.status)) throw new ServiceError('Only active or scheduled campaigns can be paused.');
      statusBeforePause = c.status;
      status = 'paused';
    } else if (action === 'resume') {
      if (c.status !== 'paused') throw new ServiceError('Only paused campaigns can be resumed.');
      status = statusBeforePause ?? 'active';
      statusBeforePause = null;
    } else if (action === 'complete') status = 'completed';
    else if (action === 'archive') status = 'archived';
    else if (action === 'activate') status = 'active';
    const next = { ...c, status, statusBeforePause, updatedAt: new Date().toISOString() };
    useCampaignStore.getState().upsertCampaign(next);
    log({ kind: 'campaign_status', title: `Campaign ${status}: ${c.name}`, detail: `Status changed from ${c.status}`, entityType: 'campaign', entityId: id, actorId: actorId() });
    notify({ kind: 'campaign', title: 'Campaign updated', body: `${c.name} is now ${status}.`, href: `/campaigns/${id}`, clearable: true });
    return next;
  },

  remove(id) {
    assertCan('campaigns.delete', 'Your role cannot delete campaigns.');
    const c = find(id);
    const linked = useContentStore.getState().contents.filter((x) => x.campaignId === id);
    linked.forEach((x) => {
      useContentStore.getState().patchContent(x.id, { campaignId: null });
      useAnalyticsStore.getState().patchCampaignForContent(x.id, null);
    });
    useCampaignStore.getState().removeCampaign(id);
    log({ kind: 'campaign_deleted', title: `Campaign deleted: ${c.name}`, detail: `${linked.length} content item(s) kept and unlinked`, entityType: 'campaign', entityId: null, actorId: actorId() });
    return { detachedContent: linked.length };
  },

  attachContent(contentId, campaignId) {
    assertCan('content.edit');
    useContentStore.getState().patchContent(contentId, { campaignId, updatedAt: new Date().toISOString() });
    useAnalyticsStore.getState().patchCampaignForContent(contentId, campaignId);
  },

  async generatePlan({ name, channels, startDate, endDate }) {
    if (channels.length === 0) throw new ServiceError('Choose at least one channel to plan content for.');
    await sleep(LATENCY.ai);
    const weeks = Math.max(1, Math.min(8, Math.ceil((Date.parse(endDate) - Date.parse(startDate)) / (7 * 86400000))));
    const themes = workspace().brand.themes;
    const angles = ['Launch announcement', 'Proof point from the field', 'Behind the scenes', 'Expert point of view', 'Customer story', 'Myth vs reality', 'Ask the engineer', 'Recap and next steps'];
    const items: CampaignPlanItem[] = [];
    for (let w = 1; w <= weeks; w++) {
      const channel = channels[(w - 1) % channels.length];
      const theme = themes.length ? ` — ${themes[(w - 1) % themes.length]}` : '';
      items.push({ id: uid('pl'), week: w, title: `${angles[(w - 1) % angles.length]}: ${name}${w > 1 ? theme : ''}`, channel, type: TYPE_FOR_CHANNEL[channel] ?? 'social_post', contentId: null });
    }
    return items;
  },
};
