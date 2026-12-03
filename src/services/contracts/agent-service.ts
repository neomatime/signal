import type { AgentIntent, AgentMessage, AgentSettings, AutomationExecution, AutomationRule, GeneratedDraft } from '@/types/agent.types';
import type { Content } from '@/types/content.types';

export interface AgentService {
  generateDraft(prompt: string, preset?: string): Promise<GeneratedDraft>;
  rewrite(text: string, style: 'shorter' | 'clearer' | 'on_brand' | 'more_formal'): Promise<string>;
  ask(prompt: string, intent: AgentIntent): Promise<AgentMessage>;
  saveDraft(messageId: string): Content;
  runAutomation(opts: { ruleId?: string | null; onUpdate?: (e: AutomationExecution) => void }): Promise<AutomationExecution>;
  saveRule(rule: Omit<AutomationRule, 'id' | 'createdAt' | 'updatedAt' | 'lastRunAt'> & { id?: string }): AutomationRule;
  removeRule(id: string): void;
  updateSettings(patch: Partial<AgentSettings>): AgentSettings;
  setPublishingPaused(paused: boolean): AgentSettings;
}
