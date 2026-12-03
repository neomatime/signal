import { CalendarDays, CheckCircle2, CircleAlert, Eye, FileText, Megaphone, Plug, Send, Sparkles, Trash2, Image } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { Sparkline } from '@/components/charts/charts';
import { ChannelIcon } from '@/components/shared/channel-icon';
import { EmptyState } from '@/components/shared/feedback';
import { Card, CardHeader } from '@/components/ui/card';
import { CHANNELS } from '@/config/channels.config';
import { byChannel, dailySeries, type Range } from '@/lib/analytics';
import type { CalendarEvent } from '@/lib/calendar-events';
import { formatCompact, formatDateTime, formatRelative } from '@/lib/format';
import type { AnalyticsRecord } from '@/types/analytics.types';
import type { ActivityKind, ActivityRecord } from '@/types/notification.types';

export function ChannelPerformance({ records, range }: { records: AnalyticsRecord[]; range: Range }) {
  const rows = useMemo(() => {
    return byChannel(records, range)
      .slice(0, 4)
      .map((c) => {
        const daily = dailySeries(
          records.filter((r) => r.channel === c.channel),
          'reach',
          range,
        );
        const bucket = Math.max(1, Math.floor(daily.length / 10));
        const trend: number[] = [];
        for (let i = 0; i < daily.length; i += bucket) trend.push(daily.slice(i, i + bucket).reduce((s, p) => s + p.value, 0));
        return { ...c, trend };
      });
  }, [records, range]);
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader title="Channel Performance" description="Recent reach by channel." />
      {rows.length === 0 ? (
        <EmptyState title="No channel data in this period" />
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {rows.map((r) => (
            <li key={r.channel} className="flex items-center gap-4 py-3.5">
              <ChannelIcon channel={r.channel} className="size-6 text-fg" />
              <span className="flex-1 text-[15px] text-fg">{CHANNELS[r.channel].label}</span>
              <span className="type-metric-sm w-20 text-right text-[1.35rem]">{formatCompact(r.reach)}</span>
              <Sparkline values={r.trend} label={`${CHANNELS[r.channel].label} reach trend`} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function UpcomingContent({ events, tz }: { events: CalendarEvent[]; tz: string }) {
  return (
    <Card className="p-6 sm:p-8">
      <CardHeader title="Upcoming Content" description="Your next scheduled posts across channels." action={<Link to="/calendar" className="text-sm text-fg-muted hover:text-fg">View calendar →</Link>} />
      {events.length === 0 ? (
        <EmptyState icon={<CalendarDays />} title="Nothing scheduled yet" description="Schedule approved content to see it here." />
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {events.map((e) => (
            <li key={e.id}>
              <Link to={`/content-studio/content/${e.contentId}`} className="group -mx-2 flex items-center gap-4 rounded-[var(--radius-sm)] px-2 py-3 transition-colors hover:bg-surface-muted">
                {e.thumbnail ? <img src={e.thumbnail} alt="" className="h-11 w-24 shrink-0 rounded-[3px] object-cover" loading="lazy" /> : <span className="h-11 w-24 shrink-0 rounded-[3px] bg-surface-muted" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] text-fg">{e.title}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-fg-muted">
                    <ChannelIcon channel={e.channel} className="size-3.5" /> {CHANNELS[e.channel].label}
                  </span>
                </span>
                <span className="hidden whitespace-nowrap text-sm text-fg-muted sm:block">{formatDateTime(e.at, tz)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const ACTIVITY_ICON: Partial<Record<ActivityKind, React.ReactNode>> = {
  content_created: <FileText />,
  content_updated: <FileText />,
  content_submitted: <Eye />,
  content_approved: <CheckCircle2 />,
  content_changes_requested: <Eye />,
  content_scheduled: <CalendarDays />,
  content_rescheduled: <CalendarDays />,
  content_unscheduled: <CalendarDays />,
  content_published: <Send />,
  content_failed: <CircleAlert />,
  content_deleted: <Trash2 />,
  campaign_created: <Megaphone />,
  campaign_updated: <Megaphone />,
  campaign_status: <Megaphone />,
  agent_run: <Sparkles />,
  agent_generated: <Sparkles />,
  agent_plan: <Sparkles />,
  agent_summary: <Sparkles />,
  integration_connected: <Plug />,
  integration_disconnected: <Plug />,
  asset_created: <Image />,
};

export function activityHref(a: ActivityRecord): string | null {
  if (!a.entityId) return null;
  if (a.entityType === 'content') return `/content-studio/content/${a.entityId}`;
  if (a.entityType === 'campaign') return `/campaigns/${a.entityId}`;
  if (a.entityType === 'integration') return `/integrations/${a.entityId}`;
  if (a.entityType === 'agent') return '/ai-agent/activity';
  if (a.entityType === 'asset') return `/content-studio/brand-library?asset=${a.entityId}`;
  return null;
}

export function ActivityList({ items, compact }: { items: ActivityRecord[]; compact?: boolean }) {
  if (items.length === 0) return <EmptyState title="No activity yet" />;
  return (
    <ul className="divide-y divide-line">
      {items.map((a) => {
        const href = activityHref(a);
        const inner = (
          <>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-fg-muted [&_svg]:size-[18px]" aria-hidden>
              {ACTIVITY_ICON[a.kind] ?? <FileText />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] text-fg">{a.title}</span>
              {!compact && <span className="block truncate text-xs text-fg-muted">{a.detail}{a.actorId === 'agent' ? ' · SIGNAL AI' : ''}</span>}
            </span>
            <span className="shrink-0 text-right text-sm text-fg-muted">{a.kind === 'content_submitted' ? 'Awaiting approval' : formatRelative(a.at)}</span>
          </>
        );
        return (
          <li key={a.id}>
            {href ? (
              <Link to={href} className="-mx-2 flex items-center gap-4 rounded-[var(--radius-sm)] px-2 py-3 transition-colors hover:bg-surface-muted">
                {inner}
              </Link>
            ) : (
              <div className="flex items-center gap-4 py-3">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
