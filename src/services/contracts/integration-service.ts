import type { Integration } from '@/types/integration.types';

export interface IntegrationService {
  connect(id: string, opts: { account: string; permissions: Integration['permissions'] }): Promise<Integration>;
  disconnect(id: string): { affectedSchedules: number };
  test(id: string): Promise<{ ok: boolean; latencyMs: number }>;
  reconnect(id: string): Promise<Integration>;
  updatePreferences(id: string, patch: Partial<Pick<Integration, 'account' | 'permissions' | 'sync'>>): Integration;
  canPublishTo(channel: Integration['channel']): { ok: true } | { ok: false; reason: string };
}
