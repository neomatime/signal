/**
 * Product previews. Every image is a real render of the SIGNAL prototype (demonstration data),
 * captured by scripts/capture-previews.mjs — they are never hand-drawn mock-ups.
 */
export type PreviewKey =
  | 'overview'
  | 'content-studio'
  | 'calendar'
  | 'ai-agent'
  | 'campaigns'
  | 'analytics'
  | 'integrations'
  | 'content-library'
  | 'brand-assets'
  | 'calendar-board'
  | 'agent-automation'
  | 'agent-composer'
  | 'campaigns-table'
  | 'analytics-chart'
  | 'integrations-catalogue'
  | 'overview-channels';

export interface Preview {
  src: string;
  width: number;
  height: number;
  alt: string;
}

const p = (name: string, width: number, height: number, alt: string): Preview => ({ src: `/images/marketing/previews/${name}.webp`, width, height, alt });

export const PREVIEWS: Record<PreviewKey, Preview> = {
  overview: p('overview', 2160, 1170, 'The SIGNAL Overview: published and scheduled posts, audience reach and engagement, content reach over time and channel performance.'),
  'content-studio': p('content-studio', 2160, 1170, 'Content Studio with the SIGNAL AI composer, brand assets and the content library.'),
  calendar: p('calendar', 2160, 1170, 'The SIGNAL content calendar in month view with scheduled posts and channel indicators.'),
  'ai-agent': p('ai-agent', 2160, 1170, 'The AI Agent with its prompt area, master publishing pause and automation rules.'),
  campaigns: p('campaigns', 2160, 1170, 'Campaigns with campaign performance and the campaign list.'),
  analytics: p('analytics', 2160, 1200, 'Analytics with reach, engagement and engagement-rate KPIs, performance over time and reach by channel.'),
  integrations: p('integrations', 2160, 1170, 'Integrations with connected and available tools. Connections are simulated in the prototype.'),
  'content-library': p('content-library', 1622, 1004, 'The content library listing titles, types, statuses and dates, with search and filters by type, channel and campaign.'),
  'brand-assets': p('brand-assets', 948, 450, 'Brand assets: approved imagery kept beside the content composer.'),
  'calendar-board': p('calendar-board', 2680, 784, 'A month of scheduled content beside the list of upcoming posts.'),
  'agent-automation': p('agent-automation', 948, 864, 'The automation panel listing content planning, content creation, publishing and performance summary rules.'),
  'agent-composer': p('agent-composer', 1658, 728, 'The SIGNAL AI composer asking what you would like to create today.'),
  'campaigns-table': p('campaigns-table', 2652, 754, 'The campaign list with names, statuses, durations, reach and engagement.'),
  'analytics-chart': p('analytics-chart', 1604, 786, 'The performance-over-time chart showing daily reach.'),
  'integrations-catalogue': p('integrations-catalogue', 2680, 796, 'Connected integrations beside the catalogue of available tools.'),
  'overview-channels': p('overview-channels', 984, 712, 'Channel performance showing recent reach by channel.'),
};

export const DEFAULT_PREVIEW_CAPTION = 'SIGNAL interface preview · illustrative data';
