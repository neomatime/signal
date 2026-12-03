import { CHANNELS } from '@/config/channels.config';
import { MANDATORY_CATEGORIES, detectSensitiveCategory, isApprovedForCurrentVersion } from '@/lib/approval';
import { byChannel, periodRanges, totalsFor } from '@/lib/analytics';
import { dateKeyInZone, formatCompact, formatPercent, zonedToIso } from '@/lib/format';
import { assertCan } from '@/lib/permissions/effective-role';
import { sleep, uid } from '@/lib/utils';
import { useAgentStore } from '@/stores/agent-store';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCampaignStore } from '@/stores/campaign-store';
import { useContentStore } from '@/stores/content-store';
import type { AgentMessage, AutomationExecution, ExecutionStep, GeneratedDraft } from '@/types/agent.types';
import type { ChannelId } from '@/types/channel.types';
import type { Content, ContentType } from '@/types/content.types';
import type { AgentService } from '../contracts/agent-service';
import { LATENCY, ServiceError, actorId, log, notify, tz, workspace } from './context';
import { contentService } from './mock-content.service';
import { integrationService } from './mock-integration.service';
import { simulatePublish } from './mock-publishing.service';
import { schedulingService } from './mock-scheduling.service';

/**
 * Simulated SIGNAL AI. Output is deterministic and template-based, shaped by the
 * brand guidelines and agent settings. No external AI service is called.
 */

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Remove restricted terminology configured in brand preferences. */
export function applyGuardrails(text: string): string {
  let out = text;
  for (const term of workspace().brand.restrictedTerms) {
    if (!term.trim()) continue;
    out = out.replace(new RegExp(escapeRegExp(term), 'gi'), '').replace(/[ \t]{2,}/g, ' ');
  }
  return out.trim();
}

const PRESETS: Record<string, { type: ContentType; channel: ChannelId; angle: string }> = {
  'LinkedIn Post': { type: 'social_post', channel: 'linkedin', angle: 'post' },
  'Industry Insight': { type: 'social_post', channel: 'linkedin', angle: 'insight' },
  'Product Update': { type: 'social_post', channel: 'linkedin', angle: 'product' },
  'Thought Leadership': { type: 'blog_article', channel: 'blog', angle: 'thought' },
  'Campaign Idea': { type: 'campaign_copy', channel: 'instagram', angle: 'campaign' },
};

