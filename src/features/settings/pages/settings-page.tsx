import { AlertTriangle, Bell, Building2, CalendarDays, CreditCard, Layers, Plus, RotateCcw, Share2, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useBlocker, useNavigate } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { ConfirmDialog } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { Progress, RadioGroup, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { LANGUAGES, TIME_ZONES } from '@/config/app.config';
import { CHANNELS } from '@/config/channels.config';
import { ROLES } from '@/config/permissions.config';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDateKey, formatNumber } from '@/lib/format';
import { toast } from '@/lib/toast';
import { uid } from '@/lib/utils';
import { agentService, resetDemoData, workspaceService } from '@/services';
import { useAgentStore } from '@/stores/agent-store';
import { useIntegrationStore } from '@/stores/integration-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { ChannelId } from '@/types/channel.types';
import type { Workspace } from '@/types/workspace.types';
import { SettingsSection } from '../components/settings-section';
import { TeamPanel } from '../components/team-panel';

const VOICES = ['Confident & Conversational', 'Authoritative & Precise', 'Warm & Human', 'Bold & Visionary'];
const DAYS = [
  { value: 'weekdays', label: 'Mon – Fri' },
  { value: 'everyday', label: 'Every day' },
  { value: 'weekends', label: 'Sat – Sun' },
];

