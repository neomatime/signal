import type { Integration } from '@/types/integration.types';
import type { SeedContext } from './context';

export function seedIntegrations(ctx: SeedContext): Integration[] {
  const base = (p: Partial<Integration> & Pick<Integration, 'id' | 'name' | 'description' | 'category'>): Integration => ({
    longDescription: p.description,
    capabilities: [],
    channel: null,
    status: 'available',
    account: null,
    accountOptions: ['HIMARK', 'HIMARK Careers'],
    connectedAt: null,
    lastSyncAt: null,
    permissions: { publish: false, readAnalytics: true, importContacts: false },
    sync: { frequency: 'hourly', importHistory: true },
    health: null,
    ...p,
  });
  const connected = (p: Parameters<typeof base>[0], days: number, account: string) =>
    base({ status: 'connected', account, connectedAt: ctx.ago(days * 24), lastSyncAt: ctx.ago(0.3 + days / 100), health: 'healthy', ...p });

  return [
    connected({ id: 'linkedin', name: 'LinkedIn', description: 'Publish and track performance.', longDescription: 'Publish posts and articles to your LinkedIn company page and import post-level performance.', category: 'social', channel: 'linkedin', capabilities: ['Publish posts', 'Schedule posts', 'Post analytics', 'Follower insights'], permissions: { publish: true, readAnalytics: true, importContacts: false }, accountOptions: ['HIMARK (Company page)', 'HIMARK Careers (Showcase page)'] }, 400, 'HIMARK (Company page)'),
    connected({ id: 'instagram', name: 'Instagram', description: 'Publish and track performance.', longDescription: 'Publish images, carousels and reels to Instagram Business and import engagement metrics.', category: 'social', channel: 'instagram', capabilities: ['Publish images', 'Publish reels', 'Engagement analytics'], permissions: { publish: true, readAnalytics: true, importContacts: false }, accountOptions: ['@himark', '@himark.careers'] }, 380, '@himark'),
    connected({ id: 'x', name: 'X (Twitter)', description: 'Publish content and track engagement.', longDescription: 'Publish posts and threads to X and import engagement metrics.', category: 'social', channel: 'x', capabilities: ['Publish posts', 'Threads', 'Engagement analytics'], permissions: { publish: true, readAnalytics: true, importContacts: false }, accountOptions: ['@HIMARK', '@HIMARK_News'] }, 200, '@HIMARK'),
    connected({ id: 'google_analytics', name: 'Google Analytics', description: 'Sync website and campaign data.', longDescription: 'Import website sessions and campaign attribution for blog content.', category: 'analytics', capabilities: ['Website sessions', 'Campaign attribution', 'Blog reach'], accountOptions: ['himark.demo — GA4'] }, 500, 'himark.demo — GA4'),
    connected({ id: 'hubspot', name: 'HubSpot', description: 'Sync leads and campaign activity.', longDescription: 'Send newsletters, sync leads and attribute campaign activity.', category: 'crm', channel: 'newsletter', capabilities: ['Newsletter sending', 'Lead sync', 'Campaign attribution'], permissions: { publish: true, readAnalytics: true, importContacts: true }, accountOptions: ['HIMARK Marketing Hub'] }, 300, 'HIMARK Marketing Hub'),
    connected({ id: 'microsoft_365', name: 'Microsoft 365', description: 'Access and manage content files.', longDescription: 'Browse SharePoint and OneDrive files and attach them to content.', category: 'productivity', capabilities: ['File access', 'Calendar sync'], accountOptions: ['himark.demo tenant'] }, 600, 'himark.demo tenant'),
    base({ id: 'meta', name: 'Meta', description: 'Manage Facebook and Instagram together.', category: 'social', channel: 'facebook', capabilities: ['Facebook Page publishing', 'Ads insights'], accountOptions: ['HIMARK Facebook Page'] }),
    base({ id: 'youtube', name: 'YouTube', description: 'Manage uploads and performance.', category: 'video', channel: 'youtube', capabilities: ['Video uploads', 'Video analytics'], accountOptions: ['HIMARK Channel'] }),
    base({ id: 'mailchimp', name: 'Mailchimp', description: 'Sync audiences and email campaigns.', category: 'email', capabilities: ['Audience sync', 'Email campaigns'] }),
    base({ id: 'canva', name: 'Canva', description: 'Access and publish designs.', category: 'design', capabilities: ['Import designs', 'Brand kit sync'] }),
    base({ id: 'slack', name: 'Slack', description: 'Get updates and campaign alerts.', category: 'messaging', capabilities: ['Approval alerts', 'Publishing alerts'] }),
    base({ id: 'tiktok', name: 'TikTok', description: 'Publish short-form video.', category: 'video', capabilities: ['Video publishing'] }),
    base({ id: 'wordpress', name: 'WordPress', description: 'Publish articles to your website.', category: 'productivity', capabilities: ['Article publishing'] }),
    base({ id: 'google_drive', name: 'Google Drive', description: 'Attach files from Drive.', category: 'productivity', capabilities: ['File access'] }),
    base({ id: 'salesforce', name: 'Salesforce', description: 'Connect campaigns to pipeline.', category: 'crm', capabilities: ['Campaign influence'] }),
    base({ id: 'teams', name: 'Microsoft Teams', description: 'Share approvals with your team.', category: 'messaging', capabilities: ['Approval alerts'] }),
    base({ id: 'notion', name: 'Notion', description: 'Bring briefs into SIGNAL.', category: 'productivity', capabilities: ['Brief import'] }),
    base({ id: 'dropbox', name: 'Dropbox', description: 'Attach media from Dropbox.', category: 'productivity', capabilities: ['File access'] }),
  ];
}
