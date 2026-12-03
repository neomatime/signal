import type { MetricKey, ReportingPeriod } from '@/types/analytics.types';
import type { ChannelId } from '@/types/channel.types';

export interface ReportRequest {
  period: ReportingPeriod;
  channels: ChannelId[];
  campaignId: string | null;
  metrics: MetricKey[];
}

export interface AnalyticsService {
  exportCsv(req: ReportRequest): Promise<{ filename: string; rows: number }>;
}
