import { ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/feedback';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { toast, withToast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { integrationService } from '@/services';
import type { Integration } from '@/types/integration.types';

/** Neutral monogram tiles — SIGNAL does not reproduce third-party logos. Social channels use SIGNAL's simplified channel glyphs. */
export function IntegrationLogo({ integration, className }: { integration: Integration; className?: string }) {
  if (integration.channel && integration.channel !== 'newsletter') {
    return (
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-fg', className)} aria-hidden>
        <ChannelIcon channel={integration.channel} className="size-6" />
      </span>
    );
  }
  const letters = integration.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-sm font-medium tracking-wider text-fg', className)} aria-hidden>
      {letters}
    </span>
  );
}

export function StatusDot({ integration }: { integration: Integration }) {
  const connected = integration.status === 'connected';
  const degraded = integration.health === 'degraded' || integration.status === 'error';
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm', degraded ? 'text-warning' : connected ? 'text-success' : 'text-fg-muted')}>
      <span className={cn('size-2 rounded-full', degraded ? 'bg-warning' : connected ? 'bg-success' : 'bg-line-strong')} />
      {degraded ? 'Needs attention' : connected ? 'Connected' : 'Not connected'}
    </span>
  );
}

/** Simulated connection flow: no OAuth, passwords or tokens are requested or stored. */
export function ConnectDialog({ integration, open, onOpenChange }: { integration: Integration | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [account, setAccount] = useState('');
  const [perms, setPerms] = useState<Integration['permissions']>({ publish: false, readAnalytics: true, importContacts: false });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!integration || !open) return;
    setAccount(integration.account ?? integration.accountOptions[0] ?? '');
    setPerms({ publish: !!integration.channel, readAnalytics: true, importContacts: integration.category === 'crm' });
  }, [integration, open]);
  if (!integration) return null;
  const connect = async () => {
    setBusy(true);
    const res = await withToast(() => integrationService.connect(integration.id, { account, permissions: perms }), `${integration.name} connected`, { description: 'Simulated connection — no data leaves this browser.' });
    setBusy(false);
    if (res) onOpenChange(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Connect ${integration.name}`}
      description={integration.longDescription}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={connect} loading={busy} disabled={!account}>Connect (simulated)</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-sm text-fg">Account</p>
          <Select aria-label="Account" value={account} onValueChange={setAccount} options={integration.accountOptions.map((a) => ({ value: a, label: a }))} />
        </div>
        <fieldset>
          <legend className="mb-2 text-sm text-fg">Permissions SIGNAL will use</legend>
          <div className="space-y-2">
            {integration.channel && <Checkbox checked={perms.publish} onCheckedChange={(v) => setPerms({ ...perms, publish: v })} label="Publish content" />}
            <Checkbox checked={perms.readAnalytics} onCheckedChange={(v) => setPerms({ ...perms, readAnalytics: v })} label="Read analytics" />
            {integration.category === 'crm' && <Checkbox checked={perms.importContacts} onCheckedChange={(v) => setPerms({ ...perms, importContacts: v })} label="Import contacts" />}
          </div>
        </fieldset>
        <p className="flex gap-2 rounded-[var(--radius-sm)] bg-surface-muted p-4 text-xs text-fg-muted">
          <ShieldCheck className="size-4 shrink-0 text-success" />
          Prototype: this simulates the connection. You won’t be asked for a password, and no OAuth tokens or API keys are requested or stored.
        </p>
      </div>
    </Dialog>
  );
}

export function DisconnectDialog({ integration, open, onOpenChange, onDone }: { integration: Integration | null; open: boolean; onOpenChange: (o: boolean) => void; onDone?: () => void }) {
  if (!integration) return null;
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Disconnect ${integration.name}?`}
      confirmLabel="Disconnect"
      description={
        <>
          <p>SIGNAL will stop syncing with {integration.name}.</p>
          {integration.channel && <p className="mt-3">Publishing to this channel will be <strong>blocked</strong>. Scheduled posts stay on the calendar but will fail if they come due before you reconnect.</p>}
          <p className="mt-3">Historical analytics already in SIGNAL are kept.</p>
        </>
      }
      onConfirm={async () => {
        const res = await withToast(() => integrationService.disconnect(integration.id), (r) => (r.affectedSchedules ? `Disconnected · ${r.affectedSchedules} scheduled post(s) affected` : `${integration.name} disconnected`));
        if (res) onDone?.();
      }}
    />
  );
}

export async function testConnection(i: Integration) {
  try {
    const r = await integrationService.test(i.id);
    toast.success(`${i.name} connection healthy`, { description: `Simulated round trip ${r.latencyMs} ms.` });
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Test failed.');
  }
}
