export type RoleId = 'owner' | 'administrator' | 'marketing_manager' | 'editor' | 'approver' | 'viewer';

export interface User {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  phone: string;
  location: string;
  avatar: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  title: string;
  role: RoleId;
  status: 'active' | 'invited';
  avatar: string | null;
  teams: string[];
  joinedAt: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';
export type CalendarViewPreference = 'month' | 'week' | 'list';
export type MotionPreference = 'system' | 'reduce' | 'full';

export interface PersonalNotificationPreferences {
  campaignUpdates: boolean;
  contentActivity: boolean;
  calendarReminders: boolean;
  approvalRequests: boolean;
}

export interface UserPreferences {
  language: string;
  theme: ThemePreference;
  calendarView: CalendarViewPreference;
  motion: MotionPreference;
  notifications: PersonalNotificationPreferences;
}

export interface SessionRecord {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}
