import { ArrowRight, MoreHorizontal, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { DuneArt } from '@/components/shared/brand';
import { EmptyState } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, SectionLabel } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/primitives';
import { usePermissions } from '@/hooks/use-permissions';
import { withToast } from '@/lib/toast';
import { integrationService } from '@/services';
import { useIntegrationStore } from '@/stores/integration-store';
import type { Integration } from '@/types/integration.types';
import { ConnectDialog, DisconnectDialog, IntegrationLogo, StatusDot, testConnection } from '../components/integration-ui';

export default function IntegrationsPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const integrations = useIntegrationStore((s) => s.integrations);
  const [connecting, setConnecting] = useState<Integration | null>(null);
  const [disconnecting, setDisconnecting] = useState<Integration | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [q, setQ] = useState('');
  const connected = integrations.filter((i) => i.status === 'connected' || i.status === 'error');
  const available = integrations.filter((i) => i.status === 'available');
  const degraded = connected.filter((i) => i.health === 'degraded' || i.status === 'error').length;
  const manage = can('integrations.manage');
  const picker = useMemo(() => available.filter((i) => `${i.name} ${i.description}`.toLowerCase().includes(q.toLowerCase())), [available, q]);

  return (
    <PageContainer>
      <PageHeader title="Integrations" description="Connect your tools and bring your marketing data into SIGNAL." />
      <Stagger className="space-y-6">
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
          <Card className="relative overflow-hidden p-6 sm:p-8">
            <DuneArt className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[48%] md:block" />
            <div className="relative max-w-lg">
              <SectionLabel as="p">Connected workflow</SectionLabel>
              <p className="mt-4 text-[26px] font-light leading-tight text-fg">Bring your marketing stack together.</p>
              <p className="mt-2 text-fg-muted">Connect your tools, sync your data and automate your workflows.</p>
              {manage && (
                <Button size="lg" className="mt-6" onClick={() => setPickerOpen(true)}>
                  <Plus className="size-5" strokeWidth={1.5} /> Connect a tool
                </Button>
              )}
            </div>
          </Card>
          <Card className="p-6 sm:p-8">
            <CardHeader title="Integration Status" />
            <div className="mt-5 flex flex-wrap items-center gap-6">
              <div><p className="type-metric-sm text-fg">{connected.length}</p><p className="mt-1 text-sm text-fg-muted">Connected</p></div>
              <div className="border-l border-line pl-6"><p className="type-metric-sm text-fg">{available.length}</p><p className="mt-1 text-sm text-fg-muted">Available</p></div>
              <Badge tone={degraded ? 'warning' : 'success'} dot className="ml-auto">{degraded ? `${degraded} need attention` : 'All systems operational'}</Badge>
            </div>
            <p className="mt-5 text-xs text-fg-subtle">Simulated connections. Health reflects the prototype’s mock checks.</p>
          </Card>
        </StaggerItem>

        <StaggerItem className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <Card className="p-6 sm:p-8">
            <CardHeader title={<span className="inline-flex items-center gap-3">Connected Integrations <Badge>{connected.length}</Badge></span>} />
            {connected.length === 0 ? (
              <EmptyState title="Nothing connected yet" description="Connect a channel to publish and import performance." />
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {connected.map((i) => (
                  <li key={i.id} className="flex items-center gap-4 py-3.5">
                    <IntegrationLogo integration={i} />
                    <Link to={`/integrations/${i.id}`} className="min-w-0 flex-1">
                      <span className="block text-fg hover:text-accent">{i.name}</span>
                      <span className="block truncate text-sm text-fg-muted">{i.description}</span>
                    </Link>
                    <StatusDot integration={i} />
                    <DropdownMenu
                      label={`Actions for ${i.name}`}
                      trigger={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${i.name}`}><MoreHorizontal className="size-5" /></Button>}
                      items={[
                        { label: 'Manage', onSelect: () => navigate(`/integrations/${i.id}`) },
                        { label: 'Test connection', onSelect: () => void testConnection(i) },
                        { label: 'Reconnect', disabled: !manage, onSelect: () => void withToast(() => integrationService.reconnect(i.id), `${i.name} reconnected`) },
                        { label: 'Disconnect', danger: true, separatorBefore: true, disabled: !manage, onSelect: () => setDisconnecting(i) },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="p-6 sm:p-8">
            <CardHeader title="Available Integrations" action={available.length > 6 && <button type="button" onClick={() => setShowAll(!showAll)} className="inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent">{showAll ? 'Show fewer' : 'View all'} <ArrowRight className="size-4" /></button>} />
            {available.length === 0 ? (
              <EmptyState title="Everything is connected" />
            ) : (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(showAll ? available : available.slice(0, 6)).map((i) => (
                  <li key={i.id}>
                    <Card interactive className="flex h-full flex-col p-5">
                      <div className="flex gap-3">
                        <IntegrationLogo integration={i} />
                        <div className="min-w-0">
                          <Link to={`/integrations/${i.id}`} className="block text-fg hover:text-accent">{i.name}</Link>
                          <p className="text-sm text-fg-muted">{i.description}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="mt-4 self-center" disabled={!manage} onClick={() => setConnecting(i)}>
                        <Plus className="size-4" /> Connect
                      </Button>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </StaggerItem>
      </Stagger>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen} title="Connect a tool" size="lg">
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search integrations" aria-label="Search integrations" className="h-10 w-full rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised pl-9 pr-3 text-sm focus:border-accent focus:outline-none" />
        </div>
        <ul className="grid max-h-[50vh] gap-2 overflow-y-auto sm:grid-cols-2">
          {picker.map((i) => (
            <li key={i.id}>
              <button type="button" onClick={() => { setPickerOpen(false); setConnecting(i); }} className="flex w-full items-center gap-3 rounded-[var(--radius-sm)] border border-line p-3 text-left hover:border-accent">
                <IntegrationLogo integration={i} className="size-9" />
                <span className="min-w-0"><span className="block text-sm text-fg">{i.name}</span><span className="block truncate text-xs text-fg-muted">{i.description}</span></span>
              </button>
            </li>
          ))}
          {picker.length === 0 && <li className="text-sm text-fg-muted">No matches.</li>}
        </ul>
      </Dialog>
      <ConnectDialog integration={connecting} open={!!connecting} onOpenChange={(o) => !o && setConnecting(null)} />
      <DisconnectDialog integration={disconnecting} open={!!disconnecting} onOpenChange={(o) => !o && setDisconnecting(null)} />
    </PageContainer>
  );
}
