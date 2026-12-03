import { ArrowRight, BarChart3, CalendarDays, ChevronRight, FileText, Layers, MoreHorizontal, Pause, Play, Plus, Send, Settings, Sparkles, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AreaChart } from '@/components/charts/charts';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { ProcessingDot, Stagger, StaggerItem, TypewriterText } from '@/components/motion/motion';
import { DuneArt, Spark } from '@/components/shared/brand';
import { ChannelLabel } from '@/components/shared/channel-icon';
import { ConfirmDialog, SimulatedNote } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, SectionLabel } from '@/components/ui/card';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/primitives';
import { EASE } from '@/config/motion.config';
import { usePermissions } from '@/hooks/use-permissions';
import { lifetimeTotals } from '@/lib/analytics';
import { formatCompact, formatRelative } from '@/lib/format';
import { toast, withToast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { agentService } from '@/services';
import { useAgentStore } from '@/stores/agent-store';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useContentStore } from '@/stores/content-store';
import type { AgentIntent, AgentMessage, AutomationExecution, AutomationRule } from '@/types/agent.types';
import { AutomationRunDrawer } from '../components/automation-run';
import { CADENCE_LABEL, RuleDialog } from '../components/rule-dialog';

const INTENTS: { intent: AgentIntent; label: string; icon: React.ReactNode; prompt: string }[] = [
  { intent: 'write_post', label: 'Write a post', icon: <FileText />, prompt: 'Write a LinkedIn post about autonomous haulage safety' },
  { intent: 'plan_campaign', label: 'Plan a campaign', icon: <CalendarDays />, prompt: 'Plan a campaign for our Q2 operational excellence push' },
  { intent: 'generate_ideas', label: 'Generate ideas', icon: <Sparkles />, prompt: 'Generate ideas for mining innovation content' },
  { intent: 'analyse_performance', label: 'Analyse performance', icon: <BarChart3 />, prompt: 'Analyse our performance over the last 30 days' },
];
const KIND_ICON: Record<AutomationRule['kind'], React.ReactNode> = { planning: <CalendarDays />, creation: <Layers />, scheduling: <CalendarDays />, publishing: <Send />, summary: <BarChart3 /> };

function guessIntent(text: string): AgentIntent {
  const t = text.toLowerCase();
  if (/\b(analy[sz]e|performance|results|how did)\b/.test(t)) return 'analyse_performance';
  if (/\b(campaign|plan)\b/.test(t)) return 'plan_campaign';
  if (/\b(ideas?|brainstorm)\b/.test(t)) return 'generate_ideas';
  if (/\b(write|post|draft|caption|article)\b/.test(t)) return 'write_post';
  return 'general';
}

export default function AiAgentPage() {
  const { can } = usePermissions();
  const settings = useAgentStore((s) => s.settings);
  const [exec, setExec] = useState<AutomationExecution | null>(null);
  const [runOpen, setRunOpen] = useState(false);
  const [running, setRunning] = useState(false);

  const run = async (ruleId: string | null = null) => {
    setRunning(true);
    setRunOpen(true);
    try {
      const res = await agentService.runAutomation({ ruleId, onUpdate: setExec });
      toast.success('Automation complete', { description: res.summary });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Automation failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="AI Agent"
        description="Your intelligent marketing assistant."
        actions={
          <>
            {can('agent.run') && (
              <Button size="lg" onClick={() => run()} loading={running}>
                <Spark className="size-4" /> Run Automation
              </Button>
            )}
            <Button asChild variant="outline" size="lg">
              <Link to="/ai-agent/settings">
                <Settings className="size-4" /> Agent Settings
              </Link>
            </Button>
          </>
        }
      />
      <MasterPause />
      <Stagger className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        <StaggerItem className="space-y-6">
          <AgentChat />
          <RecentAgentActivity />
        </StaggerItem>
        <StaggerItem className="space-y-6">
          <AutomationCard onRun={run} running={running} />
          <AgentInsights />
          <p className="text-xs text-fg-subtle">
            Mode: <span className="text-fg">{settings.mode === 'controlled' ? 'Controlled (recommended)' : settings.mode === 'full' ? 'Full autonomy' : 'Assisted'}</span> · Limits {settings.dailyLimit}/day, {settings.weeklyLimit}/week ·{' '}
            <Link to="/ai-agent/settings" className="underline-offset-4 hover:underline">Change</Link>
          </p>
        </StaggerItem>
      </Stagger>
      <AutomationRunDrawer exec={exec} open={runOpen} onOpenChange={setRunOpen} />
    </PageContainer>
  );
}

function MasterPause() {
  const paused = useAgentStore((s) => s.settings.publishingPaused);
  const { can } = usePermissions();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <div className={cn('mb-6 flex flex-col gap-3 rounded-[var(--radius-md)] border px-5 py-4 sm:flex-row sm:items-center sm:justify-between', paused ? 'border-warning/40 bg-warning-soft' : 'border-line bg-surface')}>
        <p className="text-sm text-fg">
          {paused ? (
            <><strong className="font-medium">Autonomous publishing is paused.</strong> The agent can still draft, but nothing it creates will publish until you resume.</>
          ) : (
            <>Master pause: <span className="text-fg-muted">stop all agent publishing immediately. Human-scheduled content is unaffected.</span></>
          )}
        </p>
        {paused ? (
          <Button size="sm" variant="outline" disabled={!can('agent.configure')} onClick={() => void withToast(() => agentService.setPublishingPaused(false), 'Agent publishing resumed')}>
            <Play className="size-4" /> Resume
          </Button>
        ) : (
          <Button size="sm" variant="danger" disabled={!can('agent.run')} onClick={() => setConfirm(true)}>
            <Pause className="size-4" /> Pause all agent publishing
          </Button>
        )}
      </div>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Pause all agent publishing?" confirmLabel="Pause now" description="Scheduled agent content will be held and the agent will not publish anything until resumed. Drafting and human-scheduled posts continue." onConfirm={async () => void (await withToast(() => agentService.setPublishingPaused(true), 'Agent publishing paused'))} />
    </>
  );
}

