import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { EmptyState } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Checkbox, RadioGroup } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { ROLES } from '@/config/permissions.config';
import { IMAGE_POOL } from '@/data/seed/content';
import { usePermissions } from '@/hooks/use-permissions';
import { useTodayKey } from '@/hooks/use-shared-data';
import { addDaysKey } from '@/lib/analytics';
import { toast } from '@/lib/toast';
import { cn, uid } from '@/lib/utils';
import { campaignService } from '@/services';
import { useCampaignStore } from '@/stores/campaign-store';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { Campaign, CampaignPlanItem } from '@/types/campaign.types';
import type { ChannelId } from '@/types/channel.types';
import { CONTENT_TYPE_IDS, CONTENT_TYPES } from '@/features/content-studio/content-meta';

const CHANNEL_IDS = Object.keys(CHANNELS) as ChannelId[];
const schema = z
  .object({
    name: z.string().trim().min(3, 'Name the campaign (at least 3 characters).').max(80),
    description: z.string().trim().min(5, 'Add a short description.').max(200, 'Keep it under 200 characters.'),
    objective: z.string().trim().min(5, 'What should this campaign achieve?'),
    audience: z.string().trim().min(3, 'Who is it for?'),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date.'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose an end date.'),
    channels: z.array(z.enum(['linkedin', 'instagram', 'x', 'youtube', 'facebook', 'blog', 'newsletter'])).min(1, 'Choose at least one channel.'),
    memberIds: z.array(z.string()),
    coverImage: z.string().min(1),
    contentRequirements: z.string().max(600),
    status: z.enum(['draft', 'scheduled', 'active']),
  })
  .refine((v) => v.endDate >= v.startDate, { path: ['endDate'], message: 'The end date must be on or after the start date.' });
type Values = z.infer<typeof schema>;

export default function CampaignFormPage() {
  const { id } = useParams();
  const campaign = useCampaignStore((s) => (id ? s.campaigns.find((c) => c.id === id) : undefined));
  const navigate = useNavigate();
  if (id && !campaign)
    return (
      <PageContainer>
        <PageHeader title="Campaign not found" back={{ to: '/campaigns', label: 'Campaigns' }} />
        <EmptyState title="This campaign no longer exists" action={<Button onClick={() => navigate('/campaigns')}>Back to Campaigns</Button>} />
      </PageContainer>
    );
  return <CampaignForm key={id ?? 'new'} campaign={campaign} />;
}

