import type { ChannelId } from './channel.types';

export type IntegrationCategory = 'social' | 'analytics' | 'crm' | 'productivity' | 'email' | 'design' | 'messaging' | 'video';
export type IntegrationStatus = 'connected' | 'available' | 'error';

export interface Integration {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  category: IntegrationCategory;
  capabilities: string[];
  channel: ChannelId | null;
  status: IntegrationStatus;
  account: string | null;
  accountOptions: string[];
  connectedAt: string | null;
  lastSyncAt: string | null;
  permissions: { publish: boolean; readAnalytics: boolean; importContacts: boolean };
  sync: { frequency: 'realtime' | 'hourly' | 'daily'; importHistory: boolean };
  health: 'healthy' | 'degraded' | null;
}