function AgentChat() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const messages = useAgentStore((s) => s.messages);
  const clear = useAgentStore((s) => s.clearMessages);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState<Set<string>>(() => new Set(messages.map((m) => m.id)));
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), [messages.length, busy]);

  const ask = async (prompt: string, intent?: AgentIntent) => {
    if (!prompt.trim() || busy) return;
    setBusy(true);
    setText('');
    try {
      await agentService.ask(prompt.trim(), intent ?? guessIntent(prompt));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'SIGNAL could not respond.');
    } finally {
      setBusy(false);
    }
  };
  const save = async (m: AgentMessage, open: boolean) => {
    const c = await withToast(() => agentService.saveDraft(m.id), 'Draft saved to Content Studio');
    if (c && open) navigate(`/content-studio/content/${c.id}/edit`);
  };

  return (
    <Card className="relative overflow-hidden p-6 sm:p-10">
      <DuneArt className="pointer-events-none absolute -right-10 top-0 hidden h-[300px] w-[48%] opacity-90 md:block" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Spark className="size-6 text-accent" />
            <SectionLabel as="p">SIGNAL AI</SectionLabel>
          </div>
          {messages.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clear}>
              <Trash2 className="size-4" /> Clear conversation
            </Button>
          )}
        </div>
        {messages.length === 0 && (
          <>
            <h2 className="mt-5 text-[28px] font-light leading-tight text-fg sm:text-[34px]">What would you like to create today?</h2>
            <p className="mt-2 text-lg text-fg-muted">Create content, plan campaigns, write drafts and more.</p>
          </>
        )}
        {messages.length > 0 && (
          <div className="mt-5 max-h-[460px] space-y-5 overflow-y-auto pr-2 scrollbar-thin" aria-live="polite">
            {messages.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { ease: EASE.entrance } }} className={cn('max-w-[92%]', m.role === 'user' ? 'ml-auto' : '')}>
                {m.role === 'user' ? (
                  <p className="rounded-[var(--radius-md)] bg-carbon px-4 py-3 text-sm text-white">{m.text}</p>
                ) : (
                  <div className="rounded-[var(--radius-md)] border border-line bg-surface-raised p-4">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-fg">
                      {typed.has(m.id) ? m.text : <TypewriterText text={m.text} onDone={() => setTyped((s) => new Set(s).add(m.id))} />}
                    </div>
                    {m.draft && typed.has(m.id) && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-[var(--radius-sm)] bg-surface-muted p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-fg">{m.draft.title}</p>
                          <ChannelLabel channel={m.draft.channel} className="text-xs" />
                        </div>
                        <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm text-fg-muted">{m.draft.body}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {m.savedContentId ? (
                            <Button asChild size="sm" variant="outline">
                              <Link to={`/content-studio/content/${m.savedContentId}`}>View in Content Studio <ArrowRight className="size-4" /></Link>
                            </Button>
                          ) : (
                            can('content.create') && (
                              <>
                                <Button size="sm" variant="outline" onClick={() => save(m, false)}>Save as draft</Button>
                                <Button size="sm" onClick={() => save(m, true)}>Edit draft</Button>
                              </>
                            )
                          )}
                        </div>
                      </motion.div>
                    )}
                    <p className="mt-3 text-[11px] text-fg-subtle">Simulated AI response · {formatRelative(m.createdAt)}</p>
                  </div>
                )}
              </motion.div>
            ))}
            {busy && (
              <div className="flex items-center gap-3 text-sm text-fg-muted">
                <ProcessingDot /> SIGNAL is thinking…
              </div>
            )}
            <div ref={end} />
          </div>
        )}
        <form
          className="relative mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(text);
          }}
        >
          <label htmlFor="agent-ask" className="sr-only">Ask SIGNAL anything</label>
          <input id="agent-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask SIGNAL anything…" maxLength={500} className="h-16 w-full rounded-[var(--radius-md)] border border-line-strong bg-surface-raised pl-6 pr-16 text-base text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none" />
          <Button type="submit" variant="ghost" size="icon" className="absolute right-3 top-3 text-accent" aria-label="Send" disabled={!text.trim() || busy}>
            <Send className="size-5" />
          </Button>
        </form>
        <div className="mt-5 flex flex-wrap gap-3">
          {INTENTS.map((i) => (
            <button key={i.intent} type="button" disabled={busy} onClick={() => ask(i.prompt, i.intent)} className="inline-flex items-center gap-2.5 rounded-[var(--radius-md)] border border-line-strong bg-surface-raised px-5 py-3 text-sm text-fg transition-colors hover:border-accent disabled:opacity-50 [&_svg]:size-4 [&_svg]:text-fg-muted">
              {i.icon}
              {i.label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

function AutomationCard({ onRun, running }: { onRun: (ruleId: string) => void; running: boolean }) {
  const { can } = usePermissions();
  const settings = useAgentStore((s) => s.settings);
  const rules = useAgentStore((s) => s.rules);
  const [editing, setEditing] = useState<AutomationRule | null | 'new'>(null);
  const [deleting, setDeleting] = useState<AutomationRule | null>(null);
  const configure = can('agent.configure');
  return (
    <Card className="p-6 sm:p-7">
      <CardHeader
        title="Automation"
        description="Let the agent create and publish content for you."
        action={<Switch checked={settings.automationEnabled} disabled={!configure} onCheckedChange={(v) => void withToast(() => agentService.updateSettings({ automationEnabled: v }), v ? 'Automation enabled' : 'Automation turned off')} label="Automation" />}
      />
      <ul className={cn('mt-4 divide-y divide-line', !settings.automationEnabled && 'opacity-60')}>
        {rules.map((r) => (
          <li key={r.id} className="flex items-center gap-4 py-3.5">
            <span className="text-fg-muted [&_svg]:size-5">{KIND_ICON[r.kind]}</span>
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => configure && setEditing(r)} disabled={!configure}>
              <span className="block truncate text-fg">{r.name}</span>
              <span className="block text-xs text-fg-muted">{r.status === 'paused' ? 'Paused' : r.lastRunAt ? `Last run ${formatRelative(r.lastRunAt)}` : 'Not run yet'}</span>
            </button>
            <span className="text-sm text-fg-muted">{CADENCE_LABEL[r.cadence]}</span>
            <DropdownMenu
              label={`Actions for ${r.name}`}
              trigger={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${r.name}`}>{configure ? <MoreHorizontal className="size-4" /> : <ChevronRight className="size-4" />}</Button>}
              items={[
                { label: 'Run now', icon: <Play />, disabled: !can('agent.run') || running || !settings.automationEnabled || r.status === 'paused', hint: !settings.automationEnabled ? 'Automation off' : undefined, onSelect: () => onRun(r.id) },
                ...(configure
                  ? [
                      { label: 'Edit', icon: <Settings />, onSelect: () => setEditing(r) },
                      { label: r.status === 'active' ? 'Pause rule' : 'Activate rule', icon: r.status === 'active' ? <Pause /> : <Play />, onSelect: () => void withToast(() => agentService.saveRule({ ...r, status: r.status === 'active' ? 'paused' : 'active' }), r.status === 'active' ? 'Rule paused' : 'Rule activated') },
                      { label: 'Delete', icon: <Trash2 />, danger: true, separatorBefore: true, onSelect: () => setDeleting(r) },
                    ]
                  : []),
              ]}
            />
          </li>
        ))}
      </ul>
      {configure && (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setEditing('new')}>
          <Plus className="size-4" /> Add rule
        </Button>
      )}
      <RuleDialog open={editing !== null} rule={editing === 'new' ? null : editing} onOpenChange={(o) => !o && setEditing(null)} />
      <ConfirmDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} title="Delete this rule?" confirmLabel="Delete rule" description={`“${deleting?.name}” will stop running. Past execution history is kept.`} onConfirm={async () => void (await withToast(() => agentService.removeRule(deleting!.id), 'Rule deleted'))} />
    </Card>
  );
}

function AgentInsights() {
  const contents = useContentStore((s) => s.contents);
  const records = useAnalyticsStore((s) => s.records);
  const executions = useAgentStore((s) => s.executions);
  const { created, onBrand, reach, series } = useMemo(() => {
    const agentContent = contents.filter((c) => c.source === 'agent' || c.source === 'ai_assistant');
    const ids = new Set(agentContent.map((c) => c.id));
    const recs = records.filter((r) => ids.has(r.contentId));
    const blocked = executions.reduce((n, e) => n + e.blocked.length, 0);
    const generated = executions.reduce((n, e) => n + e.generatedContentIds.length, 0) + blocked;
    const sorted = [...recs].sort((a, b) => a.publishedOn.localeCompare(b.publishedOn));
    let sum = 0;
    return {
      created: agentContent.length,
      onBrand: generated ? (generated - blocked) / generated : null,
      reach: lifetimeTotals(recs).reach,
      series: sorted.map((r) => ({ label: r.publishedOn, value: (sum += r.reach) })),
    };
  }, [contents, records, executions]);
  return (
    <Card className="p-6 sm:p-7">
      <CardHeader title="Agent Insights" />
      <dl className="mt-5 grid grid-cols-3">
        <div><dd className="type-metric-sm text-fg">{created}</dd><dt className="mt-1 text-xs text-fg-muted">Pieces created</dt></div>
        <div className="border-l border-line pl-4"><dd className="type-metric-sm text-fg">{onBrand === null ? '—' : `${Math.round(onBrand * 100)}%`}</dd><dt className="mt-1 text-xs text-fg-muted">Passed validation</dt></div>
        <div className="border-l border-line pl-4"><dd className="type-metric-sm text-fg">{formatCompact(reach)}</dd><dt className="mt-1 text-xs text-fg-muted">Est. reach</dt></div>
      </dl>
      {series.length > 1 ? <div className="mt-4"><AreaChart data={series} height={110} showAxes={false} valueFormatter={formatCompact} ariaLabel="Cumulative estimated reach of AI-created content" /></div> : <p className="mt-5 text-sm text-fg-muted">Reach appears once AI-created content is published.</p>}
      <SimulatedNote className="mt-3">“Passed validation” is the share of agent drafts not blocked by your restrictions — a rule check, not a quality score. Simulated estimates.</SimulatedNote>
    </Card>
  );
}

function RecentAgentActivity() {
  const executions = useAgentStore((s) => s.executions);
  const recent = executions.slice(0, 4);
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader title="Recent Agent Activity" action={<Link to="/ai-agent/activity" className="inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent">View all <ArrowRight className="size-4" /></Link>} />
      {recent.length === 0 ? (
        <p className="mt-5 text-sm text-fg-muted">No agent runs yet. Run an automation to see results here.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          <AnimatePresence initial={false}>
            {recent.map((e) => (
              <motion.li key={e.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-5 py-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-accent text-fg [&_svg]:size-5">{e.status === 'running' ? <ProcessingDot /> : <FileText />}</span>
                <Link to={`/ai-agent/activity?run=${e.id}`} className="min-w-0 flex-1">
                  <span className="block truncate text-fg hover:text-accent">{e.trigger === 'rule' ? 'Rule run' : 'Manual run'} · {e.status === 'running' ? 'in progress' : e.status}</span>
                  <span className="block truncate text-sm text-fg-muted">{e.summary || 'Working…'}</span>
                </Link>
                <span className="shrink-0 text-sm text-fg-muted">{formatRelative(e.startedAt)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  );
}
