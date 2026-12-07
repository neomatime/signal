import type { IconKey } from './navigation';

export interface FaqLink {
  label: string;
  /** Internal route, or `demo` to open the existing demo request. */
  to: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  link?: FaqLink;
}

export interface FaqCategory {
  id: string;
  label: string;
  description: string;
  icon: IconKey;
  items: FaqItem[];
}

/**
 * Answers describe the current functional prototype only. Where something is unconfirmed — pricing,
 * trial terms, live platform connections, certifications — the answer says so rather than guessing.
 */
export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'getting-started',
    label: 'Getting Started',
    description: 'Set up your workspace and get up and running quickly.',
    icon: 'play',
    items: [
      {
        id: 'what-is-signal',
        question: 'What is SIGNAL?',
        answer:
          'SIGNAL is HIMARK’s marketing operating system: one workspace to create content, plan it on a calendar, run campaigns, let a governed AI agent assist, and measure performance. This website describes SIGNAL as it works in the current functional prototype, which uses demonstration data.',
        link: { label: 'Read the platform overview', to: '/resources/guides/platform-overview' },
      },
      {
        id: 'create-account',
        question: 'How do I create an account?',
        answer:
          'Self-service sign-up is not open yet. You can explore the demonstration workspace with Get Started: the prototype sign-in accepts any email address and a password of eight or more characters, and nothing is stored or sent. To discuss access for your team, book a demo.',
        link: { label: 'Book a demo', to: 'demo' },
      },
      {
        id: 'free-trial',
        question: 'Is there a free trial?',
        answer: 'No trial has been announced and no trial terms have been confirmed. The demonstration workspace is open to explore now, and booking a demo is the best way to discuss what suits your team.',
        link: { label: 'Book a demo', to: 'demo' },
      },
    ],
  },
  {
    id: 'content-creation',
    label: 'Content Creation',
    description: 'Create, refine and manage on-brand content with AI.',
    icon: 'layers',
    items: [
      {
        id: 'content-studio',
        question: 'How does Content Studio work?',
        answer:
          'Start a draft with New content or ask SIGNAL AI, shape it in the editor, attach brand assets and link it to a campaign. Each piece carries a status — from Draft through approval to Scheduled and Published — so you can always see where it stands.',
        link: { label: 'Explore Content Studio', to: '/product/content-studio' },
      },
      {
        id: 'ai-drafting',
        question: 'Can I use AI to draft content?',
        answer:
          'Yes. SIGNAL AI drafts posts, articles and ideas from a short prompt, guided by your brand voice. In the current prototype the assistant is simulated, and live generation will need a server-side AI service. Anything AI-drafted still follows your approval rules.',
        link: { label: 'Read the guide', to: '/resources/guides/draft-with-signal-ai' },
      },
      {
        id: 'reuse-content',
        question: 'Can I save and reuse content?',
        answer: 'Yes. Every piece lives in the content library, where you can search and filter by type, channel, status and campaign. Templates and a brand library help you start from approved material.',
      },
    ],
  },
  {
    id: 'publishing',
    label: 'Publishing',
    description: 'Plan, schedule and publish content across your channels.',
    icon: 'calendar',
    items: [
      {
        id: 'channels',
        question: 'Which channels can I publish to?',
        answer:
          'The prototype includes simulated connections for LinkedIn, Instagram and X, plus tools such as Google Analytics and HubSpot. Nothing is published to a real platform yet: live connections need server-side authorisation that has not been built.',
        link: { label: 'See integration status', to: '/product/integrations' },
      },
      {
        id: 'schedule',
        question: 'Can I schedule posts in advance?',
        answer:
          'Yes. Approved content can be scheduled for a date and time from the calendar or from the content page, and rescheduled by dragging it to another day. Publishing is blocked when a channel is disconnected, and affected posts are flagged so you can reschedule them.',
        link: { label: 'Explore Content Calendar', to: '/product/content-calendar' },
      },
      {
        id: 'edit-published',
        question: 'Can I edit or reschedule a published post?',
        answer:
          'Scheduled posts can be edited and rescheduled. Once a post has been published it is locked in SIGNAL and cannot be edited or published again. Substantive changes to approved content, such as its title or body, need a fresh approval.',
      },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Track performance and measure what’s working.',
    icon: 'chart',
    items: [
      {
        id: 'analytics-available',
        question: 'What analytics are available?',
        answer:
          'Reach, engagement, engagement rate and published content with changes against the previous period, performance over time, reach by channel, top-performing content and audience insights. Filter by period, channel and campaign, and export a CSV. Estimated figures are labelled as estimates.',
        link: { label: 'Explore Analytics', to: '/product/analytics' },
      },
      {
        id: 'data-updates',
        question: 'How often is data updated?',
        answer: 'The prototype uses simulated data that does not refresh from live platforms. How often a live deployment updates will depend on the platform interfaces SIGNAL connects to, and has not been defined yet.',
      },
      {
        id: 'share-analytics',
        question: 'Can I share analytics with my team?',
        answer:
          'Use Export Report to download the figures as a CSV file and share it. Team members work in the same workspace, and roles — Owner, Administrator, Marketing Manager, Editor, Approver and Viewer — control what each person can do.',
        link: { label: 'Track performance with Analytics', to: '/resources/guides/track-performance-with-analytics' },
      },
    ],
  },
  {
    id: 'billing-security',
    label: 'Billing & Security',
    description: 'Plans, payments and how your data is handled.',
    icon: 'shield',
    items: [
      {
        id: 'plans',
        question: 'What plans does SIGNAL offer?',
        answer: 'Plans and pricing have not been finalised, so none are published here. The Billing & Plan panel inside the prototype is illustrative only. Book a demo and the team can walk you through options as they are confirmed.',
        link: { label: 'Book a demo', to: 'demo' },
      },
      {
        id: 'billing-details',
        question: 'How do I update my billing details?',
        answer: 'The Billing & Plan panel in Settings shows illustrative plan and usage information only. The prototype processes no payments and collects no card details, so there are no real billing details to update yet.',
      },
      {
        id: 'data-security',
        question: 'How does SIGNAL keep my data secure?',
        answer:
          'The prototype keeps its demonstration data in your own browser and stores no passwords, API keys or tokens. Server-side security — authentication, encryption, access control and any certifications — belongs to the production service and has not been published, so we make no certification claims.',
      },
    ],
  },
];

export const ALL_FAQS: (FaqItem & { categoryId: string; categoryLabel: string })[] = FAQ_CATEGORIES.flatMap((c) => c.items.map((i) => ({ ...i, categoryId: c.id, categoryLabel: c.label })));
