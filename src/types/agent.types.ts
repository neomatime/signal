import type { ChannelId } from './channel.types';
import type { ContentType } from './content.types';

export type AutonomyMode = 'assisted' | 'controlled' | 'full';

export type MandatoryCategory =
  | 'financial'
  | 'safety'
  | 'legal'
  | 'crisis'
  | 'confidential'
  | 'environmental_claim'
  | 'community_claim';

export interface AgentSettings {
  automationEnabled: boolean;
  publishingPaused: boolean; // master pause
  mode: AutonomyMode;
  generationMode: 'on_brand' | 'general';
  brandVoice: string;
  audience: string;
  objectives: string[];
  themes: string[];
  sources: string[];
  channels: ChannelId[];
  frequency: 'daily' | 'three_per_week' | 'weekly';
  windowStart: string;
  windowEnd: string;
  approvalForAll: boolean;
  prohibitedTopics: string[];
  restrictedCategories: string[];
  guardrails: string[];
  languages: string[];
  dailyLimit: number;
  weeklyLimit: number;
}

export type AutomationKind = 'planning' | 'creation' | 'scheduling' | 'publishing' | 'summary';
export type AutomationCadence = 'daily' | 'weekly' | 'monthly' | 'on_demand' | 'scheduled';

export interface AutomationRule {
  id: string;
  name: string;
  kind: AutomationKind;
  cadence: AutomationCadence;
  channels: ChannelId[];
  description: string;
  status: 'active' | 'paused';
  lastRunAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type StepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';

export interface ExecutionStep {
  key: string;
  label: string;
  status: StepStatus;
  detail: string;
}

export interface AutomationExecution {
  id: string;
  trigger: 'manual' | 'rule';
  ruleId: string | null;
  mode: AutonomyMode;
  startedAt: string;
  finishedAt: string | null;
  status: 'running' | 'completed' | 'failed' | 'halted';
  steps: ExecutionStep[];
  generatedContentIds: string[];
  approvalContentIds: string[];
  scheduledContentIds: string[];
  publishedContentIds: string[];
  blocked: { title: string; reason: string }[];
  summary: string;
}

export interface GeneratedDraft {
  title: string;
  body: string;
  type: ContentType;
  channel: ChannelId;
  hashtags: string[];
}

export type AgentIntent = 'write_post' | 'plan_campaign' | 'generate_ideas' | 'analyse_performance' | 'general';

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  intent: AgentIntent;
  createdAt: string;
  draft: GeneratedDraft | null;
  savedContentId: string | null;
}
