import { addMonths, addWeeks, format, startOfWeek } from 'date-fns';
import { ArrowRight, CalendarX2, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, MoreHorizontal, Plus, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { ConfirmDialog, StatusBadge } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Drawer } from '@/components/ui/drawer';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Checkbox, Switch } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { Segmented } from '@/components/ui/tabs';
import { CHANNELS } from '@/config/channels.config';
import { TIME_ZONES } from '@/config/app.config';
import { EASE } from '@/config/motion.config';
import { usePermissions } from '@/hooks/use-permissions';
import { useCalendarEvents, useTodayKey } from '@/hooks/use-shared-data';
import { filterEvents, type CalendarEvent } from '@/lib/calendar-events';
import { dateKeyToLocalDate, formatDateTime, localDateToKey, timeInZone, zonedToIso } from '@/lib/format';
import { withToast } from '@/lib/toast';
import { integrationService, schedulingService } from '@/services';
import { useCampaignStore } from '@/stores/campaign-store';
import { useIntegrationStore } from '@/stores/integration-store';
import { useUserStore } from '@/stores/user-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { ChannelId } from '@/types/channel.types';
import type { ContentStatus } from '@/types/content.types';
import { ListView, MonthView, WeekView, type CalendarView } from '../components/calendar-views';
import { ScheduleContentDialog } from '../components/schedule-content-dialog';

const ALL_CHANNELS = Object.keys(CHANNELS) as ChannelId[];
const STATUS_FILTERS: { value: ContentStatus; label: string }[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'published', label: 'Published' },
  { value: 'failed', label: 'Failed' },
];

