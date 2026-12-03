import { DndContext, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { addDays, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from 'date-fns';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { EmptyState, StatusBadge } from '@/components/shared/feedback';
import { CHANNELS } from '@/config/channels.config';
import { EASE } from '@/config/motion.config';
import type { CalendarEvent } from '@/lib/calendar-events';
import { dateKeyToLocalDate, formatDateKey, localDateToKey, timeInZone } from '@/lib/format';
import { cn } from '@/lib/utils';

export type CalendarView = 'month' | 'week' | 'list';
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface ViewProps {
  anchor: string; // dateKey
  today: string;
  events: CalendarEvent[];
  tz: string;
  focusId: string | null;
  canReschedule: boolean;
  onOpen: (e: CalendarEvent) => void;
  onDrop: (e: CalendarEvent, dateKey: string) => void;
  onDayClick: (dateKey: string) => void;
}

function groupByDay(events: CalendarEvent[]) {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) map.set(e.dateKey, [...(map.get(e.dateKey) ?? []), e]);
  return map;
}

/** Month and week grids share drag-and-drop rescheduling (pointer + keyboard sensors). */
function DnD({ events, onDrop, children }: { events: CalendarEvent[]; onDrop: ViewProps['onDrop']; children: React.ReactNode }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const end = (e: DragEndEvent) => {
    const ev = events.find((x) => x.id === e.active.id);
    const key = e.over?.id as string | undefined;
    if (ev && key && key !== ev.dateKey) onDrop(ev, key);
  };
  return (
    <DndContext
      sensors={sensors}
      onDragEnd={end}
      accessibility={{
        screenReaderInstructions: { draggable: 'To reschedule, press space or enter to pick up the post, use arrow keys to move, then space or enter to drop. Or open the post and choose Reschedule.' },
      }}
    >
      {children}
    </DndContext>
  );
}

export function EventChip({ event, tz, focus, canDrag, onOpen, showTime }: { event: CalendarEvent; tz: string; focus: boolean; canDrag: boolean; onOpen: () => void; showTime?: boolean }) {
  const draggable = event.draggable && canDrag;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: event.id, disabled: !draggable });
  const tone = event.status === 'failed' ? 'bg-danger-soft text-fg' : event.status === 'published' ? 'bg-success-soft text-fg' : 'bg-surface-accent text-fg';
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...(draggable ? listeners : {})}
      {...(draggable ? attributes : {})}
      onClick={onOpen}
      aria-label={`${event.title}, ${CHANNELS[event.channel].label}, ${timeInZone(event.at, tz)}, ${event.status}${draggable ? '. Draggable to reschedule.' : ''}`}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={cn(
        'flex w-full min-w-0 items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-[13px] transition-shadow',
        tone,
        draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
        isDragging && 'relative z-20 shadow-pop',
        focus && 'ring-2 ring-accent',
      )}
    >
      {event.status === 'failed' ? <AlertTriangle className="size-3.5 shrink-0 text-danger" /> : event.status === 'published' ? <CheckCircle2 className="size-3.5 shrink-0 text-success" /> : <ChannelIcon channel={event.channel} className="size-3.5 shrink-0" />}
      {showTime && <span className="shrink-0 text-fg-muted">{timeInZone(event.at, tz)}</span>}
      <span className="truncate">{event.title}</span>
    </button>
  );
}

function DayCell({ dateKey, children, className, onClick, label }: { dateKey: string; children: React.ReactNode; className?: string; onClick: () => void; label: string }) {
  const { setNodeRef, isOver } = useDroppable({ id: dateKey });
  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      aria-label={label}
      onDoubleClick={onClick}
      className={cn('relative transition-colors', isOver && 'bg-accent-soft', className)}
    >
      {children}
    </div>
  );
}

