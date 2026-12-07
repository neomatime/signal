import type { IconKey } from './navigation';
import type { PreviewKey } from './previews';

export interface Capability {
  icon: IconKey;
  title: string;
  body: string;
}

export interface WorkflowStep {
  title: string;
  body: string;
}

export interface ProductContent {
  slug: string;
  path: string;
  /** Page heading and eyebrow label. */
  name: string;
  /** Hero description. */
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  heroImage: PreviewKey;
  capabilities: [Capability, Capability, Capability];
  showcase: {
    headline: string;
    body: string;
    image: PreviewKey;
    /** A short checklist shown under the body. */
    checklist?: string[];
    /** Honest note shown beside the showcase, e.g. that figures are illustrative. */
    note?: string;
  };
  workflow: { heading: string; subheading: string; steps: [WorkflowStep, WorkflowStep, WorkflowStep] };
  closing: { title: string; subtitle: string };
  /** Renders an extra section after the showcase. */
  extra?: 'governance' | 'integration-catalogue';
}

export const PRODUCTS: ProductContent[] = [
  {
    slug: 'content-studio',
    path: '/product/content-studio',
    name: 'Content Studio',
    tagline: 'Create compelling, on-brand content faster.',
    seoTitle: 'Content Studio — SIGNAL.',
    seoDescription: 'Draft with SIGNAL AI, keep every piece in one content library and send work through approval before it publishes.',
    heroImage: 'content-studio',
    capabilities: [
      { icon: 'sparkles', title: 'AI-assisted drafting', body: 'Turn ideas into polished, on-brand drafts.' },
      { icon: 'layers', title: 'Reusable content library', body: 'Manage, repurpose and build on your best content.' },
      { icon: 'sliders', title: 'Brand-aware creation', body: 'Stay consistent with your tone, messaging and visual brand assets.' },
    ],
    showcase: {
      headline: 'From idea to publish, all in one place.',
      body: 'Generate, refine and manage content with an AI-powered studio built for modern marketing teams. Every piece shows its type, status and campaign, and can be searched and filtered.',
      image: 'content-library',
    },
    workflow: {
      heading: 'How teams use Content Studio',
      subheading: 'A simpler, faster content workflow from idea to impact.',
      steps: [
        { title: 'Create', body: 'Generate on-brand ideas and drafts with AI.' },
        { title: 'Refine', body: 'Tailor, collaborate and keep everything on brand.' },
        { title: 'Approve and publish', body: 'Route content through review, then send it to your calendar and campaigns.' },
      ],
    },
    closing: { title: 'Start creating with Content Studio.', subtitle: 'Turn ideas into high-impact, on-brand content faster.' },
  },
  {
    slug: 'content-calendar',
    path: '/product/content-calendar',
    name: 'Content Calendar',
    tagline: 'Plan, schedule and publish your content with ease.',
    seoTitle: 'Content Calendar — SIGNAL.',
    seoDescription: 'See everything scheduled across channels in month, week or list view, and reschedule by dragging a post to a new day.',
    heroImage: 'calendar',
    capabilities: [
      { icon: 'calendar', title: 'Visual scheduling', body: 'Plan and organise your content on a clear, flexible calendar.' },
      { icon: 'layers', title: 'Channel visibility', body: 'See what’s going live across all your channels, at a glance.' },
      { icon: 'sliders', title: 'Publishing control', body: 'Schedule and reschedule from the calendar, with approval rules applied.' },
    ],
    showcase: {
      headline: 'Keep your content on track.',
      body: 'Get a clear view of what’s planned, what’s coming up and what’s live — so your content always moves forward.',
      image: 'calendar-board',
    },
    workflow: {
      heading: 'How it works in 3 steps',
      subheading: 'A simple workflow to plan, schedule and publish content.',
      steps: [
        { title: 'Plan', body: 'Add ideas and turn them into scheduled content.' },
        { title: 'Organise', body: 'See everything in a visual calendar across your channels.' },
        { title: 'Publish', body: 'Schedule content for publication, with control and flexibility.' },
      ],
    },
    closing: { title: 'Plan and publish with Content Calendar.', subtitle: 'A simpler way to keep your content moving.' },
  },
  {
    slug: 'ai-agent',
    path: '/product/ai-agent',
    name: 'AI Agent',
    tagline: 'Your intelligent marketing assistant with guardrails.',
    seoTitle: 'AI Agent — SIGNAL.',
    seoDescription: 'An assistant that plans, drafts and summarises for your brand, within automation rules, approvals and a master publishing pause that you control.',
    heroImage: 'ai-agent',
    capabilities: [
      { icon: 'sparkles', title: 'Human-in-the-loop automation', body: 'Automate marketing work with built-in guardrails and approval.' },
      { icon: 'layers', title: 'Campaign & content planning', body: 'Turn goals into an organised plan and ready content across channels.' },
      { icon: 'chart', title: 'Performance insight', body: 'Review performance summaries and suggested next steps.' },
    ],
    showcase: {
      headline: 'Automate your marketing workflow.',
      body: 'Set up simple automation rules so the AI Agent can plan, create and prepare content on your behalf — from ideas to impact.',
      image: 'agent-automation',
      checklist: ['Create rules for planning, content, publishing and reporting', 'Run on a schedule or on demand', 'Keep control with easy pause and manual override'],
    },
    extra: 'governance',
    workflow: {
      heading: 'How the AI Agent works with your team',
      subheading: 'You set the direction and the limits. The agent does the groundwork.',
      steps: [
        { title: 'Set the rules', body: 'Choose an autonomy mode, brand guardrails and posting limits.' },
        { title: 'Let it work', body: 'The agent plans, drafts and summarises on a schedule or on demand.' },
        { title: 'Review and approve', body: 'People approve what goes out. Sensitive topics always need approval.' },
      ],
    },
    closing: { title: 'Make more possible with SIGNAL AI.', subtitle: 'Plan, create and prepare content with an intelligent assistant — and keep full control.' },
  },
  {
    slug: 'campaign-management',
    path: '/product/campaign-management',
    name: 'Campaign Management',
    tagline: 'Plan, launch and track marketing campaigns from one place.',
    seoTitle: 'Campaign Management — SIGNAL.',
    seoDescription: 'Set a campaign’s goal, audience, channels and dates, let SIGNAL suggest a content plan, and track the content and results linked to it.',
    heroImage: 'campaigns',
    capabilities: [
      { icon: 'calendar', title: 'Campaign planning', body: 'Set goals, organise timelines and keep every campaign on track.' },
      { icon: 'layers', title: 'Linked content', body: 'Connect the right content, channels and assets to each campaign.' },
      { icon: 'chart', title: 'Measurable impact', body: 'Track reach, engagement and performance to see what drives results.' },
    ],
    showcase: {
      headline: 'Manage campaigns with clarity and control.',
      body: 'Get a complete view of your campaigns, from status and timing to reach and engagement, so you can move faster and focus on impact.',
      image: 'campaigns-table',
    },
    workflow: {
      heading: 'A simpler way to run campaigns',
      subheading: 'Go from plan to performance in three clear steps.',
      steps: [
        { title: 'Plan', body: 'Define your campaign, set goals and choose your channels.' },
        { title: 'Launch', body: 'Link your content and go live on schedule.' },
        { title: 'Track', body: 'Measure performance and turn insights into what’s next.' },
      ],
    },
    closing: { title: 'Start running campaigns with SIGNAL.', subtitle: 'Plan, launch and measure high-impact campaigns, all in one place.' },
  },
  {
    slug: 'analytics',
    path: '/product/analytics',
    name: 'Analytics',
    tagline: 'Measure performance and turn insight into action.',
    seoTitle: 'Analytics — SIGNAL.',
    seoDescription: 'Reach, engagement and follower growth by period, channel and campaign, with clear labelling of estimates and CSV export.',
    heroImage: 'analytics',
    capabilities: [
      { icon: 'layers', title: 'Cross-channel visibility', body: 'See performance across all your channels in one place.' },
      { icon: 'chart', title: 'Performance over time', body: 'Track reach, engagement and impact with clear, visual data.' },
      { icon: 'download', title: 'Exportable reports', body: 'Share results with your team or stakeholders as a CSV export.' },
    ],
    showcase: {
      headline: 'Turn performance data into clear action.',
      body: 'Understand what’s working, spot opportunities and make smarter, faster decisions for greater impact.',
      image: 'analytics-chart',
      note: 'Figures shown are illustrative demonstration data, not results from a live environment.',
    },
    workflow: {
      heading: 'How teams use Analytics',
      subheading: 'A simpler, faster way to measure what matters.',
      steps: [
        { title: 'Measure', body: 'Track reach, engagement and content performance across channels.' },
        { title: 'Understand', body: 'Spot trends, see what resonates and uncover new opportunities.' },
        { title: 'Act', body: 'Refine your content, campaigns and strategy with confidence.' },
      ],
    },
    closing: { title: 'Start measuring with Analytics.', subtitle: 'Turn insight into impact with SIGNAL.' },
  },
  {
    slug: 'integrations',
    path: '/product/integrations',
    name: 'Integrations',
    tagline: 'Connect your tools and bring your marketing data into SIGNAL.',
    seoTitle: 'Integrations — SIGNAL.',
    seoDescription: 'Connect social channels and marketing tools. SIGNAL only publishes to channels that are connected and allowed to publish. Connections in the prototype are simulated.',
    heroImage: 'integrations',
    capabilities: [
      { icon: 'layers', title: 'Connected channels', body: 'Bring your key marketing tools into one place.' },
      { icon: 'database', title: 'Synchronised data', body: 'Keep your audiences, content and performance in sync.' },
      { icon: 'zap', title: 'Workflow automation', body: 'Let publishing and reporting follow the channels you connect.' },
    ],
    showcase: {
      headline: 'Available integrations',
      body: 'Connect the tools you already use and centralise your marketing data in SIGNAL.',
      image: 'integrations-catalogue',
    },
    extra: 'integration-catalogue',
    workflow: {
      heading: 'How SIGNAL fits into your marketing stack',
      subheading: 'Connect your channels, unify your data, and turn it into high-impact content — all in SIGNAL.',
      steps: [
        { title: 'Connect', body: 'Bring your marketing tools and channels into SIGNAL.' },
        { title: 'Unify', body: 'Sync your data, audiences and performance.' },
        { title: 'Activate', body: 'Create, automate and measure campaigns from one place.' },
      ],
    },
    closing: { title: 'Connect your marketing stack with SIGNAL.', subtitle: 'Unify your tools, data and workflows to drive more impact.' },
  },
];

