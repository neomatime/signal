export type IconKey =
  | 'layers' | 'calendar' | 'sparkles' | 'megaphone' | 'chart' | 'plug'
  | 'users' | 'building' | 'badge' | 'workflow' | 'folder'
  | 'compass' | 'book' | 'help' | 'newspaper'
  | 'sliders' | 'download' | 'database' | 'zap' | 'shield' | 'lock' | 'check' | 'play' | 'link' | 'pen' | 'grid' | 'headset' | 'search' | 'eye';

export interface NavItem {
  id: string;
  label: string;
  description: string;
  to: string;
  icon?: IconKey;
}

export interface NavMenu {
  id: 'product' | 'solutions' | 'resources';
  label: string;
  /** Path prefix used to highlight the active category. */
  prefix: string;
  /** Product uses a two-column panel; the others a single column. */
  columns: 1 | 2;
  items: NavItem[];
}

export const NAV_MENUS: NavMenu[] = [
  {
    id: 'product',
    label: 'Product',
    prefix: '/product',
    columns: 2,
    items: [
      { id: 'content-studio', label: 'Content Studio', description: 'Create on-brand content with AI.', to: '/product/content-studio', icon: 'layers' },
      { id: 'content-calendar', label: 'Content Calendar', description: 'Plan and schedule your content.', to: '/product/content-calendar', icon: 'calendar' },
      { id: 'ai-agent', label: 'AI Agent', description: 'Automate with guardrails.', to: '/product/ai-agent', icon: 'sparkles' },
      { id: 'campaign-management', label: 'Campaign Management', description: 'Goals, plans and linked content.', to: '/product/campaign-management', icon: 'megaphone' },
      { id: 'analytics', label: 'Analytics', description: 'Performance you can act on.', to: '/product/analytics', icon: 'chart' },
      { id: 'integrations', label: 'Integrations', description: 'Connect your channels and tools.', to: '/product/integrations', icon: 'plug' },
    ],
  },
  {
    id: 'solutions',
    label: 'Solutions',
    prefix: '/solutions',
    columns: 1,
    items: [
      { id: 'marketing-teams', label: 'Marketing Teams', description: 'One workspace from idea to report.', to: '/solutions/marketing-teams' },
      { id: 'corporate-communications', label: 'Corporate Communications', description: 'Governed, approved messaging.', to: '/solutions/corporate-communications' },
      { id: 'brand-management', label: 'Brand Management', description: 'Keep every channel on-brand.', to: '/solutions/brand-management' },
      { id: 'marketing-automation', label: 'Marketing Automation', description: 'Recurring work, handled.', to: '/solutions/marketing-automation' },
      { id: 'content-management', label: 'Content Management', description: 'Every asset, version and approval.', to: '/solutions/content-management' },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    prefix: '/resources',
    columns: 1,
    items: [
      { id: 'getting-started', label: 'Getting Started', description: 'Your first steps in SIGNAL.', to: '/resources/getting-started', icon: 'compass' },
      { id: 'product-guides', label: 'Product Guides', description: 'How each area works.', to: '/resources/product-guides', icon: 'book' },
      { id: 'faq', label: 'Frequently Asked Questions', description: 'Answers to common questions.', to: '/resources/faq', icon: 'help' },
      { id: 'whats-new', label: 'What’s New', description: 'Recent updates.', to: '/resources/whats-new', icon: 'newspaper' },
    ],
  },
];

/** The category that owns a pathname, for the active-state underline. */
export function activeMenuId(pathname: string): NavMenu['id'] | null {
  return NAV_MENUS.find((m) => pathname === m.prefix || pathname.startsWith(`${m.prefix}/`))?.id ?? null;
}

export const FOOTER_LEGAL = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
] as const;

export const PRICING_LINK = { label: 'Pricing', to: '/pricing' } as const;