function CampaignForm({ campaign }: { campaign?: Campaign }) {
  const navigate = useNavigate();
  const today = useTodayKey();
  const team = useWorkspaceStore((s) => s.team);
  const { can } = usePermissions();
  const [plan, setPlan] = useState<CampaignPlanItem[]>(campaign?.plan ?? []);
  const [planning, setPlanning] = useState(false);
  const defaults = useMemo<Values>(
    () =>
      campaign
        ? { name: campaign.name, description: campaign.description, objective: campaign.objective, audience: campaign.audience, startDate: campaign.startDate, endDate: campaign.endDate, channels: campaign.channels, memberIds: campaign.memberIds, coverImage: campaign.coverImage, contentRequirements: campaign.contentRequirements, status: (['draft', 'scheduled', 'active'].includes(campaign.status) ? campaign.status : 'active') as Values['status'] }
        : { name: '', description: '', objective: '', audience: '', startDate: addDaysKey(today, 7), endDate: addDaysKey(today, 35), channels: ['linkedin'], memberIds: ['u_avery'], coverImage: IMAGE_POOL[4], contentRequirements: '', status: 'draft' },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const { register, control, handleSubmit, formState, getValues, trigger } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults });
  const status = useWatch({ control, name: 'status' });
  const channels = useWatch({ control, name: 'channels' });
  const editableStatus = !campaign || ['draft', 'scheduled', 'active'].includes(campaign.status);

  if (!can('campaigns.manage')) {
    return (
      <PageContainer>
        <PageHeader title={campaign ? 'Edit campaign' : 'Create campaign'} back={{ to: '/campaigns', label: 'Campaigns' }} />
        <EmptyState title="Your role cannot manage campaigns" description="Ask a marketing manager or administrator for access." />
      </PageContainer>
    );
  }

  const generate = async () => {
    const ok = await trigger(['name', 'channels', 'startDate', 'endDate']);
    if (!ok) return toast.error('Add a name, dates and at least one channel first.');
    setPlanning(true);
    try {
      const v = getValues();
      const items = await campaignService.generatePlan({ name: v.name, objective: v.objective, channels: v.channels, startDate: v.startDate, endDate: v.endDate, contentRequirements: v.contentRequirements });
      setPlan(items);
      toast.success(`SIGNAL drafted a ${items.length}-week plan`, { description: 'Simulated suggestion — edit freely before saving.' });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not generate a plan.');
    } finally {
      setPlanning(false);
    }
  };

  const submit = handleSubmit(
    (v) => {
      try {
        const input = { ...v, status: editableStatus || !campaign ? v.status : campaign.status, plan: plan.filter((p) => p.title.trim()) };
        const saved = campaign ? campaignService.update(campaign.id, input) : campaignService.create(input);
        toast.success(campaign ? 'Campaign updated' : 'Campaign created');
        navigate(`/campaigns/${saved.id}`, { replace: true });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Could not save the campaign.');
      }
    },
    () => toast.error('Please fix the highlighted fields.'),
  );

  return (
    <PageContainer>
      <PageHeader back={{ to: campaign ? `/campaigns/${campaign.id}` : '/campaigns', label: campaign ? 'Back to campaign' : 'Campaigns' }} title={campaign ? 'Edit campaign' : 'Create campaign'} description="Set the goal, audience and channels — SIGNAL can draft the content plan." />
      <form onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Campaign" />
            <Field label="Name" required error={formState.errors.name?.message}>
              <Input {...register('name')} placeholder="e.g. Q1 Brand Awareness" />
            </Field>
            <Field label="Description" required error={formState.errors.description?.message}>
              <Input {...register('description')} placeholder="Increase brand visibility across key channels." />
            </Field>
            <Field label="Objective" required error={formState.errors.objective?.message}>
              <Textarea rows={3} {...register('objective')} placeholder="What does success look like?" />
            </Field>
            <Field label="Audience" required error={formState.errors.audience?.message}>
              <Input {...register('audience')} placeholder="Mining executives in South Africa and Australia" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Start date" required error={formState.errors.startDate?.message}>
                <Input type="date" {...register('startDate')} />
              </Field>
              <Field label="End date" required error={formState.errors.endDate?.message}>
                <Input type="date" {...register('endDate')} />
              </Field>
            </div>
            <Controller control={control} name="channels" render={({ field, fieldState }) => (
              <fieldset>
                <legend className="mb-2 text-sm text-fg">Channels <span className="text-accent">*</span></legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {CHANNEL_IDS.map((ch) => <Checkbox key={ch} checked={field.value.includes(ch)} onCheckedChange={(v) => field.onChange(v ? [...field.value, ch] : field.value.filter((x) => x !== ch))} label={CHANNELS[ch].label} />)}
                </div>
                {fieldState.error && <p role="alert" className="mt-1.5 text-xs text-danger">{fieldState.error.message}</p>}
              </fieldset>
            )} />
            <Field label="Content requirements" hint="Formats, must-include messages, approvals." error={formState.errors.contentRequirements?.message}>
              <Textarea rows={3} {...register('contentRequirements')} />
            </Field>
          </Card>

          <Card className="p-6 sm:p-8">
            <CardHeader
              title="Content plan"
              description="Weekly content ideas. Each can become a draft in Content Studio."
              action={
                <Button type="button" variant="outline" size="sm" onClick={generate} loading={planning}>
                  <Sparkles className="size-4 text-accent" /> {plan.length ? 'Regenerate with AI' : 'Generate with AI'}
                </Button>
              }
            />
            {plan.length === 0 ? (
              <p className="mt-5 text-sm text-fg-muted">No plan yet. Generate one or add items manually.</p>
            ) : (
              <ol className="mt-5 space-y-3">
                <AnimatePresence initial={false}>
                  {plan.map((p, i) => (
                    <motion.li key={p.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="grid items-center gap-3 rounded-[var(--radius-sm)] border border-line p-3 sm:grid-cols-[64px_1fr_150px_150px_auto]">
                      <span className="text-sm text-fg-muted">Week {p.week}</span>
                      <Input aria-label={`Week ${p.week} title`} value={p.title} onChange={(e) => setPlan(plan.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                      <Select size="sm" aria-label="Channel" value={p.channel} onValueChange={(v) => setPlan(plan.map((x, j) => (j === i ? { ...x, channel: v as ChannelId } : x)))} options={CHANNEL_IDS.map((c) => ({ value: c, label: CHANNELS[c].label }))} />
                      <Select size="sm" aria-label="Content type" value={p.type} onValueChange={(v) => setPlan(plan.map((x, j) => (j === i ? { ...x, type: v as CampaignPlanItem['type'] } : x)))} options={CONTENT_TYPE_IDS.map((t) => ({ value: t, label: CONTENT_TYPES[t].short }))} />
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove week ${p.week}`} onClick={() => setPlan(plan.filter((_, j) => j !== i))}>
                        <Trash2 className="size-4" />
                      </Button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>
            )}
            <Button type="button" variant="ghost" size="sm" className="mt-4" onClick={() => setPlan([...plan, { id: uid('pl'), week: (plan.at(-1)?.week ?? 0) + 1, title: '', channel: channels[0] ?? 'linkedin', type: 'social_post', contentId: null }])}>
              <Plus className="size-4" /> Add plan item
            </Button>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-5 p-6 sm:p-8">
            <CardHeader title="Status" />
            {editableStatus ? (
              <Controller control={control} name="status" render={({ field }) => (
                <RadioGroup
                  label="Campaign status"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: 'draft', label: 'Draft', description: 'Planning only. Nothing is live.' },
                    { value: 'scheduled', label: 'Scheduled', description: 'Starts on the start date.' },
                    { value: 'active', label: 'Active', description: 'Running now.' },
                  ]}
                />
              )} />
            ) : (
              <p className="text-sm text-fg-muted">Status is managed from the campaign actions while it is {campaign?.status}.</p>
            )}
            {status === 'active' && getValues('startDate') > today && <p className="text-xs text-warning">The start date is in the future — consider “Scheduled”.</p>}
          </Card>
          <Card className="space-y-4 p-6 sm:p-8">
            <CardHeader title="Cover image" />
            <Controller control={control} name="coverImage" render={({ field }) => (
              <div role="radiogroup" aria-label="Cover image" className="grid grid-cols-4 gap-2">
                {IMAGE_POOL.slice(0, 12).map((src) => (
                  <button key={src} type="button" role="radio" aria-checked={field.value === src} aria-label={src.split('/').pop()?.replace('.webp', '').replace(/-/g, ' ')} onClick={() => field.onChange(src)} className={cn('overflow-hidden rounded-[var(--radius-sm)] ring-offset-2 ring-offset-surface', field.value === src ? 'ring-2 ring-accent' : 'opacity-80 hover:opacity-100')}>
                    <img src={src} alt="" className="aspect-[1.6] w-full object-cover" />
                  </button>
                ))}
              </div>
            )} />
          </Card>
          <Card className="space-y-4 p-6 sm:p-8">
            <CardHeader title="Team" />
            <Controller control={control} name="memberIds" render={({ field }) => (
              <div className="space-y-2">
                {team.filter((m) => m.status === 'active').map((m) => (
                  <Checkbox key={m.id} checked={field.value.includes(m.id)} onCheckedChange={(v) => field.onChange(v ? [...field.value, m.id] : field.value.filter((x) => x !== m.id))} label={<span>{m.name} <span className="text-fg-muted">· {ROLES[m.role].label}</span></span>} />
                ))}
              </div>
            )} />
          </Card>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" loading={formState.isSubmitting}>{campaign ? 'Save changes' : 'Create campaign'}</Button>
          </div>
        </div>
      </form>
    </PageContainer>
  );
}