interface Draft {
  ws: Workspace;
  generationMode: 'on_brand' | 'general';
  guardrails: string[];
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const workspace = useWorkspaceStore((s) => s.workspace);
  const agent = useAgentStore((s) => s.settings);
  const integrations = useIntegrationStore((s) => s.integrations);
  const teamCount = useWorkspaceStore((s) => s.team.length);
  const { can, role } = usePermissions();
  const initial = useMemo<Draft>(() => ({ ws: workspace, generationMode: agent.generationMode, guardrails: agent.guardrails }), [workspace, agent]);
  const [d, setD] = useState<Draft>(initial);
  const [guardInput, setGuardInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<'reset' | 'delete' | null>(null);
  useEffect(() => setD(initial), [initial]);

  const editable = can('settings.manage');
  const admin = ROLES[role].rank >= ROLES.administrator.rank;
  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  const ws = d.ws;
  const set = (patch: Partial<Workspace>) => setD({ ...d, ws: { ...ws, ...patch } });
  const connectedChannels = (Object.keys(CHANNELS) as ChannelId[]).filter((c) => {
    const id = CHANNELS[c].integrationId;
    return id && integrations.find((i) => i.id === id)?.status === 'connected' && c !== 'newsletter';
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (ws.name.trim().length < 2) e.name = 'Enter a workspace name (at least 2 characters).';
    ws.publishing.windows.forEach((w) => {
      if (w.end <= w.start) e[`win-${w.id}`] = 'The window must end after it starts.';
    });
    if (ws.publishing.windows.length === 0) e.windows = 'Add at least one posting window.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) return toast.error('Please fix the highlighted fields.');
    try {
      const patch: Partial<Workspace> = { name: ws.name.trim(), timeZone: ws.timeZone, language: ws.language, brand: ws.brand, publishing: ws.publishing, notifications: ws.notifications, channelPreferences: ws.channelPreferences };
      if (admin) patch.security = ws.security;
      workspaceService.updateWorkspace(patch);
      if ((d.generationMode !== agent.generationMode || JSON.stringify(d.guardrails) !== JSON.stringify(agent.guardrails)) && can('agent.configure')) agentService.updateSettings({ generationMode: d.generationMode, guardrails: d.guardrails });
      toast.success('Settings saved', { description: 'Calendar, scheduling and AI behaviour now use these settings.' });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save settings.');
    }
  };

  const usage = ws.plan.creditsUsed / ws.plan.credits;

  return (
    <PageContainer>
      <PageHeader title="Settings" description="Manage your workspace, preferences, publishing controls and team access." />
      {!editable && <p className="mb-6 rounded-[var(--radius-md)] bg-surface-muted px-5 py-4 text-sm text-fg-muted">Your role can view settings but not change them.</p>}
      <Stagger className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <StaggerItem>
          <fieldset disabled={!editable} className="space-y-6">
            <Card className="p-6 sm:p-7">
              <SettingsSection icon={<Building2 />} title="Workspace Settings" description="Update your workspace details, time zone and default language.">
                <div className="grid gap-5 md:grid-cols-3">
                  <Field label="Workspace name" error={errors.name}><Input value={ws.name} onChange={(e) => set({ name: e.target.value })} /></Field>
                  <Field label="Time zone" hint="Calendar and scheduling use this zone.">
                    <Select value={ws.timeZone} onValueChange={(v) => set({ timeZone: v })} options={TIME_ZONES.map((t) => ({ value: t.value, label: t.label }))} disabled={!editable} />
                  </Field>
                  <Field label="Language"><Select value={ws.language} onValueChange={(v) => set({ language: v })} options={LANGUAGES.map((l) => ({ value: l.value, label: l.label }))} disabled={!editable} /></Field>
                </div>
              </SettingsSection>
            </Card>

            <Card className="p-6 sm:p-7">
              <SettingsSection icon={<Layers />} title="Brand Preferences" description="Define your brand voice, style and content guardrails.">
                <div className="grid gap-6 md:grid-cols-2">
                  <Field label="Default brand voice"><Select value={ws.brand.voice} onValueChange={(v) => set({ brand: { ...ws.brand, voice: v } })} options={VOICES.map((v) => ({ value: v, label: v }))} disabled={!editable} /></Field>
                  <div className="flex items-start justify-between gap-4 md:border-l md:border-line md:pl-6">
                    <div>
                      <p className="text-sm text-fg">Apply brand guidelines</p>
                      <p className="mt-1 text-xs text-fg-muted">Use your brand tone, style and rules across all generated content.</p>
                    </div>
                    <Switch checked={ws.brand.applyGuidelines} onCheckedChange={(v) => set({ brand: { ...ws.brand, applyGuidelines: v } })} label="Apply brand guidelines" disabled={!editable} />
                  </div>
                </div>
              </SettingsSection>
            </Card>

            <Card className="p-6 sm:p-7">
              <SettingsSection icon={<CalendarDays />} title="Publishing Defaults" description="Set default publishing rules, approval and posting windows.">
                <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-fg">Approval required</p>
                      <p className="mt-1 text-xs text-fg-muted">Require approval before any content is published. Sensitive categories always require it.</p>
                    </div>
                    <Switch checked={ws.publishing.approvalRequired} onCheckedChange={(v) => set({ publishing: { ...ws.publishing, approvalRequired: v } })} label="Approval required" disabled={!editable} />
                  </div>
                  <div className="md:border-l md:border-line md:pl-6">
                    <p className="text-sm text-fg">Posting windows</p>
                    <p className="mt-1 text-xs text-fg-muted">Allowed times for agent scheduling, in {TIME_ZONES.find((t) => t.value === ws.timeZone)?.label ?? ws.timeZone}.</p>
                    <ul className="mt-3 space-y-2">
                      {ws.publishing.windows.map((w) => (
                        <li key={w.id}>
                          <div className="flex flex-wrap items-center gap-2">
                            <Select size="sm" aria-label="Days" value={w.days} onValueChange={(v) => set({ publishing: { ...ws.publishing, windows: ws.publishing.windows.map((x) => (x.id === w.id ? { ...x, days: v as typeof w.days } : x)) } })} options={DAYS} triggerClassName="w-32" disabled={!editable} />
                            <Input type="time" aria-label="From" value={w.start} onChange={(e) => set({ publishing: { ...ws.publishing, windows: ws.publishing.windows.map((x) => (x.id === w.id ? { ...x, start: e.target.value } : x)) } })} className="h-9 w-28" />
                            <span className="text-fg-muted">–</span>
                            <Input type="time" aria-label="To" value={w.end} onChange={(e) => set({ publishing: { ...ws.publishing, windows: ws.publishing.windows.map((x) => (x.id === w.id ? { ...x, end: e.target.value } : x)) } })} className="h-9 w-28" />
                            {ws.publishing.windows.length > 1 && <Button variant="ghost" size="icon-sm" aria-label="Remove window" onClick={() => set({ publishing: { ...ws.publishing, windows: ws.publishing.windows.filter((x) => x.id !== w.id) } })}><X className="size-4" /></Button>}
                          </div>
                          {errors[`win-${w.id}`] && <p role="alert" className="mt-1 text-xs text-danger">{errors[`win-${w.id}`]}</p>}
                        </li>
                      ))}
                    </ul>
                    {errors.windows && <p role="alert" className="mt-1 text-xs text-danger">{errors.windows}</p>}
                    {ws.publishing.windows.length < 4 && <Button variant="ghost" size="sm" className="mt-2" onClick={() => set({ publishing: { ...ws.publishing, windows: [...ws.publishing.windows, { id: uid('win'), days: 'weekdays', start: '12:00', end: '14:00' }] } })}><Plus className="size-4" /> Add window</Button>}
                  </div>
                </div>
              </SettingsSection>
            </Card>

            <Card className="p-6 sm:p-7">
              <SettingsSection icon={<Sparkles />} title="AI Agent Controls" description="Configure how your AI agent creates, optimises and operates.">
                <fieldset disabled={!can('agent.configure')} className="grid gap-6 md:grid-cols-2">
                  <RadioGroup
                    label="Content generation mode"
                    value={d.generationMode}
                    onValueChange={(v) => setD({ ...d, generationMode: v as Draft['generationMode'] })}
                    options={[
                      { value: 'on_brand', label: 'On-brand (recommended)', description: 'Create content using your brand voice and guidelines.' },
                      { value: 'general', label: 'General', description: 'More flexible, broader creative options.' },
                    ]}
                  />
                  <div className="md:border-l md:border-line md:pl-6">
                    <p className="mb-2 text-sm text-fg">Guardrails</p>
                    <div className="flex min-h-12 flex-wrap gap-2 rounded-[var(--radius-sm)] border border-line-strong p-2">
                      {d.guardrails.map((g) => (
                        <span key={g} className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-line bg-surface-muted px-2 py-1 text-xs text-fg">
                          {g}
                          <button type="button" aria-label={`Remove ${g}`} onClick={() => setD({ ...d, guardrails: d.guardrails.filter((x) => x !== g) })}><X className="size-3" /></button>
                        </span>
                      ))}
                      <input
                        value={guardInput}
                        onChange={(e) => setGuardInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && guardInput.trim()) {
                            e.preventDefault();
                            if (!d.guardrails.includes(guardInput.trim())) setD({ ...d, guardrails: [...d.guardrails, guardInput.trim()] });
                            setGuardInput('');
                          }
                        }}
                        placeholder="Add a guardrail and press Enter"
                        aria-label="Add a guardrail"
                        className="min-w-40 flex-1 bg-transparent px-1 text-sm focus:outline-none"
                      />
                    </div>
                    <p className="mt-2 text-xs text-fg-muted">More controls in <button type="button" className="underline underline-offset-2" onClick={() => navigate('/ai-agent/settings')}>Agent Settings</button>.</p>
                  </div>
                </fieldset>
              </SettingsSection>
            </Card>

            <Card className="p-6 sm:p-7">
              <SettingsSection icon={<Bell />} title="Notifications" description="Choose which workspace updates are sent and how.">
                <div className="grid gap-5 md:grid-cols-2">
                  {(
                    [
                      ['email', 'Email notifications', 'Receive important updates, approvals and activity (simulated — no email is sent).'],
                      ['campaignAlerts', 'Campaign alerts', 'Get notified about campaign performance and milestones.'],
                      ['weeklySummary', 'Weekly summary', 'A weekly digest of your content, campaigns and results.'],
                      ['approvals', 'Approval requests', 'Notify approvers when content is submitted.'],
                    ] as const
                  ).map(([k, label, desc]) => (
                    <div key={k} className="flex items-start justify-between gap-4">
                      <div><p className="text-sm text-fg">{label}</p><p className="mt-1 text-xs text-fg-muted">{desc}</p></div>
                      <Switch checked={ws.notifications[k]} onCheckedChange={(v) => set({ notifications: { ...ws.notifications, [k]: v } })} label={label} disabled={!editable} />
                    </div>
                  ))}
                </div>
              </SettingsSection>
            </Card>

            <Card className="p-6 sm:p-7">
              <SettingsSection icon={<Share2 />} title="Connected Channels Preferences" description="Manage channel-level publishing preferences and defaults.">
                {connectedChannels.length === 0 ? (
                  <p className="text-sm text-fg-muted">No publishing channels are connected.</p>
                ) : (
                  <ul className="@container divide-y divide-line">
                    {connectedChannels.map((c) => {
                      const p = ws.channelPreferences[c] ?? { audience: 'public', contentType: 'Post' };
                      const setP = (patch: Partial<typeof p>) => set({ channelPreferences: { ...ws.channelPreferences, [c]: { ...p, ...patch } } });
                      return (
                        <li key={c} className="grid items-center gap-3 py-3 @sm:grid-cols-2 @2xl:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)]">
                          {/* Sized by the list's own width: the name sits above the selects until the card can fit all three columns. */}
                          <span className="inline-flex items-center gap-3 text-sm text-fg @sm:col-span-2 @2xl:col-span-1"><ChannelIcon channel={c} className="size-5" />{CHANNELS[c].label}</span>
                          <Select size="sm" aria-label={`${CHANNELS[c].label} default audience`} value={p.audience} onValueChange={(v) => setP({ audience: v as typeof p.audience })} options={[{ value: 'public', label: 'Default audience: Public' }, { value: 'followers', label: 'Default audience: Followers' }, { value: 'connections', label: 'Default audience: Connections' }]} disabled={!editable} />
                          <Select size="sm" aria-label={`${CHANNELS[c].label} content type`} value={p.contentType} onValueChange={(v) => setP({ contentType: v })} options={['Post', 'Image / Post', 'Image / Reel', 'Article', 'Video'].map((t) => ({ value: t, label: `Content type: ${t}` }))} disabled={!editable} />
                        </li>
                      );
                    })}
                  </ul>
                )}
              </SettingsSection>
            </Card>
          </fieldset>
        </StaggerItem>

        <StaggerItem className="space-y-6">
          <TeamPanel />
          <Card className="p-6 sm:p-7">
            <SettingsSection icon={<CreditCard />} title="Billing & Plan" description="Your plan, usage and billing details (illustrative)." stacked>
              <div className="grid grid-cols-3 gap-4 [&>div+div]:border-l [&>div+div]:border-line [&>div+div]:pl-4">
                <div><p className="text-xs text-fg-muted">Current plan</p><p className="mt-1 text-lg text-fg">{ws.plan.name}</p></div>
                <div><p className="text-xs text-fg-muted">Team seats</p><p className="mt-1 text-lg text-fg">{teamCount} of {ws.plan.seats}</p></div>
                <div><p className="text-xs text-fg-muted">Next billing</p><p className="mt-1 text-lg text-fg">{formatDateKey(ws.plan.nextBillingDate)}</p></div>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-sm"><span className="text-fg">Content usage</span><span className="text-fg-muted">{formatNumber(ws.plan.creditsUsed)} / {formatNumber(ws.plan.credits)} credits</span></div>
                <Progress value={usage * 100} label="Content credit usage" />
              </div>
              <Button variant="outline" size="sm" className="mt-5" onClick={() => toast.info('Billing is illustrative in this prototype', { description: 'No payment provider is connected.' })}>Manage billing</Button>
            </SettingsSection>
          </Card>
          <Card className="p-6 sm:p-7">
            <SettingsSection icon={<ShieldCheck />} title="Security" description="Keep your workspace and data secure." stacked>
              <fieldset disabled={!admin || !editable} className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div><p className="text-sm text-fg">Multi-factor authentication (MFA)</p><p className="mt-1 text-xs text-fg-muted">Require an extra layer of security for all members (policy only in this prototype).</p></div>
                  <Switch checked={ws.security.mfaRequired} onCheckedChange={(v) => set({ security: { ...ws.security, mfaRequired: v } })} label="Require MFA" disabled={!admin || !editable} />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div><p className="text-sm text-fg">Session timeout</p><p className="mt-1 text-xs text-fg-muted">Automatically sign out after inactivity.</p></div>
                  <Select size="sm" aria-label="Session timeout" value={String(ws.security.sessionTimeoutMinutes)} onValueChange={(v) => set({ security: { ...ws.security, sessionTimeoutMinutes: Number(v) } })} options={[15, 30, 60, 240].map((m) => ({ value: String(m), label: m < 60 ? `${m} minutes` : `${m / 60} hour${m > 60 ? 's' : ''}` }))} triggerClassName="w-36" disabled={!admin || !editable} />
                </div>
              </fieldset>
              {!admin && <p className="mt-3 text-xs text-fg-subtle">Only administrators and owners can change security settings.</p>}
            </SettingsSection>
          </Card>
          <Card className="border-danger/30 p-6 sm:p-7">
            <SettingsSection icon={<AlertTriangle />} title="Danger Zone" description="These actions affect only this browser’s local prototype data." stacked danger>
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div><p className="text-sm text-fg">Reset demo data</p><p className="mt-1 text-xs text-fg-muted">Restore every page to the original demonstration data.</p></div>
                  <Button variant="danger" size="sm" onClick={() => setConfirm('reset')}><RotateCcw className="size-4" /> Reset</Button>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div><p className="text-sm text-fg">Delete workspace</p><p className="mt-1 text-xs text-fg-muted">Erase local data and sign out. Owner only.</p></div>
                  <Button variant="danger" size="sm" disabled={!can('workspace.delete')} onClick={() => setConfirm('delete')}>Delete workspace</Button>
                </div>
              </div>
            </SettingsSection>
          </Card>
        </StaggerItem>
      </Stagger>

      {editable && (
        <div className="sticky bottom-4 z-20 mt-8 flex justify-end gap-3">
          <div className="flex gap-3 rounded-[var(--radius-md)] bg-bg/80 p-2 backdrop-blur">
            {dirty && <span className="self-center px-2 text-sm text-fg-muted">Unsaved changes</span>}
            <Button variant="outline" size="lg" disabled={!dirty} onClick={() => { setD(initial); setErrors({}); }}>Cancel</Button>
            <Button size="lg" disabled={!dirty} onClick={save}>Save Changes</Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirm === 'reset'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Reset demo data?"
        confirmLabel="Reset demo data"
        requireText="RESET"
        description="All content, campaigns, schedules, settings, uploads and agent history in this browser will be replaced with the original demonstration data. This cannot be undone."
        onConfirm={async () => {
          await resetDemoData();
          toast.success('Demo data restored');
          navigate('/overview');
        }}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Delete this workspace?"
        confirmLabel="Delete workspace"
        requireText={ws.name}
        description="In this prototype, deleting erases all local SIGNAL data in this browser and signs you out. No remote data exists or is affected."
        onConfirm={async () => {
          try {
            await workspaceService.deleteLocalWorkspace();
            navigate('/login', { replace: true });
          } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Could not delete.');
          }
        }}
      />
      <ConfirmDialog open={blocker.state === 'blocked'} onOpenChange={(o) => !o && blocker.state === 'blocked' && blocker.reset()} title="Discard unsaved changes?" confirmLabel="Discard" description="Your settings changes have not been saved." onConfirm={() => { if (blocker.state === 'blocked') blocker.proceed(); }} />
    </PageContainer>
  );
}
