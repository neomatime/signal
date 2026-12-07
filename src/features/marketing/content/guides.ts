import type { IconKey } from './navigation';
import type { PreviewKey } from './previews';

export type GuideCategoryId = 'overview' | 'content-studio' | 'content-calendar' | 'ai-agent' | 'campaigns' | 'analytics' | 'integrations';

export interface GuideCategory {
  id: GuideCategoryId;
  label: string;
  description: string;
  icon: IconKey;
}

export const GUIDE_CATEGORIES: GuideCategory[] = [
  { id: 'overview', label: 'Overview', description: 'Get oriented, set up your workspace and learn the basics.', icon: 'grid' },
  { id: 'content-studio', label: 'Content Studio', description: 'Create, refine and publish on-brand content with AI.', icon: 'layers' },
  { id: 'content-calendar', label: 'Content Calendar', description: 'Plan, schedule and reschedule across channels.', icon: 'calendar' },
  { id: 'ai-agent', label: 'AI Agent', description: 'Automate planning and drafting within your guardrails.', icon: 'sparkles' },
  { id: 'campaigns', label: 'Campaigns', description: 'Plan, organise and run multi-channel campaigns.', icon: 'megaphone' },
  { id: 'analytics', label: 'Analytics', description: 'Measure performance and turn insight into impact.', icon: 'chart' },
  { id: 'integrations', label: 'Integrations', description: 'Connect SIGNAL with your channels and tools.', icon: 'plug' },
];

export interface GuideStep {
  title: string;
  body: string;
}

export interface GuideNote {
  /** `available` is what works in the prototype today; `planned` is not built yet; `tip` is advice. */
  kind: 'available' | 'planned' | 'tip';
  text: string;
}

