import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { AgentMessage, AgentSettings, AutomationExecution, AutomationRule } from '@/types/agent.types';
import { patchById, removeById, upsertById } from './helpers';

interface AgentState {
  settings: AgentSettings;
  rules: AutomationRule[];
  executions: AutomationExecution[];
  messages: AgentMessage[];
  setSettings: (s: AgentSettings) => void;
  upsertRule: (r: AutomationRule) => void;
  patchRule: (id: string, patch: Partial<AutomationRule>) => void;
  removeRule: (id: string) => void;
  upsertExecution: (e: AutomationExecution) => void;
  addMessage: (m: AgentMessage) => void;
  patchMessage: (id: string, patch: Partial<AgentMessage>) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      settings: getInitialDemo().agentSettings,
      rules: getInitialDemo().rules,
      executions: getInitialDemo().executions,
      messages: [],
      setSettings: (settings) => set({ settings }),
      upsertRule: (r) => set((s) => ({ rules: upsertById(s.rules, r, false) })),
      patchRule: (id, patch) => set((s) => ({ rules: patchById(s.rules, id, patch) })),
      removeRule: (id) => set((s) => ({ rules: removeById(s.rules, id) })),
      upsertExecution: (e) => set((s) => ({ executions: upsertById(s.executions, e) })),
      addMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
      patchMessage: (id, patch) => set((s) => ({ messages: patchById(s.messages, id, patch) })),
      removeMessage: (id) => set((s) => ({ messages: removeById(s.messages, id) })),
      clearMessages: () => set({ messages: [] }),
    }),
    { name: storageKey('agent'), storage: jsonStorage, version: 1 },
  ),
);
