import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useBlocker } from 'react-router';
import { z } from 'zod';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { ConfirmDialog } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Badge, Checkbox, RadioGroup, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { LANGUAGES } from '@/config/app.config';
import { CHANNELS } from '@/config/channels.config';
import { usePermissions } from '@/hooks/use-permissions';
import { MANDATORY_CATEGORIES, MANDATORY_CATEGORY_IDS } from '@/lib/approval';
import { toast } from '@/lib/toast';
import { splitList } from '@/lib/utils';
import { agentService } from '@/services';
import { useAgentStore } from '@/stores/agent-store';
import type { AgentSettings } from '@/types/agent.types';
import type { ChannelId } from '@/types/channel.types';

const time = z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM.');
const schema = z
  .object({
    mode: z.enum(['assisted', 'controlled', 'full']),
    generationMode: z.enum(['on_brand', 'general']),
    brandVoice: z.string().trim().min(2, 'Describe the brand voice.'),
    audience: z.string().trim().min(3, 'Describe the audience.'),
    objectives: z.string(),
    themes: z.string(),
    sources: z.string(),
    channels: z.array(z.string()).min(1, 'Choose at least one channel.'),
    frequency: z.enum(['daily', 'three_per_week', 'weekly']),
    windowStart: time,
    windowEnd: time,
    approvalForAll: z.boolean(),
    prohibitedTopics: z.string(),
    restrictedCategories: z.string(),
    guardrails: z.string(),
    languages: z.array(z.string()).min(1, 'Choose at least one language.'),
    dailyLimit: z.number({ message: 'Enter a number.' }).int().min(0).max(20, 'Maximum 20 per day.'),
    weeklyLimit: z.number({ message: 'Enter a number.' }).int().min(0).max(60, 'Maximum 60 per week.'),
  })
  .refine((v) => v.windowEnd > v.windowStart, { path: ['windowEnd'], message: 'The window must end after it starts.' })
  .refine((v) => v.weeklyLimit >= v.dailyLimit, { path: ['weeklyLimit'], message: 'The weekly limit cannot be lower than the daily limit.' });
type Values = z.infer<typeof schema>;

const toValues = (s: AgentSettings): Values => ({
  ...s,
  objectives: s.objectives.join('\n'),
  themes: s.themes.join(', '),
  sources: s.sources.join('\n'),
  prohibitedTopics: s.prohibitedTopics.join('\n'),
  restrictedCategories: s.restrictedCategories.join('\n'),
  guardrails: s.guardrails.join('\n'),
});
const lines = (v: string) => v.split(/\n|,/).map((x) => x.trim()).filter(Boolean);

