import type { AgentSettings, AutomationExecution, AutomationRule } from '@/types/agent.types';
import type { SeedContext } from './context';

export function seedAgentSettings(): AgentSettings {
  return {
    automationEnabled: true,
    publishingPaused: false,
    mode: 'controlled',
    generationMode: 'on_brand',
    brandVoice: 'Confident & Conversational',
    audience: 'Mining operators, engineers and industry partners in Southern Africa',
    objectives: ['Grow qualified reach', 'Build thought leadership', 'Attract engineering talent'],
    themes: ['Mining innovation', 'Operational excellence', 'People & skills'],
    sources: ['HIMARK website', 'Approved case studies', 'Brand guidelines v3'],
    channels: ['linkedin', 'instagram'],
    frequency: 'three_per_week',
    windowStart: '09:00',
    windowEnd: '17:00',
    approvalForAll: false,
    prohibitedTopics: ['Competitor comparisons', 'Political commentary', 'Commodity price predictions'],
    restrictedCategories: ['Financial results', 'Incident reports'],
    guardrails: ['No competitor mentions', 'Keep claims compliant'],
    languages: ['en-ZA'],
    dailyLimit: 2,
    weeklyLimit: 8,
  };
}

export function seedRules(ctx: SeedContext): AutomationRule[] {
  const r = (id: string, name: string, kind: AutomationRule['kind'], cadence: AutomationRule['cadence'], description: string, lastRun: number | null): AutomationRule => ({
    id, name, kind, cadence, description, channels: ['linkedin', 'instagram'], status: 'active', lastRunAt: lastRun === null ? null : ctx.ago(lastRun), createdAt: ctx.ago(900), updatedAt: ctx.ago(100),
  });
  return [
    r('rule_planning', 'Content planning', 'planning', 'weekly', 'Draft a weekly content plan from campaign objectives.', 96),
    r('rule_creation', 'Content creation', 'creation', 'on_demand', 'Generate drafts for planned items when requested.', 2),
    r('rule_publishing', 'Publishing', 'publishing', 'scheduled', 'Schedule approved, low-risk content inside posting windows.', 26),
    r('rule_summary', 'Performance summary', 'summary', 'weekly', 'Summarise weekly performance and recommendations.', 24),
  ];
}

export function seedExecutions(ctx: SeedContext): AutomationExecution[] {
  return [
    {
      id: 'ex_seed_1', trigger: 'rule', ruleId: 'rule_summary', mode: 'controlled', startedAt: ctx.ago(24), finishedAt: ctx.ago(23.9), status: 'completed',
      steps: [{ key: 'summary', label: 'Summarise weekly performance', status: 'done', detail: 'Weekly content performance report created.' }],
      generatedContentIds: [], approvalContentIds: [], scheduledContentIds: [], publishedContentIds: [], blocked: [], summary: 'Weekly performance summary generated.',
    },
    {
      id: 'ex_seed_2', trigger: 'rule', ruleId: 'rule_publishing', mode: 'controlled', startedAt: ctx.ago(50), finishedAt: ctx.ago(49.9), status: 'failed',
      steps: [{ key: 'publish', label: 'Simulate eligible publishing', status: 'failed', detail: 'X rejected the media attachment (simulated).' }],
      generatedContentIds: [], approvalContentIds: [], scheduledContentIds: [], publishedContentIds: [], blocked: [{ title: 'Webinar reminder: fleet insight live', reason: 'Simulated channel error' }], summary: 'Publishing failed for one item.',
    },
  ];
}
