import { Check, RefreshCw, Unplug } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { EmptyState } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Checkbox, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDateTime, formatRelative } from '@/lib/format';
import { withToast } from '@/lib/toast';
import { integrationService } from '@/services';
import { useCalendarStore } from '@/stores/calendar-store';
import { useIntegrationStore } from '@/stores/integration-store';
import { useNotificationStore } from '@/stores/notification-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { Integration } from '@/types/integration.types';
import { ConnectDialog, DisconnectDialog, IntegrationLogo, StatusDot, testConnection } from '../components/integration-ui';

export default function IntegrationDetailPage() {
  const { id } = useParams();
  const tz = useTimeZone();
  const { can } = usePermissions();
  const integration = useIntegrationStore((s) => s.integrations.find((i) => i.id === id));
  const allActivity = useNotificationStore((s) => s.activity);
  const activity = useMemo(() => allActivity.filter((a) => a.entityType === 'integration' && a.entityId === id).slice(0, 6), [allActivity, id]);
  const scheduled = useCalendarStore((s) => (integration?.channel ? s.schedules.filter((x) => x.channel === integration.channel && x.status === 'scheduled').length : 0));
  const [connectOpen, setConnectOpen] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [prefs, setPrefs] = useState<Pick<Integration, 'account' | 'permissions' | 'sync'> | null>(null);
  useEffect(() => {
    if (integration) setPrefs({ account: integration.account, permissions: integration.permissions, sync: integration.sync });
  }, [integration]);

  if (!integration || !prefs)
    return (
      <PageContainer>
        <PageHeader title="Integration not found" back={{ to: '/integrations', label: 'Integrations' }} />
        <EmptyState title="Unknown integration" action={<Button asChild><Link to="/integrations">Back to Integrations</Link></Button>} />
      </PageContainer>
    );

  const connected = integration.status === 'connected';
  const manage = can('integrations.manage');
  const dirty = JSON.stringify(prefs) !== JSON.stringify({ account: integration.account, permissions: integration.permissions, sync: integration.sync });

  return (
    <PageContainer>
      <PageHeader
        back={{ to: '/integrations', label: 'Integrations' }}
        title={<span className="inline-flex items-center gap-5"><IntegrationLogo integration={integration} className="size-14" />{integration.name}</span>}
        description={<span className="inline-flex flex-wrap items-center gap-3"><StatusDot integration={integration} /> {integration.account && <span>· {integration.account}</span>}</span>}
        actions={
          connected ? (
            <>
              <Button variant="outline" size="lg" loading={testing} onClick={async () => { setTesting(true); await testConnection(integration); setTesting(false); }}>
                <Check className="size-4" /> Test connection
              </Button>
              {manage && <Button variant="outline" size="lg" onClick={() => void withToast(() => integrationService.reconnect(integration.id), 'Reconnected')}><RefreshCw className="size-4" /> Reconnect</Button>}
              {manage && <Button variant="danger" size="lg" onClick={() => setDisconnectOpen(true)}><Unplug className="size-4" /> Disconnect</Button>}
            </>
          ) : (
            manage && <Button size="lg" onClick={() => setConnectOpen(true)}>Connect (simulated)</Button>
          )
        }
      />
      <Stagger className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <StaggerItem className="space-y-6">
          <Card className="p-6 sm:p-8">
            <CardHeader title="About" />
            <p className="mt-4 text-fg">{integration.longDescription}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {integration.capabilities.map((c) => <li key={c} className="rounded-full border border-line px-3 py-1 text-sm text-fg-muted">{c}</li>)}
            </ul>
            {integration.channel && (
              <p className="mt-5 text-sm text-fg-muted">
                Powers the <strong className="font-medium text-fg">{CHANNELS[integration.channel].label}</strong> channel. {connected ? `${scheduled} post(s) scheduled.` : scheduled ? `${scheduled} scheduled post(s) are blocked until you connect.` : 'Publishing is blocked until connected.'}
              </p>
            )}
          </Card>
          {connected && (
            <Card className="space-y-5 p-6 sm:p-8">
              <CardHeader title="Preferences" description={manage ? 'Changes apply immediately after saving.' : 'Your role can view but not change these.'} />
              <fieldset disabled={!manage} className="space-y-5">
                <div>
                  <p className="mb-2 text-sm text-fg">Account</p>
                  <Select aria-label="Account" value={prefs.account ?? ''} onValueChange={(v) => setPrefs({ ...prefs, account: v })} options={integration.accountOptions.map((a) => ({ value: a, label: a }))} disabled={!manage} />
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm text-fg">Permissions</legend>
                  <div className="space-y-2">
                    {integration.channel && <Checkbox checked={prefs.permissions.publish} onCheckedChange={(v) => setPrefs({ ...prefs, permissions: { ...prefs.permissions, publish: v } })} label="Publish content" disabled={!manage} />}
                    <Checkbox checked={prefs.permissions.readAnalytics} onCheckedChange={(v) => setPrefs({ ...prefs, permissions: { ...prefs.permissions, readAnalytics: v } })} label="Read analytics" disabled={!manage} />
                    {integration.category === 'crm' && <Checkbox checked={prefs.permissions.importContacts} onCheckedChange={(v) => setPrefs({ ...prefs, permissions: { ...prefs.permissions, importContacts: v } })} label="Import contacts" disabled={!manage} />}
                  </div>
                  {integration.channel && !prefs.permissions.publish && <p className="mt-2 text-xs text-warning">Without publish permission, scheduled posts to this channel will fail.</p>}
                </fieldset>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-sm text-fg">Sync frequency</p>
                    <Select aria-label="Sync frequency" value={prefs.sync.frequency} onValueChange={(v) => setPrefs({ ...prefs, sync: { ...prefs.sync, frequency: v as Integration['sync']['frequency'] } })} options={[{ value: 'realtime', label: 'Real time' }, { value: 'hourly', label: 'Hourly' }, { value: 'daily', label: 'Daily' }]} disabled={!manage} />
                  </div>
                  <div className="flex items-end pb-2">
                    <Switch checked={prefs.sync.importHistory} onCheckedChange={(v) => setPrefs({ ...prefs, sync: { ...prefs.sync, importHistory: v } })} label="Import historical data" disabled={!manage} />
                  </div>
                </div>
              </fieldset>
              {manage && (
                <div className="flex justify-end gap-3">
                  <Button variant="outline" disabled={!dirty} onClick={() => setPrefs({ account: integration.account, permissions: integration.permissions, sync: integration.sync })}>Cancel</Button>
                  <Button disabled={!dirty} onClick={() => void withToast(() => integrationService.updatePreferences(integration.id, prefs), 'Preferences saved')}>Save preferences</Button>
                </div>
              )}
            </Card>
          )}
        </StaggerItem>
        <StaggerItem className="space-y-6">
          <Card className="p-6 sm:p-8">
            <CardHeader title="Connection" />
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">Status</dt><dd><StatusDot integration={integration} /></dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">Connected</dt><dd className="text-fg">{integration.connectedAt ? formatDateTime(integration.connectedAt, tz) : '—'}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">Last sync</dt><dd className="text-fg">{integration.lastSyncAt && connected ? formatRelative(integration.lastSyncAt) : '—'}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">Credentials</dt><dd className="text-right text-fg">None stored (simulated)</dd></div>
            </dl>
          </Card>
          <Card className="p-6 sm:p-8">
            <CardHeader title="Recent activity" />
            {activity.length === 0 ? (
              <p className="mt-4 text-sm text-fg-muted">No activity yet.</p>
            ) : (
              <ul className="mt-4 space-y-3 text-sm">
                {activity.map((a) => (
                  <li key={a.id}><p className="text-fg">{a.title}</p><p className="text-xs text-fg-muted">{a.detail} · {formatRelative(a.at)}</p></li>
                ))}
              </ul>
            )}
          </Card>
        </StaggerItem>
      </Stagger>
      <ConnectDialog integration={integration} open={connectOpen} onOpenChange={setConnectOpen} />
      <DisconnectDialog integration={integration} open={disconnectOpen} onOpenChange={setDisconnectOpen} />
    </PageContainer>
  );
}