export function MonthView(p: ViewProps) {
  const days = useMemo(() => {
    const a = dateKeyToLocalDate(p.anchor);
    const start = startOfWeek(startOfMonth(a), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(a), { weekStartsOn: 1 });
    const out: Date[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
    return out;
  }, [p.anchor]);
  const byDay = useMemo(() => groupByDay(p.events), [p.events]);
  const month = dateKeyToLocalDate(p.anchor);

  return (
    <DnD events={p.events} onDrop={p.onDrop}>
      <div role="grid" aria-label={format(month, 'MMMM yyyy')} className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div role="row" className="grid grid-cols-7 border-b border-line">
            {WEEKDAYS.map((d) => (
              <div key={d} role="columnheader" className="type-label py-4 text-center text-[11px] text-fg-muted">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d, i) => {
              const key = localDateToKey(d);
              const list = byDay.get(key) ?? [];
              const inMonth = isSameMonth(d, month);
              const isToday = key === p.today;
              return (
                <DayCell
                  key={key}
                  dateKey={key}
                  onClick={() => p.onDayClick(key)}
                  label={`${formatDateKey(key, { weekday: 'long', day: 'numeric', month: 'long' })}, ${list.length} post${list.length === 1 ? '' : 's'}`}
                  className={cn('min-h-[104px] border-b border-line p-2.5', i % 7 !== 6 && 'border-r', isToday && 'bg-accent-soft/40 outline outline-1 -outline-offset-1 outline-accent/50')}
                >
                  <span className={cn('inline-flex size-7 items-center justify-center rounded-full text-[15px]', !inMonth && 'text-fg-subtle', isToday && 'bg-accent text-on-accent')}>{d.getDate()}</span>
                  <div className="mt-1.5 space-y-1.5">
                    {list.slice(0, 3).map((e) => (
                      <EventChip key={e.id} event={e} tz={p.tz} focus={p.focusId === e.id} canDrag={p.canReschedule} onOpen={() => p.onOpen(e)} />
                    ))}
                    {list.length > 3 && (
                      <button type="button" onClick={() => p.onDayClick(key)} className="px-2 text-xs text-fg-muted hover:text-accent">
                        +{list.length - 3} more
                      </button>
                    )}
                  </div>
                </DayCell>
              );
            })}
          </div>
        </div>
      </div>
    </DnD>
  );
}

export function WeekView(p: ViewProps) {
  const days = useMemo(() => {
    const start = startOfWeek(dateKeyToLocalDate(p.anchor), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [p.anchor]);
  const byDay = useMemo(() => groupByDay(p.events), [p.events]);
  return (
    <DnD events={p.events} onDrop={p.onDrop}>
      <div role="grid" aria-label="Week" className="overflow-x-auto">
        <div className="grid min-w-[760px] grid-cols-7">
          {days.map((d, i) => {
            const key = localDateToKey(d);
            const list = byDay.get(key) ?? [];
            const isToday = key === p.today;
            return (
              <DayCell key={key} dateKey={key} onClick={() => p.onDayClick(key)} label={formatDateKey(key, { weekday: 'long', day: 'numeric', month: 'long' })} className={cn('min-h-[420px] p-3', i < 6 && 'border-r border-line', isToday && 'bg-accent-soft/40')}>
                <div className="mb-4 border-b border-line pb-3 text-center">
                  <p className="type-label text-[11px] text-fg-muted">{WEEKDAYS[i]}</p>
                  <p className={cn('mx-auto mt-1 flex size-9 items-center justify-center rounded-full text-xl font-light', isToday && 'bg-accent text-on-accent')}>{d.getDate()}</p>
                </div>
                <div className="space-y-2">
                  {list.map((e) => (
                    <EventChip key={e.id} event={e} tz={p.tz} focus={p.focusId === e.id} canDrag={p.canReschedule} onOpen={() => p.onOpen(e)} showTime />
                  ))}
                  {list.length === 0 && <p className="pt-6 text-center text-xs text-fg-subtle">—</p>}
                </div>
              </DayCell>
            );
          })}
        </div>
      </div>
    </DnD>
  );
}

export function ListView({ events, tz, focusId, onOpen, anchor }: ViewProps) {
  const groups = useMemo(() => {
    const start = localDateToKey(startOfMonth(dateKeyToLocalDate(anchor)));
    const end = localDateToKey(endOfMonth(dateKeyToLocalDate(anchor)));
    return [...groupByDay(events.filter((e) => e.dateKey >= start && e.dateKey <= end)).entries()];
  }, [events, anchor]);
  if (groups.length === 0) return <EmptyState title="Nothing in this month" description="Schedule content or adjust the filters." />;
  return (
    <div className="divide-y divide-line">
      {groups.map(([key, list]) => (
        <section key={key} aria-labelledby={`d-${key}`} className="grid gap-3 px-2 py-5 sm:grid-cols-[180px_1fr]">
          <h3 id={`d-${key}`} className="text-sm text-fg">
            {formatDateKey(key, { weekday: 'long', day: 'numeric', month: 'long' })}
          </h3>
          <ul className="space-y-2">
            {list.map((e, i) => (
              <motion.li key={e.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03, ease: EASE.entrance } }}>
                <button type="button" onClick={() => onOpen(e)} className={cn('flex w-full items-center gap-4 rounded-[var(--radius-sm)] p-2 text-left hover:bg-surface-muted', focusId === e.id && 'ring-2 ring-accent')}>
                  {e.thumbnail ? <img src={e.thumbnail} alt="" className="h-11 w-16 rounded-[var(--radius-sm)] object-cover" /> : <span className="h-11 w-16 rounded-[var(--radius-sm)] bg-surface-muted" />}
                  <span className="w-14 text-sm text-fg-muted">{timeInZone(e.at, tz)}</span>
                  <ChannelIcon channel={e.channel} className="size-4 text-fg-muted" />
                  <span className="min-w-0 flex-1 truncate text-fg">{e.title}</span>
                  <StatusBadge status={e.status} />
                </button>
              </motion.li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
