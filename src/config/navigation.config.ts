export interface NavItem {
  label: string;
  to: string;
}

/** Primary navigation — order is fixed by the specification. Profile and Settings live only in the profile menu. */
export const PRIMARY_NAV: NavItem[] = [
  { label: 'Overview', to: '/overview' },
  { label: 'Content Studio', to: '/content-studio' },
  { label: 'Calendar', to: '/calendar' },
  { label: 'AI Agent', to: '/ai-agent' },
  { label: 'Campaigns', to: '/campaigns' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'Integrations', to: '/integrations' },
];
