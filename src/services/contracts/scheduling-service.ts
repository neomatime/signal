import type { PublishingSchedule } from '@/types/calendar.types';

export interface SchedulingService {
  schedule(contentId: string, scheduledAt: string): PublishingSchedule;
  reschedule(scheduleId: string, scheduledAt: string): PublishingSchedule;
  cancel(scheduleId: string): void;
  remove(scheduleId: string): void;
  processDue(now?: Date): Promise<{ published: number; failed: number }>;
}
