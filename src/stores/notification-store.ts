import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getInitialDemo } from '@/data/initialise-demo';
import { jsonStorage, storageKey } from '@/lib/storage/persist';
import type { ActivityRecord, AppNotification } from '@/types/notification.types';
import { uid } from '@/lib/utils';

interface NotificationState {
  notifications: AppNotification[];
  activity: ActivityRecord[];
  notify: (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearEligible: () => void;
  clearOne: (id: string) => void;
  log: (a: Omit<ActivityRecord, 'id' | 'at'>) => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      notifications: getInitialDemo().notifications,
      activity: getInitialDemo().activity,
      notify: (n) => set((s) => ({ notifications: [{ ...n, id: uid('n'), createdAt: new Date().toISOString(), read: false }, ...s.notifications].slice(0, 60) })),
      markRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      clearEligible: () => set((s) => ({ notifications: s.notifications.filter((n) => !n.clearable) })),
      clearOne: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id || !n.clearable) })),
      log: (a) => set((s) => ({ activity: [{ ...a, id: uid('act'), at: new Date().toISOString() }, ...s.activity].slice(0, 400) })),
    }),
    { name: storageKey('notifications'), storage: jsonStorage, version: 1 },
  ),
);
