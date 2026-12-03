import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Checkbox, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { toast } from '@/lib/toast';
import { agentService } from '@/services';
import type { AutomationRule } from '@/types/agent.types';
import type { ChannelId } from '@/types/channel.types';

export const KIND_LABEL: Record<AutomationRule['kind'], string> = { planning: 'Content planning', creation: 'Content creation', scheduling: 'Scheduling', publishing: 'Publishing', summary: 'Performance summary' };
export const CADENCE_LABEL: Record<AutomationRule['cadence'], string> = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', on_demand: 'On demand', scheduled: 'Scheduled' };

const schema = z.object({
  name: z.string().trim().min(3, 'Name the rule (at least 3 characters).').max(60),
  kind: z.enum(['planning', 'creation', 'scheduling', 'publishing', 'summary']),
  cadence: z.enum(['daily', 'weekly', 'monthly', 'on_demand', 'scheduled']),
  channels: z.array(z.string()),
  description: z.string().max(200),
  active: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function RuleDialog({ rule, open, onOpenChange }: { rule: AutomationRule | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { register, control, handleSubmit, reset, formState } = useForm<Values>({ resolver: zodResolver(schema) });
  useEffect(() => {
    if (open) reset(rule ? { name: rule.name, kind: rule.kind, cadence: rule.cadence, channels: rule.channels, description: rule.description, active: rule.status === 'active' } : { name: '', kind: 'creation', cadence: 'weekly', channels: ['linkedin'], description: '', active: true });
  }, [open, rule, reset]);
  const submit = handleSubmit((v) => {
    try {
      agentService.saveRule({ id: rule?.id, name: v.name.trim(), kind: v.kind, cadence: v.cadence, channels: v.channels as ChannelId[], description: v.description.trim(), status: v.active ? 'active' : 'paused' });
      toast.success(rule ? 'Rule updated' : 'Rule created');
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save the rule.');
    }
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={rule ? 'Edit automation rule' : 'New automation rule'} description="Cadences are simulated in this prototype — use Run now to execute a rule." footer={<><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={submit}>{rule ? 'Save rule' : 'Create rule'}</Button></>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Name" required error={formState.errors.name?.message}>
          <Input {...register('name')} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Controller control={control} name="kind" render={({ field }) => <Field label="Type"><Select value={field.value} onValueChange={field.onChange} options={Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label }))} /></Field>} />
          <Controller control={control} name="cadence" render={({ field }) => <Field label="Cadence"><Select value={field.value} onValueChange={field.onChange} options={Object.entries(CADENCE_LABEL).map(([value, label]) => ({ value, label }))} /></Field>} />
        </div>
        <Controller control={control} name="channels" render={({ field }) => (
          <fieldset>
            <legend className="mb-2 text-sm text-fg">Channels</legend>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CHANNELS) as ChannelId[]).map((c) => <Checkbox key={c} checked={field.value?.includes(c) ?? false} onCheckedChange={(v) => field.onChange(v ? [...(field.value ?? []), c] : (field.value ?? []).filter((x) => x !== c))} label={CHANNELS[c].label} />)}
            </div>
          </fieldset>
        )} />
        <Field label="Description" error={formState.errors.description?.message}>
          <Textarea rows={2} {...register('description')} />
        </Field>
        <Controller control={control} name="active" render={({ field }) => <Switch checked={field.value ?? true} onCheckedChange={field.onChange} label="Rule active" />} />
      </form>
    </Dialog>
  );
}
