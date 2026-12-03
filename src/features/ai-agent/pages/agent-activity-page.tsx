import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { EmptyState, Pagination } from '@/components/shared/feedback';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useAgentStore } from '@/stores/agent-store';
import { useContentStore } from '@/stores/content-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { AutomationExecution } from '@/types/agent.types';
import { ExecutionOutcome, ExecutionSteps } from '../components/automation-run';

const TONE = { running: 'info', completed: 'success', failed: 'danger', halted: 'warning' } as const;
const PAGE = 10;

export default function AgentActivityPage() {
  const [params] = useSearchParams();
  const tz = useTimeZone();
  const executions = useAgentStore((s) => s.executions);
  const rules = useAgentStore((s) => s.rules);
  const [status, setStatus] = useState('all');
  const [openId, setOpenId] = useState<string | null>(params.get('run'));
  const [page, setPage] = useState(1);
  const list = useMemo(() => executions.filter((e) => status === 'all' || e.status === status), [executions, status]);
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE));
  const visible = list.slice((Math.min(page, pageCount) - 1) * PAGE, Math.min(page, pageCount) * PAGE);

  return (
    <PageContainer>
      <PageHeader back={{ to: '/ai-agent', label: 'AI Agent' }} title="Agent Activity" description="Every automation run, step by step — what was generated, blocked, sent for approval, scheduled or published." actions={<Select aria-label="Filter by status" value={status} onValueChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: 'all', label: 'All runs' }, { value: 'completed', label: 'Completed' }, { value: 'failed', label: 'Failed' }, { value: 'running', label: 'Running' }]} />} />
      <Card className="p-2 sm:p-4">
        {visible.length === 0 ? (
          <EmptyState title="No automation runs" description="Run an automation from the AI Agent page." />
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((e) => (
              <Row key={e.id} exec={e} tz={tz} ruleName={rules.find((r) => r.id === e.ruleId)?.name} open={openId === e.id} onToggle={() => setOpenId(openId === e.id ? null : e.id)} />
            ))}
          </ul>
        )}
      </Card>
      <div className="mt-4">
        <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} onPage={setPage} total={list.length} label="runs" />
      </div>
    </PageContainer>
  );
}

function Row({ exec, tz, ruleName, open, onToggle }: { exec: AutomationExecution; tz: string; ruleName?: string; open: boolean; onToggle: () => void }) {
  const contents = useContentStore((s) => s.contents);
  const ids = [...new Set([...exec.generatedContentIds, ...exec.publishedContentIds])];
  return (
    <li>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-4 px-4 py-4 text-left hover:bg-surface-muted/60">
        <div className="min-w-0 flex-1">
          <p className="text-fg">{exec.trigger === 'rule' ? `Rule: ${ruleName ?? 'deleted rule'}` : 'Manual run'} <span className="text-fg-muted">· {exec.mode} mode</span></p>
          <p className="truncate text-sm text-fg-muted">{exec.summary || 'In progress…'}</p>
        </div>
        <span className="hidden text-sm text-fg-muted sm:block">{formatDateTime(exec.startedAt, tz)}</span>
        <Badge tone={TONE[exec.status]}>{exec.status}</Badge>
        <ChevronDown className={cn('size-4 text-fg-muted transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-6 px-4 pb-6 lg:grid-cols-2">
              <ExecutionSteps exec={exec} />
              <div className="space-y-4">
                <ExecutionOutcome exec={exec} />
                {ids.length > 0 && (
                  <ul className="space-y-1 text-sm">
                    {ids.map((id) => {
                      const c = contents.find((x) => x.id === id);
                      return <li key={id}>{c ? <Link to={`/content-studio/content/${id}`} className="text-fg underline-offset-4 hover:text-accent hover:underline">{c.title}</Link> : <span className="text-fg-subtle">Deleted content</span>}</li>;
                    })}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
