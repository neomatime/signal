import type { ChannelId } from './channel.types';

export type ScheduleStatus = 'scheduled' | 'published' | 'cancelled' | 'failed';

export interface PublishingSchedule {
  id: string;
  contentId: string;
  channel: ChannelId;
  scheduledAt: string; // ISO UTC
  status: ScheduleStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
