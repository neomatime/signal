import type { LucideIcon } from 'lucide-react';
import { BarChart3, BookOpen, CalendarDays, CircleHelp, Compass, Layers, Megaphone, Plug, Sparkles, Wand2 } from 'lucide-react';

export interface NavEntry {
  id: string;
  label: string;
  description: string;
  icon?: LucideIcon;
  /** App route shown after the demonstration sign-in (Product items). */
  route?: string;
  /** Short informational preview — kept brief; this is not a marketing site. */
  preview: { title: string; body: string; points?: string[] };
}

export interface NavMenu {
  id: 'product' | 'solutions' | 'resources';
  label: string;
  entries: NavEntry[];
}

export const NAV_MENUS: NavMenu[] = [
  {
    id: 'product',
    label: 'Product',
    entries: [
      { id: 'content-studio', label: 'Content Studio', icon: Layers, route: '/content-studio', description: 'Create on-brand content with AI.', preview: { title: 'Content Studio', body: 'Draft posts, articles and newsletters with SIGNAL AI, keep brand assets and templates in one library, and send work through approval before it publishes.', points: ['AI-assisted drafting and rewriting', 'Brand library and reusable templates', 'Approval workflow with version history'] } },
      { id: 'calendar', label: 'Content Calendar', icon: CalendarDays, route: '/calendar', description: 'Plan and schedule every channel.', preview: { title: 'Content Calendar', body: 'See everything scheduled across channels in month, week or list view, and reschedule by dragging a post to a new day.', points: ['Month, week and list views', 'Drag-and-drop rescheduling', 'Filters by campaign, status and channel'] } },
      { id: 'ai-agent', label: 'AI Agent', icon: Sparkles, route: '/ai-agent', description: 'Automate with guardrails.', preview: { title: 'AI Agent', body: 'An assistant that drafts, plans and analyses for your brand, under autonomy modes you control. Sensitive topics always go to a person for approval.', points: ['Assisted, Controlled and Full autonomy modes', 'Mandatory human review for sensitive categories', 'A full activity log of every run'] } },
      { id: 'campaigns', label: 'Campaign Management', icon: Megaphone, route: '/campaigns', description: 'Goals, plans and linked content.', preview: { title: 'Campaign Management', body: 'Set a campaign’s goal, audience, channels and dates, let SIGNAL suggest a content plan, and track the content and results linked to it.' } },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics', description: 'Performance you can act on.', preview: { title: 'Analytics', body: 'Reach, engagement and follower growth by period, channel and campaign, with clear labelling of estimates and exports to CSV.' } },
      { id: 'integrations', label: 'Integrations', icon: Plug, route: '/integrations', description: 'Connect your channels and tools.', preview: { title: 'Integrations', body: 'Connect social channels and marketing tools. SIGNAL only publishes to channels that are connected and allowed to publish.' } },
    ],
  },
  {
    id: 'solutions',
    label: 'Solutions',
    entries: [
      { id: 'marketing-teams', label: 'Marketing Teams', description: 'One workspace from idea to report.', preview: { title: 'For marketing teams', body: 'Plan, create, approve, publish and measure in one place, with roles that match how your team works.' } },
      { id: 'corporate-comms', label: 'Corporate Communications', description: 'Governed, approved messaging.', preview: { title: 'For corporate communications', body: 'Financial, safety, legal and other sensitive announcements always require human approval before anything is scheduled or published.' } },
      { id: 'brand-management', label: 'Brand Management', description: 'Keep every channel on-brand.', preview: { title: 'For brand management', body: 'Brand voice, guardrails, assets and templates are applied when content is created — by your team or by the AI agent.' } },
      { id: 'automation', label: 'Marketing Automation', description: 'Recurring work, handled.', preview: { title: 'Marketing automation', body: 'Set up rules for the AI agent to draft, plan or summarise on a cadence, within the limits and posting windows you define.' } },
      { id: 'content-management', label: 'Content Management', description: 'Every asset, version and approval.', preview: { title: 'Content management', body: 'Search, filter and reuse content and assets, with a clear status and approval history for every piece.' } },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    entries: [
      { id: 'getting-started', label: 'Getting Started', icon: Compass, description: 'Your first steps in SIGNAL.', preview: { title: 'Getting started', body: 'A quick route through the demonstration workspace:', points: ['Sign in and open the Overview', 'Create a draft in Content Studio and submit it for approval', 'Schedule it on the Calendar', 'Review results in Analytics'] } },
      { id: 'guides', label: 'Product Guides', icon: BookOpen, description: 'How each area works.', preview: { title: 'Product guides', body: 'Guides for each area of SIGNAL are being written alongside the product. Book a demo for a guided walkthrough in the meantime.' } },
      { id: 'faq', label: 'Frequently Asked Questions', icon: CircleHelp, description: 'Answers to common questions.', preview: { title: 'Frequently asked questions', body: 'Is this the live product? No — this is a functional prototype. Everything runs in your browser with demonstration data, and nothing is published to real channels.' } },
      { id: 'whats-new', label: 'What’s New', icon: Wand2, description: 'Recent updates.', preview: { title: 'What’s new', body: 'The latest prototype adds this public site, a dark navy sign-in experience and a light/dark theme switch inside the app.' } },
    ],
  },
];

export const PRICING_PREVIEW = {
  title: 'Pricing',
  body: 'Pricing is still being finalised. Book a demo and we’ll walk you through SIGNAL for your team.',
};
