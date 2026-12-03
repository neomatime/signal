import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CHANNELS } from '@/config/channels.config';
import { TIME_ZONES } from '@/config/app.config';
import { publishEligibility } from '@/lib/approval';
import { dateKeyInZone, timeInZone, zonedToIso } from '@/lib/format';
import { withToast } from '@/lib/toast';
import { schedulingService } from '@/services';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import { useWorkspaceStore } from '@/stores/workspace-store';

const schema = z
  .object({
    contentId: z.string().min(1, 'Choose the content to schedule.'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time.'),
  })
  .refine((v) => v.date && v.time, { message: 'Choose a date and time.', path: ['date'] });

type Values = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  contentId?: string | null;
  scheduleId?: string | null;
  defaultDate?: string | null;
  onDone?: () => void;
}

/** Create or edit a publishing schedule. Times are entered in the workspace time zone. */
export function ScheduleContentDialog({ open, onOpenChange, contentId, scheduleId, defaultDate, onDone }: Props) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const tz = workspace.timeZone;
  const contents = useContentStore((s) => s.contents);
  const schedule = useCalendarStore((s) => (scheduleId ? s.schedules.find((x) => x.id === scheduleId) : undefined));
  const tzLabel = TIME_ZONES.find((z) => z.value === tz)?.label ?? tz;

  const options = useMemo(
    () =>
      contents
        .filter((c) => ['approved', 'failed', 'draft', 'scheduled'].includes(c.status) && (c.id === contentId || publishEligibility(c, workspace).ok))
        .filter((c) => c.status !== 'scheduled' || c.id === contentId)
        .map((c) => ({ value: c.id, label: `${c.title} · ${CHANNELS[c.channel].label}` })),
    [contents, contentId, workspace],
  );

  const tomorrow = dateKeyInZone(new Date(Date.now() + 86400000), tz);
  const { control, register, handleSubmit, reset, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { contentId: contentId ?? '', date: defaultDate ?? tomorrow, time: '09:00' },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      contentId: schedule?.contentId ?? contentId ?? '',
      date: schedule ? dateKeyInZone(schedule.scheduledAt, tz) : defaultDate && defaultDate >= dateKeyInZone(new Date(), tz) ? defaultDate : tomorrow,
      time: schedule ? timeInZone(schedule.scheduledAt, tz) : '09:00',
    });
  }, [open, schedule, contentId, defaultDate, tz, tomorrow, reset]);

  const submit = handleSubmit(async (v) => {
    const iso = zonedToIso(v.date, v.time, tz);
    const ok = await withToast(
      () => (schedule ? schedulingService.reschedule(schedule.id, iso) : schedulingService.schedule(v.contentId, iso)),
      schedule ? 'Rescheduled' : 'Scheduled',
      { description: 'Calendar, content and Overview have been updated.' },
    );
    if (ok) {
      onOpenChange(false);
      onDone?.();
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={schedule ? 'Reschedule content' : 'Schedule content'}
      description={`Times are in the workspace time zone: ${tzLabel}.`}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} loading={formState.isSubmitting}>
            {schedule ? 'Save schedule' : 'Schedule'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Controller
          control={control}
          name="contentId"
          render={({ field, fieldState }) => (
            <Field label="Content" required error={fieldState.error?.message} hint={options.length === 0 ? 'No content is eligible yet. Content that needs approval must be approved first.' : 'Only content that meets approval requirements can be scheduled.'}>
              <Select value={field.value} onValueChange={field.onChange} options={options} placeholder="Choose approved content" disabled={!!schedule || options.length === 0} />
            </Field>
          )}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" required error={formState.errors.date?.message}>
            <Input type="date" {...register('date')} />
          </Field>
          <Field label="Time" required error={formState.errors.time?.message}>
            <Input type="time" step={300} {...register('time')} />
          </Field>
        </div>
        <button type="submit" className="hidden" />
      </form>
    </Dialog>
  );
}
