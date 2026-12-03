import type { ChannelId } from './channel.types';

export interface BrandGuidelines {
  voice: string;
  tone: string;
  summary: string;
  colours: { name: string; hex: string }[];
  themes: string[];
  restrictedTerms: string[];
  applyGuidelines: boolean;
}

export interface PostingWindow {
  id: string;
  days: 'weekdays' | 'everyday' | 'weekends';
  start: string; // HH:mm in workspace time zone
  end: string;
}

export interface PublishingDefaults {
  approvalRequired: boolean;
  defaultChannels: ChannelId[];
  windows: PostingWindow[];
  scheduling: 'optimal' | 'fixed';
}

export interface WorkspaceNotificationSettings {
  email: boolean;
  campaignAlerts: boolean;
  weeklySummary: boolean;
  approvals: boolean;
}

export interface ChannelPreference {
  audience: 'public' | 'connections' | 'followers';
  contentType: string;
}

export interface Workspace {
  id: string;
  name: string;
  organisation: string;
  industry: string;
  website: string;
  timeZone: string;
  language: string;
  brand: BrandGuidelines;
  publishing: PublishingDefaults;
  notifications: WorkspaceNotificationSettings;
  channelPreferences: Partial<Record<ChannelId, ChannelPreference>>;
  security: { mfaRequired: boolean; sessionTimeoutMinutes: number };
  plan: { name: string; seats: number; nextBillingDate: string; credits: number; creditsUsed: number };
}
