import type { Capability } from './products';
import type { PreviewKey } from './previews';

export interface SolutionContent {
  slug: string;
  path: string;
  name: string;
  /** Hero headline, one entry per line. */
  headline: [string, string] | [string, string, string];
  description: string;
  seoTitle: string;
  seoDescription: string;
  heroImage: PreviewKey;
  benefits: [Capability, Capability, Capability];
  editorial: { headline: string; body: string; image: PreviewKey };
  /** Product slugs this solution leans on. */
  related: string[];
  closing: { title: string; subtitle: string };
}

export const SOLUTIONS: SolutionContent[] = [
  {
    slug: 'marketing-teams',
    path: '/solutions/marketing-teams',
    name: 'Marketing Teams',
    headline: ['One workspace.', 'From idea to impact.'],
    description: 'Bring content, campaigns and performance together so your marketing team can focus on the work that matters.',
    seoTitle: 'SIGNAL for Marketing Teams — one workspace from idea to report',
    seoDescription: 'Plan, create, approve, publish and measure in one place, with roles that match how your marketing team works.',
    heroImage: 'overview',
    benefits: [
      { icon: 'users', title: 'Work as one team', body: 'Keep priorities and content in view.' },
      { icon: 'calendar', title: 'Plan with clarity', body: 'Connect campaigns to your publishing calendar.' },
      { icon: 'chart', title: 'Measure together', body: 'Understand performance in one place.' },
    ],
    editorial: {
      headline: 'Keep everyone moving in the same direction.',
      body: 'Plan campaigns, organise content and follow progress without switching between disconnected tools.',
      image: 'campaigns-table',
    },
    related: ['campaign-management', 'content-calendar', 'analytics'],
    closing: { title: 'Bring your marketing team together.', subtitle: 'Make your presence felt with SIGNAL.' },
  },
  {
    slug: 'corporate-communications',
    path: '/solutions/corporate-communications',
    name: 'Corporate Communications',
    headline: ['Every message.', 'Considered.'],
    description: 'Create consistent corporate communications with a clear path from draft to review and publication.',
    seoTitle: 'SIGNAL for Corporate Communications — governed, approved messaging',
    seoDescription: 'Financial, safety, legal and other sensitive announcements always require human approval before anything is scheduled or published.',
    heroImage: 'content-studio',
    benefits: [
      { icon: 'pen', title: 'Clear messaging', body: 'Draft and refine announcements in one studio.' },
      { icon: 'shield', title: 'Governed workflows', body: 'Sensitive topics always need human approval before scheduling.' },
      { icon: 'calendar', title: 'Coordinated publishing', body: 'Plan announcement dates across channels on one calendar.' },
    ],
    editorial: {
      headline: 'Communicate with confidence.',
      body: 'Plan announcements, coordinate publication dates and keep your corporate voice consistent — with review and approval on the path to publication.',
      image: 'calendar-board',
    },
    related: ['content-studio', 'content-calendar'],
    closing: { title: 'Give every message a clear purpose.', subtitle: 'Make your presence felt with SIGNAL.' },
  },
  {
    slug: 'brand-management',
    path: '/solutions/brand-management',
    name: 'Brand Management',
    headline: ['One brand.', 'A consistent voice.'],
    description: 'Bring your brand assets, messaging and AI-assisted content creation into a cohesive workspace.',
    seoTitle: 'SIGNAL for Brand Management — keep every channel on-brand',
    seoDescription: 'Brand voice, guardrails, assets and templates are applied when content is created, whether by your team or the AI agent.',
    heroImage: 'content-studio',
    benefits: [
      { icon: 'folder', title: 'Organised assets', body: 'Keep approved imagery and templates in one brand library.' },
      { icon: 'badge', title: 'Consistent voice', body: 'Set your brand voice and guardrails once, and apply them to every draft.' },
      { icon: 'check', title: 'Editorial control', body: 'Review and approval keep content on-brand before it goes out.' },
    ],
    editorial: {
      headline: 'Your identity, always within reach.',
      body: 'Brand assets sit beside the composer, so approved imagery and guidance are available whenever you create — by your team or by the AI agent.',
      image: 'brand-assets',
    },
    related: ['content-studio', 'ai-agent'],
    closing: { title: 'Make your brand unmistakable.', subtitle: 'Make your presence felt with SIGNAL.' },
  },
  {
    slug: 'marketing-automation',
    path: '/solutions/marketing-automation',
    name: 'Marketing Automation',
    headline: ['Less repetition.', 'More intention.'],
    description: 'Let SIGNAL’s AI agent assist with recurring marketing tasks while you remain in control of what gets published.',
    seoTitle: 'SIGNAL for Marketing Automation — recurring work, handled',
    seoDescription: 'Set rules for the AI agent to draft, plan or summarise on a cadence, within the limits and posting windows you define.',
    heroImage: 'ai-agent',
    benefits: [
      { icon: 'sparkles', title: 'Intelligent assistance', body: 'Let the agent plan, draft and summarise on your behalf.' },
      { icon: 'workflow', title: 'Repeatable workflows', body: 'Set rules that run daily, weekly or on demand.' },
      { icon: 'eye', title: 'Human oversight', body: 'Approvals, limits and a master pause stay in your hands.' },
    ],
    editorial: {
      headline: 'Automate the work, not the judgement.',
      body: 'Set recurring rules, review what the agent has done and keep approvals and publishing controls firmly with your team.',
      image: 'agent-automation',
    },
    related: ['ai-agent', 'content-calendar'],
    closing: { title: 'Work smarter with SIGNAL AI.', subtitle: 'Make your presence felt with SIGNAL.' },
  },
  {
    slug: 'content-management',
    path: '/solutions/content-management',
    name: 'Content Management',
    headline: ['Every idea,', 'in its right place.'],
    description: 'Create, organise and reuse content in a single library, from the first draft to publication.',
    seoTitle: 'SIGNAL for Content Management — every asset, version and approval',
    seoDescription: 'Search, filter and reuse content and assets, with a clear status and approval history for every piece.',
    heroImage: 'content-studio',
    benefits: [
      { icon: 'folder', title: 'One content library', body: 'Every draft, asset and published piece in one place.' },
      { icon: 'search', title: 'Find what matters', body: 'Search and filter by type, channel, status and campaign.' },
      { icon: 'layers', title: 'Reuse with purpose', body: 'Repurpose your best work and start from templates.' },
    ],
    editorial: {
      headline: 'Find it. Refine it. Use it again.',
      body: 'A searchable library with clear statuses and approval history makes it easy to build on what already works.',
      image: 'content-library',
    },
    related: ['content-studio', 'campaign-management'],
    closing: { title: 'Give your content a home.', subtitle: 'Make your presence felt with SIGNAL.' },
  },
];
