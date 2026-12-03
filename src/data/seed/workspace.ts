import type { Workspace } from '@/types/workspace.types';
import type { SeedContext } from './context';

export function seedWorkspace(ctx: SeedContext): Workspace {
  return {
    id: 'ws_himark',
    name: 'HIMARK Marketing',
    organisation: 'HIMARK (Pty) Ltd',
    industry: 'Mining technology & services',
    website: 'himark.demo',
    timeZone: 'Africa/Johannesburg',
    language: 'en-ZA',
    brand: {
      voice: 'Confident & Conversational',
      tone: 'Clear, grounded and optimistic. Lead with evidence, speak plainly, avoid hype.',
      summary: 'Position HIMARK as a credible partner for safer, smarter and more sustainable mining. Every claim must be verifiable.',
      colours: [
        { name: 'Signal Vermilion', hex: '#F05A40' },
        { name: 'Carbon', hex: '#17191F' },
        { name: 'Warm Ivory', hex: '#F7F5F0' },
        { name: 'Soft Clay', hex: '#F2D8CF' },
        { name: 'Graphite', hex: '#686B73' },
        { name: 'Deep Vermilion', hex: '#B93824' },
      ],
      themes: ['Mining innovation', 'Operational excellence', 'Safety culture', 'People & skills', 'Sustainable operations'],
      restrictedTerms: ['zero harm guaranteed', 'best in the world', 'carbon neutral'],
      applyGuidelines: true,
    },
    publishing: {
      approvalRequired: true,
      defaultChannels: ['linkedin', 'instagram'],
      windows: [{ id: 'w1', days: 'weekdays', start: '09:00', end: '18:00' }],
      scheduling: 'optimal',
    },
    notifications: { email: true, campaignAlerts: true, weeklySummary: false, approvals: true },
    channelPreferences: {
      linkedin: { audience: 'public', contentType: 'Image / Post' },
      instagram: { audience: 'public', contentType: 'Image / Reel' },
      x: { audience: 'public', contentType: 'Post' },
      newsletter: { audience: 'followers', contentType: 'Email' },
    },
    security: { mfaRequired: true, sessionTimeoutMinutes: 30 },
    plan: { name: 'Pro (illustrative)', seats: 10, nextBillingDate: ctx.day(87), credits: 10000, creditsUsed: 7420 },
  };
}