function topicFrom(prompt: string): string {
  const cleaned = prompt
    .replace(/^(please )?(write|create|draft|make|generate|plan)( me)?( a| an)?( linkedin| instagram| x)?( post| article| caption| campaign)?( about| on| for)?/i, '')
    .trim();
  return cleaned.length > 3 ? cleaned.replace(/[.?!]+$/, '') : (workspace().brand.themes[0] ?? 'Mining innovation');
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function compose(topic: string, angle: string, channel: ChannelId): { title: string; body: string; hashtags: string[] } {
  const brand = workspace().brand;
  const voice = brand.applyGuidelines ? brand.voice.toLowerCase() : 'neutral';
  const t = cap(topic);
  const closing = voice.includes('formal') || voice.includes('authoritative') ? 'We welcome your perspective.' : 'What are you seeing on your sites? Tell us below.';
  const bodies: Record<string, string> = {
    post: `${t} is changing how mining teams work.\n\nOn our sites, the biggest gains come from small, practical improvements: clearer data at shift handover, fewer surprises in maintenance and faster decisions at the face.\n\n${closing}`,
    insight: `Industry insight: ${topic}.\n\nThree things we are seeing across Southern African operations:\n1. Data is only useful when crews trust it.\n2. Pilots succeed when operators help design them.\n3. Safety and productivity improve together, not as a trade-off.\n\n${closing}`,
    product: `New from HIMARK: ${topic}.\n\nThe problem: operators told us that shift handovers lose critical context.\nWhat changes: a single view of fleet status, ready in two taps.\n\nAsk us for a walkthrough.`,
    thought: `# ${t}\n\n## The shift\nMining is entering a decade where data, people and machines must work as one system.\n\n## What it means for operators\nLeaders who invest in skills alongside technology will see the most durable results.\n\n## Where we go next\nWe will keep sharing what we learn from the field — openly and with evidence.`,
    campaign: `LOOK AGAIN — ${topic}.\n\nA campaign idea in three beats:\n• See it: real people, real sites.\n• Understand it: one proof point per post.\n• Join it: invite talent and partners to look again.\n\nSuggested hero line: "Mining, seen differently."`,
  };
  const body = applyGuardrails(bodies[angle] ?? bodies.post);
  const limit = CHANNELS[channel].captionLimit;
  const tag = t.replace(/[^a-z0-9]/gi, '').slice(0, 24) || 'Innovation';
  return {
    title: t.length > 70 ? `${t.slice(0, 67)}…` : t,
    body: body.length > limit ? `${body.slice(0, limit - 1)}…` : body,
    hashtags: ['#HIMARK', '#Mining', `#${tag}`],
  };
}

function analysePerformance(): string {
  const today = dateKeyInZone(new Date(), tz());
  const { current, previous } = periodRanges('30d', today);
  const records = useAnalyticsStore.getState().records;
  const cur = totalsFor(records, current);
  const prev = totalsFor(records, previous);
  const top = byChannel(records, current)[0];
  const change = prev.reach ? ((cur.reach - prev.reach) / prev.reach) * 100 : 0;
  return [
    'Here is a summary of the last 30 days, calculated from SIGNAL’s simulated analytics records:',
    '',
    `• Reach: ${formatCompact(cur.reach)} (${change >= 0 ? '+' : '−'}${Math.abs(change).toFixed(1)}% vs. previous 30 days)`,
    `• Engagement rate: ${formatPercent(cur.engagementRate)} across ${cur.published} published items`,
    top ? `• Strongest channel: ${CHANNELS[top.channel].label} with ${formatCompact(top.reach)} summed reach` : '• No channel data in this period',
    '',
    'Recommendation: keep LinkedIn as the lead channel and test one additional insight post per week. These are prototype estimates, not verified measurements.',
  ].join('\n');
}

function nextWindowSlots(count: number): string[] {
  const s = useAgentStore.getState().settings;
  const zone = tz();
  const slots: string[] = [];
  let offset = 1;
  while (slots.length < count && offset < 40) {
    const key = dateKeyInZone(new Date(Date.now() + offset * 86400000), zone);
    const dow = new Date(`${key}T12:00:00Z`).getUTCDay();
    if (dow !== 0 && dow !== 6) slots.push(zonedToIso(key, s.windowStart, zone));
    offset += 1;
  }
  return slots;
}

type Topic = { title: string; theme: string; campaignId: string | null; channel: ChannelId; sensitive: boolean };

export const agentService: AgentService = {
  async generateDraft(prompt, preset) {
    if (!prompt.trim() && !preset) throw new ServiceError('Tell SIGNAL what you would like to create.');
    await sleep(LATENCY.ai);
    const cfg = PRESETS[preset ?? ''] ?? { type: 'social_post' as ContentType, channel: 'linkedin' as ChannelId, angle: 'post' };
    const topic = prompt.trim() ? topicFrom(prompt) : `${preset} on ${(workspace().brand.themes[0] ?? 'our work').toLowerCase()}`;
    const { title, body, hashtags } = compose(topic, cfg.angle, cfg.channel);
    return { title, body, hashtags, type: cfg.type, channel: cfg.channel };
  },

  async rewrite(text, style) {
    if (!text.trim()) throw new ServiceError('There is no text to rewrite yet.');
    await sleep(LATENCY.ai);
    const sentences = text.split(/(?<=[.!?])\s+/);
    let out = text;
    if (style === 'shorter') out = sentences.slice(0, Math.max(2, Math.ceil(sentences.length / 2))).join(' ');
    if (style === 'clearer') out = text.replace(/\b(utilise|leverage)\b/gi, 'use').replace(/\bin order to\b/gi, 'to').replace(/[ \t]{2,}/g, ' ');
    if (style === 'more_formal') out = text.replace(/\bwe're\b/gi, 'we are').replace(/\bdon't\b/gi, 'do not').replace(/Tell us below\./g, 'We welcome your perspective.');
    if (style === 'on_brand') {
      const brand = workspace().brand;
      out = brand.applyGuidelines ? `${text.trim()}\n\nGrounded in evidence, written for the people who run our sites.` : text;
    }
    return applyGuardrails(out);
  },

  async ask(prompt, intent) {
    const store = useAgentStore.getState();
    store.addMessage({ id: uid('msg'), role: 'user', text: prompt, intent, createdAt: new Date().toISOString(), draft: null, savedContentId: null });
    await sleep(LATENCY.ai);
    const settings = useAgentStore.getState().settings;
    const topic = topicFrom(prompt);
    const prohibited = settings.prohibitedTopics.find((t) => t.trim() && prompt.toLowerCase().includes(t.toLowerCase()));
    let text: string;
    let draft: GeneratedDraft | null = null;
    if (prohibited) {
      text = `I can’t create content about “${prohibited}” — it is on your prohibited topics list in Agent Settings. Try a different angle, or update the list if this has changed.`;
    } else if (intent === 'analyse_performance') {
      text = analysePerformance();
    } else if (intent === 'plan_campaign') {
      const channels = settings.channels.length ? settings.channels : (['linkedin'] as ChannelId[]);
      const weeks = ['Launch', 'Proof point', 'Behind the scenes', 'Expert view'];
      text = `Here is a four-week plan for “${cap(topic)}”, aligned to your themes (${settings.themes.slice(0, 2).join(', ') || 'none set'}):\n\n${weeks
        .map((w, i) => `Week ${i + 1} — ${w} · ${CHANNELS[channels[i % channels.length]].label}`)
        .join('\n')}\n\nI’ve drafted the launch post below. Save it to Content Studio to edit it, or create the campaign in Campaigns.`;
      draft = { ...compose(topic, 'campaign', 'linkedin'), type: 'campaign_copy', channel: 'linkedin' };
    } else if (intent === 'generate_ideas') {
      const themes = settings.themes.length ? settings.themes : ['Mining innovation', 'Operational excellence', 'People & skills'];
      const hooks = ['a day-in-the-life story', 'one surprising, verified number', 'an engineer answers your questions'];
      text = `Five ideas for “${cap(topic)}”:\n\n${themes
        .slice(0, 3)
        .map((t, i) => `${i + 1}. ${t}: ${hooks[i]}`)
        .join('\n')}\n4. Myth vs reality: what modern mining actually looks like\n5. Partner spotlight with a verified outcome\n\nI’ve drafted the first idea as a LinkedIn post.`;
      draft = { ...compose(themes[0], 'insight', 'linkedin'), type: 'social_post', channel: 'linkedin' };
    } else {
      const c = compose(topic, 'post', 'linkedin');
      draft = { ...c, type: 'social_post', channel: 'linkedin' };
      const category = detectSensitiveCategory(`${c.title} ${c.body} ${prompt}`);
      text = `Here’s a draft in your ${workspace().brand.voice.toLowerCase()} voice.${category ? ` Note: this touches on “${MANDATORY_CATEGORIES[category].label}”, so it will need human approval before publishing.` : ''}`;
    }
    const reply: AgentMessage = { id: uid('msg'), role: 'assistant', text, intent, createdAt: new Date().toISOString(), draft, savedContentId: null };
    useAgentStore.getState().addMessage(reply);
    return reply;
  },

  saveDraft(messageId) {
    const msg = useAgentStore.getState().messages.find((m) => m.id === messageId);
    if (!msg?.draft) throw new ServiceError('This message has no draft to save.');
    if (msg.savedContentId) throw new ServiceError('This draft is already saved to Content Studio.');
    const d = msg.draft;
    const content = contentService.create(
      { title: d.title, summary: 'Generated with SIGNAL AI', type: d.type, channel: d.channel, body: d.body, hashtags: d.hashtags, assetIds: [], mediaKeys: [], thumbnail: '/images/content/sand-ridge.webp', campaignId: null, requiresApproval: false, sensitiveCategory: null },
      'ai_assistant',
    );
    useAgentStore.getState().patchMessage(messageId, { savedContentId: content.id });
    return content;
  },

  async runAutomation({ ruleId = null, onUpdate }) {
    assertCan('agent.run', 'Your role cannot run the AI agent.');
    const agent = useAgentStore.getState();
    if (agent.executions.some((e) => e.status === 'running' && Date.now() - Date.parse(e.startedAt) < 60_000)) throw new ServiceError('An automation is already running.');
    const settings = agent.settings;
    const rule = ruleId ? agent.rules.find((r) => r.id === ruleId) : null;
    const kind = rule?.kind;
    const pipeline: [string, string][] = [
      ['review', 'Review brand guidelines and objectives'],
      ['opportunities', 'Identify content opportunities'],
      ['generate', 'Generate content drafts'],
      ['validate', 'Validate content against configured restrictions'],
      ['approval', 'Identify content requiring approval'],
      ['schedule', 'Schedule eligible content'],
      ['publish', 'Simulate eligible publishing actions'],
      ['record', 'Record the execution results'],
    ];
    const STEPS: [string, string][] =
      kind === 'summary'
        ? [['summary', 'Summarise performance'], ['record', 'Record the execution results']]
        : kind === 'planning'
          ? [pipeline[0], pipeline[1], pipeline[7]]
          : pipeline;

    let exec: AutomationExecution = {
      id: uid('ex'), trigger: ruleId ? 'rule' : 'manual', ruleId, mode: settings.mode, startedAt: new Date().toISOString(), finishedAt: null, status: 'running',
      steps: STEPS.map(([key, label]) => ({ key, label, status: 'pending', detail: '' })),
      generatedContentIds: [], approvalContentIds: [], scheduledContentIds: [], publishedContentIds: [], blocked: [], summary: '',
    };
    const commit = (patch: Partial<AutomationExecution>) => {
      exec = { ...exec, ...patch };
      useAgentStore.getState().upsertExecution(exec);
      onUpdate?.(exec);
    };
    const setStep = (key: string, patch: Partial<ExecutionStep>) => commit({ steps: exec.steps.map((s) => (s.key === key ? { ...s, ...patch } : s)) });
    const step = async (key: string, work: () => Promise<Partial<ExecutionStep>> | Partial<ExecutionStep>) => {
      setStep(key, { status: 'running' });
      await sleep(420);
      try {
        const res = await work();
        setStep(key, { status: 'done', ...res });
      } catch (e) {
        setStep(key, { status: 'failed', detail: e instanceof Error ? e.message : 'Step failed' });
        throw e;
      }
    };
    commit({});

    try {
      const campaigns = useCampaignStore.getState().campaigns.filter((c) => c.status === 'active');
      let topics: Topic[] = [];

      if (kind === 'summary') {
        await step('summary', () => ({ detail: analysePerformance().split('\n')[2]?.replace('• ', '') ?? 'Summary ready' }));
      } else {
        await step('review', () => ({ detail: `Voice: ${settings.brandVoice} · ${settings.themes.length} themes · ${settings.prohibitedTopics.length} prohibited topics · ${workspace().brand.restrictedTerms.length} restricted terms` }));
        await step('opportunities', () => {
          const channels = settings.channels.length ? settings.channels : (['linkedin'] as ChannelId[]);
          topics = [
            { title: `${settings.themes[0] ?? 'Mining innovation'}: what operators asked us this week`, theme: settings.themes[0] ?? 'Innovation', campaignId: campaigns[0]?.id ?? null, channel: channels[0], sensitive: false },
            { title: `${campaigns[1]?.name ?? 'Our brand'}: a proof point from the field`, theme: settings.themes[1] ?? 'Operations', campaignId: campaigns[1]?.id ?? null, channel: channels[1 % channels.length], sensitive: false },
            { title: 'Safety milestone recognition for our site teams', theme: 'Safety culture', campaignId: null, channel: channels[0], sensitive: true },
          ];
          return { detail: `${topics.length} opportunities from ${campaigns.length} active campaigns` };
        });
      }

      if (!kind || (kind !== 'summary' && kind !== 'planning')) {
        await step('generate', () => {
          const created: string[] = [];
          topics.forEach((t, i) => {
            const c = compose(t.title, t.sensitive ? 'post' : 'insight', t.channel);
            const body = t.sensitive ? `${c.body}\n\nThis recognises the team’s safety milestone at our Limpopo site.` : c.body;
            const content = contentService.create(
              {
                title: t.title, summary: `Generated by SIGNAL AI · ${t.theme}`, type: t.channel === 'instagram' ? 'social_graphic' : 'social_post', channel: t.channel, body, hashtags: c.hashtags,
                assetIds: [], mediaKeys: [], thumbnail: ['/images/content/haul-truck.webp', '/images/content/steel-curves.webp', '/images/content/quarry-plain.webp'][i % 3],
                campaignId: t.campaignId, requiresApproval: false, sensitiveCategory: null,
              },
              'agent',
            );
            created.push(content.id);
          });
          commit({ generatedContentIds: created });
          return { detail: `${created.length} drafts created in Content Studio` };
        });

        await step('validate', () => {
          const prohibited = settings.prohibitedTopics.map((p) => p.toLowerCase()).filter(Boolean);
          const blocked: AutomationExecution['blocked'] = [];
          for (const c of useContentStore.getState().contents.filter((x) => exec.generatedContentIds.includes(x.id))) {
            const hit = prohibited.find((p) => `${c.title} ${c.body}`.toLowerCase().includes(p));
            if (hit) blocked.push({ title: c.title, reason: `Prohibited topic: ${hit}` });
            const ch = integrationService.canPublishTo(c.channel);
            if (!ch.ok) blocked.push({ title: c.title, reason: ch.reason });
          }
          commit({ blocked });
          return { detail: blocked.length ? `${blocked.length} item(s) held back by restrictions` : 'All drafts passed brand guardrails' };
        });

        const eligible: string[] = [];
        await step('approval', () => {
          const approvalIds: string[] = [];
          for (const c of useContentStore.getState().contents.filter((x) => exec.generatedContentIds.includes(x.id))) {
            if (exec.blocked.some((b) => b.title === c.title)) continue;
            const mustReview = c.sensitiveCategory !== null || settings.mode === 'assisted' || settings.approvalForAll;
            if (mustReview) {
              contentService.submitForApproval(c.id);
              approvalIds.push(c.id);
            } else {
              const now = new Date().toISOString();
              useContentStore.getState().upsertContent({
                ...c, status: 'approved', updatedAt: now,
                approvals: [{ id: uid('ap'), version: c.version, decision: 'approved', requestedBy: 'agent', requestedAt: now, decidedBy: 'agent-policy', decidedAt: now, note: `Auto-approved: low-risk category under ${settings.mode === 'full' ? 'full' : 'controlled'} autonomy.` }],
              });
              eligible.push(c.id);
            }
          }
          commit({ approvalContentIds: approvalIds });
          return { detail: `${approvalIds.length} sent for human approval · ${eligible.length} eligible under ${settings.mode} mode` };
        });

        await step('schedule', () => {
          const weekCount = useAgentStore
            .getState()
            .executions.filter((e) => e.id !== exec.id && Date.now() - Date.parse(e.startedAt) < 7 * 86400000)
            .reduce((n, e) => n + e.scheduledContentIds.length + e.publishedContentIds.length, 0);
          const capacity = Math.max(0, settings.weeklyLimit - weekCount);
          const slots = nextWindowSlots(eligible.length);
          const scheduled: string[] = [];
          eligible.slice(0, capacity).forEach((id, i) => {
            const c = useContentStore.getState().contents.find((x) => x.id === id);
            if (!c || !isApprovedForCurrentVersion(c)) return;
            schedulingService.scheduleAs(id, slots[i], 'agent');
            scheduled.push(id);
          });
          commit({ scheduledContentIds: scheduled });
          if (capacity === 0) return { status: 'skipped', detail: `Weekly limit of ${settings.weeklyLimit} reached — nothing scheduled` };
          return { detail: scheduled.length ? `${scheduled.length} scheduled inside posting windows (${settings.windowStart}–${settings.windowEnd})` : 'Nothing eligible to schedule' };
        });

        await step('publish', async () => {
          if (settings.mode === 'assisted') return { status: 'skipped', detail: 'Assisted mode — the agent never publishes on its own' };
          if (settings.publishingPaused) return { status: 'skipped', detail: 'Master pause is on — no autonomous publishing' };
          const today = dateKeyInZone(new Date(), tz());
          const publishedToday = useContentStore.getState().contents.filter((c) => c.source === 'agent' && c.publishedAt && dateKeyInZone(c.publishedAt, tz()) === today).length;
          if (publishedToday >= settings.dailyLimit) return { status: 'skipped', detail: `Daily limit of ${settings.dailyLimit} reached` };
          const first = exec.scheduledContentIds[0];
          if (!first) return { status: 'skipped', detail: 'No eligible content to publish' };
          await simulatePublish(first, { actor: 'agent', latency: false });
          commit({ publishedContentIds: [first], scheduledContentIds: exec.scheduledContentIds.slice(1) });
          return { detail: '1 low-risk item published (simulated — nothing left this browser)' };
        });
      }

      await step('record', () => ({ detail: 'Execution history saved' }));
      const summary =
        kind === 'summary'
          ? 'Performance summary generated.'
          : kind === 'planning'
            ? `Content plan with ${topics.length} opportunities generated.`
            : `${exec.generatedContentIds.length} drafts · ${exec.approvalContentIds.length} awaiting approval · ${exec.scheduledContentIds.length} scheduled · ${exec.publishedContentIds.length} published`;
      commit({ status: 'completed', finishedAt: new Date().toISOString(), summary });
      if (rule) useAgentStore.getState().patchRule(rule.id, { lastRunAt: new Date().toISOString() });
      log({
        kind: kind === 'summary' ? 'agent_summary' : kind === 'planning' ? 'agent_plan' : 'agent_run',
        title: kind === 'summary' ? 'Performance summary' : kind === 'planning' ? 'Generated content plan' : 'Automation executed',
        detail: summary, entityType: 'agent', entityId: exec.id, actorId: 'agent',
      });
      notify({ kind: 'agent', title: 'Automation complete', body: summary, href: '/ai-agent/activity', clearable: true });
      if (exec.approvalContentIds.length) notify({ kind: 'approval', title: 'Agent drafts need approval', body: `${exec.approvalContentIds.length} item(s) require human review.`, href: '/ai-agent', clearable: false });
    } catch (e) {
      commit({ status: 'failed', finishedAt: new Date().toISOString(), summary: e instanceof Error ? e.message : 'Automation failed' });
      log({ kind: 'agent_run', title: 'Automation failed', detail: exec.summary, entityType: 'agent', entityId: exec.id, actorId: 'agent' });
      notify({ kind: 'failure', title: 'Automation failed', body: exec.summary, href: '/ai-agent/activity', clearable: true });
    }
    return exec;
  },

  saveRule(rule) {
    assertCan('agent.configure', 'Your role cannot configure automation.');
    const now = new Date().toISOString();
    const existing = rule.id ? useAgentStore.getState().rules.find((r) => r.id === rule.id) : undefined;
    const next = { ...rule, id: rule.id ?? uid('rule'), lastRunAt: existing?.lastRunAt ?? null, createdAt: existing?.createdAt ?? now, updatedAt: now };
    useAgentStore.getState().upsertRule(next);
    return next;
  },

  removeRule(id) {
    assertCan('agent.configure', 'Your role cannot configure automation.');
    useAgentStore.getState().removeRule(id);
  },

  updateSettings(patch) {
    assertCan('agent.configure', 'Your role cannot configure the AI agent.');
    if (patch.dailyLimit !== undefined && (patch.dailyLimit < 0 || patch.dailyLimit > 20)) throw new ServiceError('The daily limit must be between 0 and 20.');
    if (patch.weeklyLimit !== undefined && (patch.weeklyLimit < 0 || patch.weeklyLimit > 60)) throw new ServiceError('The weekly limit must be between 0 and 60.');
    const before = useAgentStore.getState().settings;
    const next = { ...before, ...patch };
    useAgentStore.getState().setSettings(next);
    if (patch.mode && patch.mode !== before.mode) log({ kind: 'settings_updated', title: `Autonomy mode: ${patch.mode}`, detail: `Changed from ${before.mode}`, entityType: 'agent', entityId: null, actorId: actorId() });
    else log({ kind: 'settings_updated', title: 'Agent settings updated', detail: Object.keys(patch).join(', '), entityType: 'agent', entityId: null, actorId: actorId() });
    return next;
  },

  setPublishingPaused(paused) {
    // Pausing is a safety control: anyone who can run the agent may pause it; resuming needs configure rights.
    assertCan(paused ? 'agent.run' : 'agent.configure', paused ? 'Your role cannot pause the agent.' : 'Your role cannot resume autonomous publishing.');
    const next = { ...useAgentStore.getState().settings, publishingPaused: paused };
    useAgentStore.getState().setSettings(next);
    log({ kind: 'settings_updated', title: paused ? 'Autonomous publishing paused' : 'Autonomous publishing resumed', detail: paused ? 'Master pause engaged' : 'Master pause released', entityType: 'agent', entityId: null, actorId: actorId() });
    notify({ kind: 'agent', title: paused ? 'Agent publishing paused' : 'Agent publishing resumed', body: paused ? 'No agent content will be published until resumed.' : 'Agent content may publish within your limits.', href: '/ai-agent', clearable: true });
    return next;
  },
};

export type { Content };