export default function AgentSettingsPage() {
  const settings = useAgentStore((s) => s.settings);
  const { can } = usePermissions();
  const readOnly = !can('agent.configure');
  const initial = useMemo(() => toValues(settings), [settings]);
  const { register, control, handleSubmit, reset, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial });
  const mode = useWatch({ control, name: 'mode' });
  useEffect(() => reset(initial), [initial, reset]);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => formState.isDirty && currentLocation.pathname !== nextLocation.pathname);

  const submit = handleSubmit(
    (v) => {
      try {
        agentService.updateSettings({
          ...v,
          channels: v.channels as ChannelId[],
          objectives: lines(v.objectives),
          themes: splitList(v.themes),
          sources: lines(v.sources),
          prohibitedTopics: lines(v.prohibitedTopics),
          restrictedCategories: lines(v.restrictedCategories),
          guardrails: lines(v.guardrails),
        });
        toast.success('Agent settings saved', { description: 'They apply to the next automation run.' });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Could not save settings.');
      }
    },
    () => toast.error('Please fix the highlighted fields.'),
  );

  return (
    <PageContainer>
      <PageHeader
        back={{ to: '/ai-agent', label: 'AI Agent' }}
        title="Agent Settings"
        description="Define how much the agent may do on its own — and where it must stop."
        actions={
          !readOnly && (
            <>
              <Button variant="outline" size="lg" disabled={!formState.isDirty} onClick={() => reset(initial)}>Cancel</Button>
              <Button size="lg" onClick={submit} disabled={!formState.isDirty}>Save settings</Button>
            </>
          )
        }
      />
      {readOnly && <p className="mb-6 rounded-[var(--radius-md)] bg-surface-muted px-5 py-4 text-sm text-fg-muted">Your role can view agent settings but not change them.</p>}
      <form onSubmit={submit} noValidate>
        <fieldset disabled={readOnly} className="grid gap-6 xl:grid-cols-2">
          <Card className="space-y-5 p-6 sm:p-8 xl:col-span-2">
            <CardHeader title="Autonomy mode" description="Every mode keeps human approval for sensitive categories." />
            <Controller control={control} name="mode" render={({ field }) => (
              <RadioGroup
                label="Autonomy mode"
                value={field.value}
                onValueChange={field.onChange}
                className="grid gap-3 lg:grid-cols-3"
                options={[
                  { value: 'assisted', label: 'Assisted', description: 'The agent drafts and suggests. Every item needs human approval and it never publishes on its own.' },
                  { value: 'controlled', label: 'Controlled', badge: <Badge tone="accent">Recommended</Badge>, description: 'Low-risk content inside your rules is auto-approved and scheduled within limits. Sensitive content always goes to a person.' },
                  { value: 'full', label: 'Full autonomy', description: 'Low-risk content may publish immediately within limits. Mandatory categories still require approval; the master pause still applies.' },
                ]}
              />
            )} />
            {mode === 'full' && <p role="note" className="rounded-[var(--radius-sm)] bg-warning-soft px-4 py-3 text-sm text-fg">Full autonomy lets the agent publish without a person reviewing each post. Use strict limits and keep the master pause within reach.</p>}
            <Controller control={control} name="approvalForAll" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} label="Require human approval for all agent content (overrides the mode)" />} />
          </Card>

          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Brand & audience" />
            <Controller control={control} name="generationMode" render={({ field }) => (
              <Field label="Generation mode"><Select value={field.value} onValueChange={field.onChange} options={[{ value: 'on_brand', label: 'On brand (use brand guidelines)' }, { value: 'general', label: 'General' }]} /></Field>
            )} />
            <Field label="Brand voice" required error={formState.errors.brandVoice?.message}><Input {...register('brandVoice')} /></Field>
            <Field label="Target audience" required error={formState.errors.audience?.message}><Textarea rows={2} {...register('audience')} /></Field>
            <Field label="Objectives" hint="One per line."><Textarea rows={3} {...register('objectives')} /></Field>
            <Field label="Content themes" hint="Comma separated."><Input {...register('themes')} /></Field>
            <Field label="Approved sources" hint="One per line. The agent only references these."><Textarea rows={3} {...register('sources')} /></Field>
          </Card>

          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Channels & cadence" />
            <Controller control={control} name="channels" render={({ field, fieldState }) => (
              <fieldset>
                <legend className="mb-2 text-sm text-fg">Channels</legend>
                <div className="grid grid-cols-2 gap-2">{(Object.keys(CHANNELS) as ChannelId[]).map((c) => <Checkbox key={c} checked={field.value.includes(c)} onCheckedChange={(v) => field.onChange(v ? [...field.value, c] : field.value.filter((x) => x !== c))} label={CHANNELS[c].label} />)}</div>
                {fieldState.error && <p role="alert" className="mt-1 text-xs text-danger">{fieldState.error.message}</p>}
              </fieldset>
            )} />
            <Controller control={control} name="frequency" render={({ field }) => (
              <Field label="Posting frequency"><Select value={field.value} onValueChange={field.onChange} options={[{ value: 'daily', label: 'Daily' }, { value: 'three_per_week', label: '3× per week' }, { value: 'weekly', label: 'Weekly' }]} /></Field>
            )} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Posting window from" error={formState.errors.windowStart?.message}><Input type="time" {...register('windowStart')} /></Field>
              <Field label="To" error={formState.errors.windowEnd?.message}><Input type="time" {...register('windowEnd')} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Daily publishing limit" error={formState.errors.dailyLimit?.message}><Input type="number" min={0} max={20} {...register('dailyLimit', { valueAsNumber: true })} /></Field>
              <Field label="Weekly publishing limit" error={formState.errors.weeklyLimit?.message}><Input type="number" min={0} max={60} {...register('weeklyLimit', { valueAsNumber: true })} /></Field>
            </div>
            <Controller control={control} name="languages" render={({ field, fieldState }) => (
              <fieldset>
                <legend className="mb-2 text-sm text-fg">Languages</legend>
                <div className="grid grid-cols-2 gap-2">{LANGUAGES.map((l) => <Checkbox key={l.value} checked={field.value.includes(l.value)} onCheckedChange={(v) => field.onChange(v ? [...field.value, l.value] : field.value.filter((x) => x !== l.value))} label={l.label} />)}</div>
                {fieldState.error && <p role="alert" className="mt-1 text-xs text-danger">{fieldState.error.message}</p>}
              </fieldset>
            )} />
          </Card>

          <Card className="space-y-5 p-6 sm:p-8 xl:col-span-2">
            <CardHeader title="Guardrails" description="The agent checks every draft against these before anything is scheduled." />
            <div className="grid gap-5 lg:grid-cols-3">
              <Field label="Prohibited topics" hint="One per line. Drafts touching these are blocked."><Textarea rows={4} {...register('prohibitedTopics')} /></Field>
              <Field label="Restricted categories" hint="One per line. Always routed to a person."><Textarea rows={4} {...register('restrictedCategories')} /></Field>
              <Field label="Additional guardrails" hint="One per line."><Textarea rows={4} {...register('guardrails')} /></Field>
            </div>
            <div className="rounded-[var(--radius-sm)] bg-surface-muted p-5">
              <p className="flex items-center gap-2 text-sm text-fg"><ShieldCheck className="size-4 text-success" /> Mandatory approval categories (cannot be disabled)</p>
              <ul className="mt-3 flex flex-wrap gap-2">{MANDATORY_CATEGORY_IDS.map((c) => <li key={c}><Badge>{MANDATORY_CATEGORIES[c].label}</Badge></li>)}</ul>
            </div>
          </Card>
        </fieldset>
      </form>
      <ConfirmDialog open={blocker.state === 'blocked'} onOpenChange={(o) => !o && blocker.state === 'blocked' && blocker.reset()} title="Discard unsaved changes?" confirmLabel="Discard" description="Your agent settings changes have not been saved." onConfirm={() => { if (blocker.state === 'blocked') blocker.proceed(); }} />
    </PageContainer>
  );
}
