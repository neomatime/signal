import { CalendarDays, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Stagger, StaggerItem } from '@/components/motion/motion';
import { SimulatedNote } from '@/components/shared/feedback';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { useTodayKey, useUpcoming } from '@/hooks/use-shared-data';
import { PERIOD_LABEL, periodRanges, totalsFor } from '@/lib/analytics';
import { useAnalyticsStore } from '@/stores/analytics-store';
import { useCalendarStore } from '@/stores/calendar-store';
import { useContentStore } from '@/stores/content-store';
import { useNotificationStore } from '@/stores/notification-store';
import { useTimeZone } from '@/stores/workspace-store';
import type { ReportingPeriod } from '@/types/analytics.types';
import { ContentReach } from '../components/content-reach';
import { ActivityList, ChannelPerformance, UpcomingContent } from '../components/overview-panels';
import { fmt, PerformanceSummary } from '../components/performance-summary';

export default function OverviewPage() {
  const [period, setPeriod] = useState<ReportingPeriod>('90d');
  const today = useTodayKey();
  const tz = useTimeZone();
  const { can } = usePermissions();
  const records = useAnalyticsStore((s) => s.records);
  const contents = useContentStore((s) => s.contents);
  const schedules = useCalendarStore((s) => s.schedules);
  const activity = useNotificationStore((s) => s.activity);
  const upcoming = useUpcoming(3);
  const { current } = useMemo(() => periodRanges(period, today), [period, today]);
  const totals = useMemo(() => totalsFor(records, current), [records, current]);

  const published = contents.filter((c) => c.status === 'published').length;
  const scheduled = schedules.filter((s) => s.status === 'scheduled').length;

  return (
    <PageContainer>
      <PageHeader
        title="Overview"
        description="Make your presence felt."
        actions={
          <>
            {can('content.create') && (
              <Button asChild size="lg">
                <Link to="/content-studio/new">
                  <Plus className="size-5" strokeWidth={1.5} /> Create Content
                </Link>
              </Button>
            )}
            <Button asChild variant="secondary" size="lg">
              <Link to="/calendar">
                <CalendarDays className="size-5" strokeWidth={1.5} /> Open Calendar
              </Link>
            </Button>
          </>
        }
      />
      <Stagger className="space-y-6">
        <StaggerItem className="pb-4">
          <PerformanceSummary
            metrics={[
              { label: 'Published Posts', value: published, format: fmt.int, hint: 'All time' },
              { label: 'Scheduled Posts', value: scheduled, format: fmt.int, hint: 'Upcoming' },
              { label: 'Audience Reach', value: totals.reach, format: fmt.compact, hint: `${PERIOD_LABEL[period]} · summed across channels` },
              { label: 'Engagement Rate', value: totals.engagementRate, format: fmt.pct, hint: `Engagements ÷ reach · ${PERIOD_LABEL[period].toLowerCase()}` },
            ]}
          />
        </StaggerItem>
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
          <ContentReach records={records} range={current} period={period} onPeriod={setPeriod} />
          <ChannelPerformance records={records} range={current} />
        </StaggerItem>
        <StaggerItem className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <UpcomingContent events={upcoming} tz={tz} />
          <Card className="p-6 sm:p-8">
            <CardHeader title="Recent Activity" description="Latest updates, approvals and changes." />
            <div className="mt-4">
              <ActivityList items={activity.slice(0, 4)} compact />
            </div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <SimulatedNote>Reach and engagement figures are simulated prototype data derived from SIGNAL’s local records, not verified HIMARK performance.</SimulatedNote>
        </StaggerItem>
      </Stagger>
    </PageContainer>
  );
}
