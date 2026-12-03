import { CHANNELS } from '@/config/channels.config';
import { assertCan } from '@/lib/permissions/effective-role';
import { sleep } from '@/lib/utils';
import { useCalendarStore } from '@/stores/calendar-store';
import { useIntegrationStore } from '@/stores/integration-store';
import type { IntegrationService } from '../contracts/integration-service';
import { LATENCY, ServiceError, actorId, log, notify } from './context';

const get = (id: string) => {
  const i = useIntegrationStore.getState().integrations.find((x) => x.id === id);
  if (!i) throw new ServiceError('Integration not found.');
  return i;
};

export const integrationService: IntegrationService = {
  async connect(id, { account, permissions }) {
    assertCan('integrations.manage');
    const before = get(id);
    await sleep(LATENCY.connect);
    const now = new Date().toISOString();
    useIntegrationStore.getState().patchIntegration(id, { status: 'connected', account, permissions, connectedAt: now, lastSyncAt: now, health: 'healthy' });
    log({ kind: 'integration_connected', title: `Connected integration: ${before.name}`, detail: `Account ${account} (simulated)`, entityType: 'integration', entityId: id, actorId: actorId() });
    return get(id);
  },
  disconnect(id) {
    assertCan('integrations.manage');
    const i = get(id);
    useIntegrationStore.getState().patchIntegration(id, { status: 'available', account: null, connectedAt: null, health: null, permissions: { ...i.permissions, publish: false } });
    const affected = i.channel ? useCalendarStore.getState().schedules.filter((s) => s.channel === i.channel && s.status === 'scheduled').length : 0;
    log({ kind: 'integration_disconnected', title: `Disconnected integration: ${i.name}`, detail: affected ? `${affected} scheduled posts cannot publish until reconnected` : 'No scheduled posts affected', entityType: 'integration', entityId: id, actorId: actorId() });
    if (affected) notify({ kind: 'failure', title: `${i.name} disconnected`, body: `${affected} scheduled post${affected === 1 ? '' : 's'} will not publish until ${i.name} is reconnected.`, href: '/calendar', clearable: true });
    return { affectedSchedules: affected };
  },
  async test(id) {
    const i = get(id);
    if (i.status !== 'connected') throw new ServiceError(`${i.name} is not connected.`);
    const start = performance.now();
    await sleep(LATENCY.test);
    useIntegrationStore.getState().patchIntegration(id, { lastSyncAt: new Date().toISOString(), health: 'healthy' });
    return { ok: true, latencyMs: Math.round(performance.now() - start) };
  },
  async reconnect(id) {
    const i = get(id);
    return this.connect(id, { account: i.account ?? i.accountOptions[0], permissions: { ...i.permissions, publish: i.channel ? true : i.permissions.publish } });
  },
  updatePreferences(id, patch) {
    assertCan('integrations.manage');
    useIntegrationStore.getState().patchIntegration(id, patch);
    return get(id);
  },
  canPublishTo(channel) {
    if (!channel) return { ok: true };
    const cfg = CHANNELS[channel];
    if (!cfg.integrationId) return { ok: true };
    const i = useIntegrationStore.getState().integrations.find((x) => x.id === cfg.integrationId);
    if (!i || i.status !== 'connected') return { ok: false, reason: `${i?.name ?? cfg.label} is not connected. Connect it in Integrations to publish here.` };
    if (!i.permissions.publish) return { ok: false, reason: `Publishing permission is turned off for ${i.name}.` };
    return { ok: true };
  },
};