export default function CalendarPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const tz = useTimeZone();
  const today = useTodayKey();
  const { can } = usePermissions();
  const prefView = useUserStore((s) => s.preferences.calendarView);
  const campaigns = useCampaignStore((s) => s.campaigns);
  useIntegrationStore((s) => s.integrations); // re-render when connections change
  const all = useCalendarEvents();

  const anchor = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date')! : today;
  const focusId = params.get('focus');
  const [view, setView] = useState<CalendarView>((params.get('view') as CalendarView) || prefView || 'month');
  const [visible, setVisible] = useState<ChannelId[]>(ALL_CHANNELS);
  const [campaignId, setCampaignId] = useState<string | null>(params.get('campaign'));
  const [statuses, setStatuses] = useState<ContentStatus[]>([]);
  const [open, setOpen] = useState<CalendarEvent | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState<{ scheduleId?: string; contentId?: string; date?: string } | null>(null);
  const [cancelling, setCancelling] = useState<CalendarEvent | null>(null);

  const events = useMemo(() => filterEvents(all, { channels: visible, campaignId, statuses }), [all, visible, campaignId, statuses]);
  const upcoming = useMemo(() => all.filter((e) => e.scheduleId && e.status === 'scheduled' && Date.parse(e.at) > Date.now()).slice(0, 3), [all]);

  useEffect(() => {
    if (!focusId) return;
    const ev = all.find((e) => e.id === focusId);
    if (ev) setOpen(ev);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  const setAnchor = (key: string) => {
    const next = new URLSearchParams(params);
    next.set('date', key);
    next.delete('focus');
    setParams(next, { replace: true });
  };
  const step = (dir: 1 | -1) => {
    const d = dateKeyToLocalDate(anchor);
    setAnchor(localDateToKey(view === 'week' ? addWeeks(d, dir) : addMonths(d, dir)));
  };
  const anchorDate = dateKeyToLocalDate(anchor);
  const heading = view === 'week' ? `Week of ${format(startOfWeek(anchorDate, { weekStartsOn: 1 }), 'd MMMM yyyy')}` : format(anchorDate, 'MMMM yyyy');
  const filtersActive = (campaignId ? 1 : 0) + (statuses.length ? 1 : 0) + (visible.length < ALL_CHANNELS.length ? 1 : 0);

  const onDrop = (e: CalendarEvent, dateKey: string) => {
    if (!e.scheduleId) return;
    const iso = zonedToIso(dateKey, timeInZone(e.at, tz), tz);
    void withToast(() => schedulingService.reschedule(e.scheduleId!, iso), `Moved to ${format(dateKeyToLocalDate(dateKey), 'EEE d MMM')}`, { description: 'Content, Overview and upcoming lists are updated.' });
  };
  const tzLabel = TIME_ZONES.find((z) => z.value === tz)?.label ?? tz;
  const viewProps = { anchor, today, events, tz, focusId, canReschedule: can('content.schedule'), onOpen: setOpen, onDrop, onDayClick: (k: string) => (can('content.schedule') && k >= today ? setScheduleOpen({ date: k }) : setAnchor(k)) };

  return (
    <PageContainer>
      <PageHeader
        title="Calendar"
        description="Plan, schedule and publish your content."
        actions={
          <>
            {can('content.schedule') && (
              <Button size="lg" onClick={() => setScheduleOpen({})}>
                <Plus className="size-5" strokeWidth={1.5} /> Schedule Content
              </Button>
            )}
            <DropdownMenu
              label="Calendar filters"
              contentClassName="w-80 p-4"
              trigger={
                <Button variant="outline" size="lg">
                  <SlidersHorizontal className="size-4" /> Filters {filtersActive > 0 && <span className="rounded-full bg-accent px-1.5 text-xs text-on-accent">{filtersActive}</span>}
                </Button>
              }
            >
              {() => (
                <div className="space-y-5" onKeyDown={(e) => e.stopPropagation()}>
                  <div>
                    <p className="mb-2 text-sm text-fg">Campaign</p>
                    <Select size="sm" aria-label="Campaign" value={campaignId ?? 'all'} onValueChange={(v) => setCampaignId(v === 'all' ? null : v)} options={[{ value: 'all', label: 'All campaigns' }, ...campaigns.map((c) => ({ value: c.id, label: c.name }))]} />
                  </div>
                  <fieldset>
                    <legend className="mb-2 text-sm text-fg">Status</legend>
                    <div className="space-y-2">
                      {STATUS_FILTERS.map((s) => (
                        <Checkbox key={s.value} checked={statuses.includes(s.value)} onCheckedChange={(v) => setStatuses(v ? [...statuses, s.value] : statuses.filter((x) => x !== s.value))} label={s.label} />
                      ))}
                    </div>
                  </fieldset>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCampaignId(null);
                      setStatuses([]);
                      setVisible(ALL_CHANNELS);
                    }}
                  >
                    Reset filters
                  </Button>
                </div>
              )}
            </DropdownMenu>
          </>
        }
      />

      <Stagger className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <StaggerItem>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="icon" aria-label={view === 'week' ? 'Previous week' : 'Previous month'} onClick={() => step(-1)}>
                  <ChevronLeft className="size-5" />
                </Button>
                <Button variant="outline" size="icon" aria-label={view === 'week' ? 'Next week' : 'Next month'} onClick={() => step(1)}>
                  <ChevronRight className="size-5" />
                </Button>
                <DropdownMenu
                  label="Jump to month"
                  align="start"
                  contentClassName="p-3"
                  trigger={
                    <button type="button" className="ml-2 inline-flex items-center gap-2 text-xl font-light text-fg hover:text-accent" aria-live="polite">
                      {heading} <ChevronDown className="size-4" />
                    </button>
                  }
                >
                  {(close) => (
                    <label className="block text-sm text-fg">
                      Jump to
                      <input
                        type="month"
                        defaultValue={anchor.slice(0, 7)}
                        className="mt-2 block h-10 rounded-[var(--radius-sm)] border border-line-strong bg-surface-raised px-3"
                        onKeyDown={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          if (/^\d{4}-\d{2}$/.test(e.target.value)) {
                            setAnchor(`${e.target.value}-01`);
                            close();
                          }
                        }}
                      />
                    </label>
                  )}
                </DropdownMenu>
                <Button variant="ghost" size="sm" onClick={() => setAnchor(today)} disabled={anchor === today}>
                  Today
                </Button>
              </div>
              <Segmented
                label="Calendar view"
                value={view}
                onChange={(v) => {
                  setView(v);
                  const next = new URLSearchParams(params);
                  next.set('view', v);
                  setParams(next, { replace: true });
                }}
                items={[
                  { value: 'month', label: 'Month' },
                  { value: 'week', label: 'Week' },
                  { value: 'list', label: 'List' },
                ]}
              />
            </div>
            <div className="border-t border-line">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${view}-${view === 'week' ? anchor : anchor.slice(0, 7)}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE.entrance } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
                  {view === 'month' && <MonthView {...viewProps} />}
                  {view === 'week' && <WeekView {...viewProps} />}
                  {view === 'list' && <ListView {...viewProps} />}
                </motion.div>
              </AnimatePresence>
            </div>
            <p className="border-t border-line px-5 py-3 text-xs text-fg-subtle">
              Times shown in {tzLabel}. {can('content.schedule') ? 'Drag a scheduled post to another day to reschedule it (keeps its time), or open it to choose a new date and time.' : 'Your role can view the calendar but not reschedule.'}
            </p>
          </Card>
        </StaggerItem>

        <StaggerItem className="space-y-6">
          <Card className="p-6">
            <CardHeader
              title="Upcoming Posts"
              action={
                <button type="button" onClick={() => setView('list')} className="inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent">
                  View all <ArrowRight className="size-4" />
                </button>
              }
            />
            {upcoming.length === 0 ? (
              <p className="mt-5 text-sm text-fg-muted">Nothing scheduled.</p>
            ) : (
              <ul className="mt-5 divide-y divide-line">
                {upcoming.map((e) => (
                  <li key={e.id} className="flex items-center gap-4 py-3">
                    {e.thumbnail ? <img src={e.thumbnail} alt="" className="h-14 w-20 rounded-[var(--radius-sm)] object-cover" /> : <span className="h-14 w-20 rounded-[var(--radius-sm)] bg-surface-muted" />}
                    <ChannelIcon channel={e.channel} className="size-5 shrink-0 text-fg" />
                    <button type="button" onClick={() => setOpen(e)} className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-fg hover:text-accent">{e.title}</span>
                      <span className="block text-sm text-fg-muted">{formatDateTime(e.at, tz, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </button>
                    <DropdownMenu
                      label={`Actions for ${e.title}`}
                      trigger={
                        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${e.title}`}>
                          <MoreHorizontal className="size-5" />
                        </Button>
                      }
                      items={[
                        { label: 'Show in calendar', onSelect: () => setParams({ date: e.dateKey, focus: e.id, view }, { replace: true }) },
                        { label: 'Reschedule', disabled: !can('content.schedule'), onSelect: () => setScheduleOpen({ scheduleId: e.scheduleId! }) },
                        { label: 'Open content', onSelect: () => navigate(`/content-studio/content/${e.contentId}`) },
                        { label: 'Cancel schedule', danger: true, separatorBefore: true, disabled: !can('content.schedule'), onSelect: () => setCancelling(e) },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <CardHeader title="Publish Channels" description="Show or hide channels on the calendar." />
            <ul className="mt-5 divide-y divide-line">
              {ALL_CHANNELS.map((ch) => {
                const conn = integrationService.canPublishTo(ch);
                return (
                  <li key={ch} className="flex items-center gap-4 py-3">
                    <ChannelIcon channel={ch} className="size-6 text-fg" />
                    <span className="flex-1">
                      <span className="block text-fg">{CHANNELS[ch].label}</span>
                      {!conn.ok && <span className="block text-xs text-warning">Not connected — publishing blocked</span>}
                    </span>
                    <Switch checked={visible.includes(ch)} onCheckedChange={(v) => setVisible(v ? [...visible, ch] : visible.filter((x) => x !== ch))} label={`Show ${CHANNELS[ch].label}`} />
                  </li>
                );
              })}
            </ul>
          </Card>
        </StaggerItem>
      </Stagger>

      <Drawer
        open={!!open}
        onOpenChange={(o) => {
          if (o) return;
          setOpen(null);
          if (focusId) {
            const next = new URLSearchParams(params);
            next.delete('focus');
            setParams(next, { replace: true });
          }
        }}
        title={open?.title ?? ''}
        description={open ? `${CHANNELS[open.channel].label} · ${formatDateTime(open.at, tz)}` : undefined}
        footer={
          open && (
            <>
              <Button asChild variant="outline">
                <Link to={`/content-studio/content/${open.contentId}`}>
                  <ExternalLink className="size-4" /> Open content
                </Link>
              </Button>
              {open.scheduleId && can('content.schedule') && (
                <Button onClick={() => setScheduleOpen({ scheduleId: open.scheduleId! })}>{open.status === 'failed' ? 'Retry / reschedule' : 'Reschedule'}</Button>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-5">
            {open.thumbnail && <img src={open.thumbnail} alt="" className="aspect-[1.9] w-full rounded-[var(--radius-md)] object-cover" />}
            <div className="flex items-center gap-3">
              <StatusBadge status={open.status} />
              {open.campaignId && <span className="text-sm text-fg-muted">{campaigns.find((c) => c.id === open.campaignId)?.name}</span>}
            </div>
            {open.status === 'failed' && <p className="text-sm text-danger">Publishing failed. {integrationService.canPublishTo(open.channel).ok ? 'Reschedule to try again.' : 'Reconnect the channel in Integrations first.'}</p>}
            {open.scheduleId && open.status === 'scheduled' && can('content.schedule') && (
              <Button variant="danger" size="sm" onClick={() => setCancelling(open)}>
                <CalendarX2 className="size-4" /> Cancel schedule
              </Button>
            )}
          </div>
        )}
      </Drawer>

      {scheduleOpen && (
        <ScheduleContentDialog
          open
          onOpenChange={(o) => !o && setScheduleOpen(null)}
          scheduleId={scheduleOpen.scheduleId ?? null}
          contentId={scheduleOpen.contentId ?? null}
          defaultDate={scheduleOpen.date ?? anchor}
          onDone={() => setOpen(null)}
        />
      )}
      <ConfirmDialog
        open={!!cancelling}
        onOpenChange={(o) => !o && setCancelling(null)}
        title="Cancel this schedule?"
        confirmLabel="Cancel schedule"
        description={<p>“{cancelling?.title}” will be removed from the calendar and returned to its approved or draft status. The content itself is kept.</p>}
        onConfirm={async () => {
          await withToast(() => schedulingService.cancel(cancelling!.scheduleId!), 'Schedule cancelled');
          setOpen(null);
        }}
      />
    </PageContainer>
  );
}
