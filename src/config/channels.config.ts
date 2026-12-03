import type { ChannelId } from '@/types/channel.types';

export interface ChannelConfig {
  id: ChannelId;
  label: string;
  integrationId: string | null; // null = owned channel, no external connection needed
  colour: string; // data-visualisation colour (within brand palette family)
  captionLimit: number;
}

export const CHANNELS: Record<ChannelId, ChannelConfig> = {
  linkedin: { id: 'linkedin', label: 'LinkedIn', integrationId: 'linkedin', colour: '#F05A40', captionLimit: 3000 },
  instagram: { id: 'instagram', label: 'Instagram', integrationId: 'instagram', colour: '#F4A994', captionLimit: 2200 },
  x: { id: 'x', label: 'X (Twitter)', integrationId: 'x', colour: '#AEB2C8', captionLimit: 280 },
  youtube: { id: 'youtube', label: 'YouTube', integrationId: 'youtube', colour: '#E4DDD3', captionLimit: 5000 },
  facebook: { id: 'facebook', label: 'Facebook', integrationId: 'meta', colour: '#7B8094', captionLimit: 5000 },
  blog: { id: 'blog', label: 'Website blog', integrationId: null, colour: '#B93824', captionLimit: 20000 },
  newsletter: { id: 'newsletter', label: 'Newsletter', integrationId: 'hubspot', colour: '#D9C3B8', captionLimit: 20000 },
};

export const CHANNEL_IDS = Object.keys(CHANNELS) as ChannelId[];
