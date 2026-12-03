import { Check, CircleAlert, Minus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';
import { ProcessingDot } from '@/components/motion/motion';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { EASE } from '@/config/motion.config';
import { cn } from '@/lib/utils';
import type { AutomationExecution, ExecutionStep } from '@/types/agent.types';

const MODE_LABEL = { assisted: 'Assisted', controlled: 'Controlled', full: 'Full autonomy' } as const;

export function StepIcon({ status }: { status: ExecutionStep['status'] }) {
  if (status === 'running') return <ProcessingDot label="Running" />;
  if (status === 'done') return <Check className="size-4 text-success" aria-label="Done" />;
  if (status === 'failed') return <CircleAlert className="size-4 text-danger" aria-label="Failed" />;
  if (status === 'skipped') return <Minus className="size-4 text-fg-subtle" aria-label="Skipped" />;
  return <span className="block size-2 rounded-full bg-line-strong" aria-label="Pending" />;
}

export function ExecutionSteps({ exec }: { exec: AutomationExecution }) {
  return (
    <ol className="space-y-1" aria-live="polite">
      {exec.steps.map((s, i) => (
        <motion.li key={s.key} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04, ease: EASE.entrance } }} className={cn('flex gap-4 rounded-[var(--radius-sm)] px-3 py-3', s.status === 'running' && 'bg-surface-muted')}>
          <span className="flex size-5 shrink-0 items-center justify-center pt-0.5">
            <StepIcon status={s.status} />
          </span>
          <div className="min-w-0">
            <p className={cn('text-sm', s.status === 'pending' ? 'text-fg-muted' : 'text-fg')}>{s.label}</p>
            <AnimatePresence>{s.detail && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-xs text-fg-muted">{s.detail}</motion.p>}</AnimatePresence>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

export function ExecutionOutcome({ exec }: { exec: AutomationExecution }) {
  const rows = [
    ['Drafts generated', exec.generatedContentIds.length],
    ['Sent for approval', exec.approvalContentIds.length],
    ['Scheduled', exec.scheduledContentIds.length],
    ['Published (simulated)', exec.publishedContentIds.length],
  ] as const;
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3">
        {rows.map(([l, v]) => (
          <div key={l} className="rounded-[var(--radius-sm)] bg-surface-muted p-3">
            <dd className="type-metric-sm text-fg">{v}</dd>
            <dt className="text-xs text-fg-muted">{l}</dt>
          </div>
        ))}
      </dl>
      {exec.blocked.length > 0 && (
        <div className="rounded-[var(--radius-sm)] bg-warning-soft p-4 text-sm">
          <p className="text-fg">Blocked by your restrictions</p>
          <ul className="mt-2 space-y-1 text-fg-muted">
            {exec.blocked.map((b, i) => (
              <li key={i}>
                “{b.title}” — {b.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
      {exec.summary && <p className="text-sm text-fg">{exec.summary}</p>}
    </div>
  );
}

export function AutomationRunDrawer({ exec, open, onOpenChange }: { exec: AutomationExecution | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const running = exec?.status === 'running';
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={running ? 'Running automation…' : exec?.status === 'failed' ? 'Automation failed' : 'Automation complete'}
      description={exec ? `${MODE_LABEL[exec.mode]} mode · simulated execution` : undefined}
      footer={
        <>
          <Button asChild variant="outline">
            <Link to="/ai-agent/activity">View history</Link>
          </Button>
          <Button onClick={() => onOpenChange(false)}>{running ? 'Run in background' : 'Done'}</Button>
        </>
      }
    >
      {exec && (
        <div className="space-y-6">
          <ExecutionSteps exec={exec} />
          {!running && <ExecutionOutcome exec={exec} />}
          {!running && exec.approvalContentIds.length > 0 && (
            <Link to="/content-studio" className="inline-block text-sm text-accent-strong underline-offset-4 hover:underline">
              Review content awaiting approval
            </Link>
          )}
        </div>
      )}
    </Drawer>
  );
}