export interface Guide {
  slug: string;
  title: string;
  /** Short label used in lists (e.g. quick-start). */
  shortTitle: string;
  category: GuideCategoryId;
  summary: string;
  intro: string;
  readMinutes: number;
  steps: GuideStep[];
  notes: GuideNote[];
  image: PreviewKey;
  keywords: string[];
  related: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'platform-overview',
    title: 'A tour of the SIGNAL Overview',
    shortTitle: 'Platform overview',
    category: 'overview',
    summary: 'Read your workspace at a glance: what is published, what is coming up and how content is performing.',
    intro: 'The Overview is the home of your workspace. It answers three questions quickly: what has gone out, what is scheduled next, and how it is performing.',
    readMinutes: 3,
    steps: [
      { title: 'Open the Overview', body: 'Choose Overview in the top navigation. Four headline figures — published posts, scheduled posts, audience reach and engagement rate — summarise the workspace.' },
      { title: 'Read Content reach', body: 'The chart shows cumulative audience reach from published content. Use the period menu to change the range, for example to the last 90 days.' },
      { title: 'Compare channels', body: 'Channel performance lists recent reach for each channel, with a small trend line beside every figure.' },
      { title: 'Check what is next', body: 'Scroll to Upcoming content for the next scheduled posts, and Recent activity for the latest updates, approvals and changes.' },
      { title: 'Start work', body: 'Use Create content or Open calendar at the top of the page to jump straight into the next task.' },
    ],
    notes: [{ kind: 'available', text: 'Every figure in the prototype is demonstration data and is labelled as simulated where it is an estimate.' }],
    image: 'overview',
    keywords: ['dashboard', 'home', 'reach', 'kpi', 'engagement', 'activity'],
    related: ['set-up-your-workspace', 'track-performance-with-analytics'],
  },
  {
    slug: 'set-up-your-workspace',
    title: 'Set up your workspace',
    shortTitle: 'Set up your workspace',
    category: 'overview',
    summary: 'Set your workspace name, brand voice, publishing rules and team roles.',
    intro: 'Workspace settings are the defaults everything else follows: your time zone and language, your brand voice, whether approval is required before publishing, and who can do what.',
    readMinutes: 4,
    steps: [
      { title: 'Open Settings', body: 'Open the account menu (your avatar, top right) and choose Settings.' },
      { title: 'Set the basics', body: 'Under Workspace Settings, check the workspace name, time zone and default language. Scheduling and day-bucketing use the workspace time zone.' },
      { title: 'Define your brand', body: 'In Brand Preferences, choose a default brand voice and add content guardrails — things every draft should keep to or avoid.' },
      { title: 'Choose publishing rules', body: 'In Publishing Defaults, set your posting windows and decide whether approval is required before content can be scheduled or published.' },
      { title: 'Review AI and notifications', body: 'Check AI Agent Controls and Notifications, then choose Save changes.' },
      { title: 'Add your team', body: 'In the team section, assign each person a role: Owner, Administrator, Marketing Manager, Editor, Approver or Viewer.' },
    ],
    notes: [
      { kind: 'tip', text: 'Roles limit what people can do. Editors create and edit content but cannot approve or publish; Approvers review and approve.' },
      { kind: 'available', text: 'Billing & Plan inside Settings is illustrative in the prototype. No payments are processed.' },
    ],
    image: 'overview',
    keywords: ['settings', 'workspace', 'team', 'roles', 'brand voice', 'time zone', 'approval', 'permissions'],
    related: ['create-and-publish-content', 'set-agent-guardrails'],
  },
  {
    slug: 'connect-your-channels',
    title: 'Connect your channels',
    shortTitle: 'Connect your channels',
    category: 'integrations',
    summary: 'Connect, test, reconnect and disconnect the channels SIGNAL publishes to.',
    intro: 'SIGNAL only publishes to a channel that is connected and allowed to publish. Integrations is where you manage those connections and see their health.',
    readMinutes: 3,
    steps: [
      { title: 'Open Integrations', body: 'Choose Integrations in the top navigation. Connected integrations are listed on the left and available ones on the right.' },
      { title: 'Connect a tool', body: 'Choose Connect on a platform, review the account and the permissions it will have, and confirm.' },
      { title: 'Check its status', body: 'A connected integration shows its status and last sync. Open the ⋯ menu beside it to test the connection, reconnect or disconnect.' },
      { title: 'Know what a disconnect does', body: 'If a channel is disconnected, or lacks permission to publish, posts for that channel cannot be published. They are flagged so you can reconnect and reschedule.' },
    ],
    notes: [
      { kind: 'available', text: 'In the prototype every connection is simulated. Nothing is sent to or read from a real platform.' },
      { kind: 'planned', text: 'Live connections to LinkedIn, Instagram, X and the other platforms will need server-side authorisation, which has not been built yet.' },
    ],
    image: 'integrations',
    keywords: ['connect', 'linkedin', 'instagram', 'x', 'twitter', 'oauth', 'channels', 'tools', 'reconnect'],
    related: ['schedule-on-the-calendar', 'create-and-publish-content'],
  },
  {
    slug: 'create-and-publish-content',
    title: 'Create and publish with Content Studio',
    shortTitle: 'Create and publish content',
    category: 'content-studio',
    summary: 'Take a piece of content from first draft through approval to a scheduled or published post.',
    intro: 'Every piece of content moves through clear statuses, so you always know where it stands and what is needed next.',
    readMinutes: 5,
    steps: [
      { title: 'Start a draft', body: 'Open Content Studio and choose New content, or pick a type such as LinkedIn Post beneath the SIGNAL AI prompt to start from a draft.' },
      { title: 'Write and refine', body: 'Add a title and body, choose the channel and type, and add hashtags, uploaded media or approved brand assets. Link the content to a campaign if it belongs to one.' },
      { title: 'Save as a draft', body: 'Save your work. The piece appears in Your content library with the status Draft.' },
      { title: 'Submit for approval', body: 'When approval is required, submit the piece for review. Its status becomes Awaiting approval, and an approver can approve it or request changes.' },
      { title: 'Schedule or publish', body: 'Once approved, schedule it for a date and time, or publish it when the channel is connected and allowed to publish. Its status moves to Scheduled and then Published.' },
    ],
    notes: [
      { kind: 'tip', text: 'Statuses run Draft → Awaiting approval → Approved → Scheduled → Published. Changes requested sends a piece back to its author.' },
      { kind: 'tip', text: 'Editing the substance of approved content — such as its title, body or channel — requires a fresh approval. Published content is locked.' },
      { kind: 'available', text: 'Financial, safety, legal, crisis, confidential and unverified-claim content always requires human approval.' },
    ],
    image: 'content-studio',
    keywords: ['draft', 'approval', 'publish', 'schedule', 'editor', 'status', 'new content', 'library', 'hashtags'],
    related: ['draft-with-signal-ai', 'schedule-on-the-calendar'],
  },
  {
    slug: 'draft-with-signal-ai',
    title: 'Draft with SIGNAL AI',
    shortTitle: 'Draft with SIGNAL AI',
    category: 'content-studio',
    summary: 'Turn a short prompt into an on-brand draft, then refine it in the editor.',
    intro: 'SIGNAL AI helps you get from a blank page to a first draft. You stay in charge of what the draft says and whether it goes out.',
    readMinutes: 3,
    steps: [
      { title: 'Describe what you need', body: 'In Content Studio, type what you would like to create in the SIGNAL AI box — or choose a prompt such as Industry Insight or Product Update.' },
      { title: 'Review the draft', body: 'SIGNAL AI returns a draft for the channel you chose, shaped by your brand voice and guardrails.' },
      { title: 'Refine it', body: 'Open the draft in the editor and edit it as you would any other content.' },
      { title: 'Send it through approval', body: 'AI-assisted content follows the same approval rules as everything else, and is marked as created with SIGNAL AI.' },
    ],
    notes: [
      { kind: 'available', text: 'In the prototype the assistant is simulated, so drafts are illustrative.' },
      { kind: 'planned', text: 'Live generation needs a server-side AI service with the same guardrails, which has not been built yet.' },
    ],
    image: 'agent-composer',
    keywords: ['ai', 'generate', 'prompt', 'draft', 'assistant', 'composer', 'brand voice'],
    related: ['create-and-publish-content', 'set-agent-guardrails'],
  },
  {
    slug: 'schedule-on-the-calendar',
    title: 'Schedule and reschedule on the calendar',
    shortTitle: 'Schedule on the calendar',
    category: 'content-calendar',
    summary: 'See everything planned across channels and move posts by dragging them.',
    intro: 'The calendar shows what is scheduled, what has been published and anything that needs attention, across every channel.',
    readMinutes: 3,
    steps: [
      { title: 'Open the calendar', body: 'Choose Calendar in the top navigation and pick Month, Week or List view.' },
      { title: 'Schedule content', body: 'Choose Schedule content, select an approved piece, and set the date and time.' },
      { title: 'Reschedule', body: 'Drag a post to a new day, or open it and choose Reschedule. Keyboard users can pick a post up with Space or Enter, move it with the arrow keys and drop it the same way.' },
      { title: 'Filter what you see', body: 'Use Filters and the Publish channels switches to show or hide channels, campaigns and statuses.' },
      { title: 'Handle failures', body: 'A post that could not publish — for example because its channel is disconnected — is flagged. Reconnect the channel, then reschedule it.' },
    ],
    notes: [
      { kind: 'tip', text: 'Only content that has the approvals it needs can be scheduled.' },
      { kind: 'available', text: 'Publishing in the prototype is simulated while the app is open; nothing reaches a real platform.' },
    ],
    image: 'calendar',
    keywords: ['calendar', 'schedule', 'reschedule', 'drag', 'month', 'week', 'list', 'upcoming'],
    related: ['create-and-publish-content', 'connect-your-channels'],
  },
  {
    slug: 'automate-with-the-ai-agent',
    title: 'Automate with the AI Agent',
    shortTitle: 'Automate with the AI Agent',
    category: 'ai-agent',
    summary: 'Ask the agent for help and set rules that plan, draft and summarise for you.',
    intro: 'The AI Agent handles the groundwork — planning, drafting and summaries — while approvals and publishing controls stay with your team.',
    readMinutes: 4,
    steps: [
      { title: 'Open the AI Agent', body: 'Choose AI Agent in the top navigation. Ask SIGNAL anything, or start with Write a post, Plan a campaign, Generate ideas or Analyse performance.' },
      { title: 'Review the automation rules', body: 'The Automation panel lists the rules — content planning, content creation, publishing and performance summary — with their cadence and when each last ran.' },
      { title: 'Switch automation on or off', body: 'Use the switch at the top of the panel to turn automation on or off for the workspace.' },
      { title: 'Run it now', body: 'Choose Run automation to run rules immediately. A progress drawer shows each step as it completes.' },
      { title: 'Follow what happened', body: 'Recent agent activity records every run, so you can see what the agent did and when.' },
      { title: 'Pause if you need to', body: 'Master pause stops all agent publishing immediately. Content scheduled by people is unaffected.' },
    ],
    notes: [{ kind: 'available', text: 'The agent in the prototype is simulated and uses demonstration data.' }],
    image: 'ai-agent',
    keywords: ['agent', 'automation', 'rules', 'pause', 'run', 'activity', 'ai', 'schedule'],
    related: ['set-agent-guardrails', 'draft-with-signal-ai'],
  },
  {
    slug: 'set-agent-guardrails',
    title: 'Set the agent’s autonomy and guardrails',
    shortTitle: 'Set agent guardrails',
    category: 'ai-agent',
    summary: 'Choose how much the agent can do on its own and set the limits it works within.',
    intro: 'Agent Settings decide how independent the agent is and what it must never do. Some content always goes to a person, whatever you choose.',
    readMinutes: 4,
    steps: [
      { title: 'Open Agent Settings', body: 'On the AI Agent page, choose Agent Settings.' },
      { title: 'Choose an autonomy mode', body: 'Assisted keeps people in the lead, Controlled (recommended) lets the agent prepare work within your rules, and Full gives it the most room.' },
      { title: 'Describe your brand', body: 'Set the brand voice, audience, objectives, themes and the channels the agent may work on.' },
      { title: 'Add guardrails', body: 'List prohibited topics and guardrails — for example, “Keep claims compliant”. Choose whether every item needs approval.' },
      { title: 'Set the limits', body: 'Choose a posting frequency and window, and set daily and weekly limits.' },
      { title: 'Save', body: 'Save your changes. You can pause all agent publishing at any time from the AI Agent page.' },
    ],
    notes: [
      { kind: 'tip', text: 'Financial, safety, legal, crisis, confidential and unverified environmental or community claims always require human approval, in every mode.' },
    ],
    image: 'agent-automation',
    keywords: ['guardrails', 'autonomy', 'assisted', 'controlled', 'full', 'limits', 'approval', 'brand voice', 'prohibited'],
    related: ['automate-with-the-ai-agent', 'set-up-your-workspace'],
  },
  {
    slug: 'run-marketing-campaigns',
    title: 'Run multi-channel campaigns',
    shortTitle: 'Run marketing campaigns',
    category: 'campaigns',
    summary: 'Plan a campaign, link its content and follow it from draft to completion.',
    intro: 'A campaign brings a goal, an audience, channels and dates together, and keeps the content and results linked to it in one place.',
    readMinutes: 4,
    steps: [
      { title: 'Create a campaign', body: 'Open Campaigns and choose Create campaign. Set its name, goal, audience, channels and dates.' },
      { title: 'Plan the content', body: 'Have SIGNAL AI draft the content plan, then adjust it to suit — or add your own pieces.' },
      { title: 'Link content', body: 'Link existing content to the campaign, or choose the campaign when you create new content.' },
      { title: 'Follow its status', body: 'Use the tabs — All, Active, Scheduled, Completed and Archived — to see where each campaign stands.' },
      { title: 'Review results', body: 'Open a campaign to see its linked content and performance, and use its menu for actions such as editing or archiving.' },
    ],
    notes: [{ kind: 'available', text: 'Campaign performance counts campaign-linked content only, and reach is summed across channels. Figures in the prototype are simulated.' }],
    image: 'campaigns',
    keywords: ['campaign', 'plan', 'goals', 'linked content', 'status', 'archive', 'reach', 'engagement'],
    related: ['track-performance-with-analytics', 'create-and-publish-content'],
  },
  {
    slug: 'track-performance-with-analytics',
    title: 'Track performance with Analytics',
    shortTitle: 'Track performance',
    category: 'analytics',
    summary: 'Filter by period, channel and campaign, read the figures correctly and export a report.',
    intro: 'Analytics shows how content is performing, with clear labelling so you can tell a change in percent from a change in percentage points, and a summed figure from an estimate.',
    readMinutes: 4,
    steps: [
      { title: 'Open Analytics', body: 'Choose Analytics in the top navigation.' },
      { title: 'Choose what to look at', body: 'Pick a period such as the last 30 days, and narrow the view by channel or campaign.' },
      { title: 'Read the headline figures', body: 'Total reach, engagement, engagement rate and published content each show their change against the previous period. Engagement rate changes are in percentage points (pp).' },
      { title: 'Explore the charts', body: 'Performance over time shows daily values; switch the metric from the menu. Reach by channel shows each channel’s share of total reach.' },
      { title: 'Find what works', body: 'Top performing content and Audience insights help you see what resonates.' },
      { title: 'Export a report', body: 'Choose Export Report to download the figures as a CSV file you can share.' },
    ],
    notes: [
      { kind: 'tip', text: 'Where unique reach is an estimate rather than a sum across channels, Analytics says so.' },
      { kind: 'available', text: 'All figures in the prototype are simulated demonstration data.' },
    ],
    image: 'analytics',
    keywords: ['analytics', 'reach', 'engagement', 'export', 'csv', 'report', 'filters', 'performance', 'kpi', 'chart'],
    related: ['run-marketing-campaigns', 'platform-overview'],
  },
];

export const FEATURED_GUIDE_SLUGS = ['create-and-publish-content', 'track-performance-with-analytics', 'run-marketing-campaigns'] as const;
export const QUICK_START_SLUGS = ['platform-overview', 'set-up-your-workspace', 'connect-your-channels', 'create-and-publish-content'] as const;
export const START_HERE_SLUGS = ['set-up-your-workspace', 'create-and-publish-content', 'run-marketing-campaigns'] as const;

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const categoryById = (id: GuideCategoryId) => GUIDE_CATEGORIES.find((c) => c.id === id)!;