/** The AI Agent governance section (Product → AI Agent). */
export const AGENT_GOVERNANCE = {
  heading: 'Intelligent automation. Human control.',
  body: 'The AI Agent follows your brand guidelines and the limits you set. Sensitive topics — financial, safety, legal, crisis and confidential communications, and unverified claims — always go to a person for approval, whichever autonomy mode you choose.',
  controls: [
    { icon: 'badge', title: 'Brand guidelines', body: 'Voice, audience and guardrails are applied to everything the agent drafts.' },
    { icon: 'check', title: 'Review and approval', body: 'Content follows your approval rules before it is scheduled or published.' },
    { icon: 'sliders', title: 'Automation rules', body: 'You decide what the agent does, how often, and on which channels.' },
    { icon: 'eye', title: 'Manual overrides', body: 'Step in at any point; every run is recorded in the activity log.' },
    { icon: 'lock', title: 'Master publishing pause', body: 'Stop all agent publishing immediately. Content scheduled by people is unaffected.' },
  ] satisfies Capability[],
} as const;

/** Integration catalogue shown on the Integrations page. Status is deliberately honest: nothing is live yet. */
export interface CatalogueItem {
  name: string;
  description: string;
  /** Drives the icon: a channel mark where one exists, otherwise a lettered tile as in the app. */
  channel?: 'linkedin' | 'instagram' | 'x' | 'youtube' | 'facebook';
  letters?: string;
}

export const INTEGRATION_CATALOGUE: CatalogueItem[] = [
  { name: 'LinkedIn', description: 'Publish and track performance.', channel: 'linkedin' },
  { name: 'Instagram', description: 'Publish and track performance.', channel: 'instagram' },
  { name: 'X (Twitter)', description: 'Publish content and track engagement.', channel: 'x' },
  { name: 'Google Analytics', description: 'Sync website and campaign data.', letters: 'GA' },
  { name: 'Meta', description: 'Manage Facebook and Instagram together.', channel: 'facebook' },
  { name: 'YouTube', description: 'Manage uploads and performance.', channel: 'youtube' },
  { name: 'Mailchimp', description: 'Sync audiences and email campaigns.', letters: 'M' },
  { name: 'Canva', description: 'Access and publish designs.', letters: 'C' },
  { name: 'Slack', description: 'Get updates and campaign alerts.', letters: 'S' },
  { name: 'TikTok', description: 'Publish short-form video.', letters: 'T' },
];

export const INTEGRATION_STATUS_NOTE =
  'Every connection in the current prototype is simulated: nothing is sent to, or read from, a real platform. Live connections need server-side authorisation that has not been built yet, so none of these integrations should be treated as available for production use.';
