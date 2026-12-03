import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { PublishingSchedule } from '@/types/calendar.types';
import { patchById, removeById, upsertById } from './helpers';

interface CalendarState {
  schedules: PublishingSchedule[];
  upsertSchedule: (s: PublishingSchedule) => void;
  patchSchedule: (id: string, patch: Partial<PublishingSchedule>) => void;
  removeSchedule: (id: string) => void;
  removeSchedulesForContent: (contentId: string) => void;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      schedules: getInitialDemo().schedules,
      upsertSchedule: (sch) => set((s) => ({ schedules: upsertById(s.schedules, sch) })),
      patchSchedule: (id, patch) => set((s) => ({ schedules: patchById(s.schedules, id, patch) })),
      removeSchedule: (id) => set((s) => ({ schedules: removeById(s.schedules, id) })),
      removeSchedulesForContent: (contentId) => set((s) => ({ schedules: s.schedules.filter((x) => x.contentId !== contentId) })),
    }),
    { name: storageKey('calendar'), storage: jsonStorage, version: 1 },
  ),
);
