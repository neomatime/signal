import type { IconKey } from './navigation';

/**
 * Pricing as supplied in the approved pricing design (South African rand, excluding VAT). The "Save 15%" annual
 * discount is the design's figure; annual per-month prices are derived from it with `annualMonthly`.
 */
export const ANNUAL_DISCOUNT = 0.15;

export interface Plan {
  id: 'starter' | 'growth' | 'scale' | 'enterprise';
  name: string;
  description: string;
  /** Monthly price in rand, or null for "Let's talk". */
  monthly: number | null;
  customNote?: string;
  features: string[];
  cta: { label: string; action: 'start' | 'sales' };
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Everything you need to get started and stay organised.',
    monthly: 1499,
    features: ['Content creation', 'Calendar scheduling', 'Basic analytics', '2 team members', 'Email support'],
    cta: { label: 'Get Started', action: 'start' },
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'More power and automation to grow your marketing.',
    monthly: 3999,
    features: ['Everything in Starter', 'AI agent workflows', 'Campaign management', 'Richer analytics', '8 team members', 'Priority support'],
    cta: { label: 'Get Started', action: 'start' },
    popular: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    description: 'Advanced control and flexibility for larger marketing teams.',
    monthly: 7999,
    features: ['Everything in Growth', 'Advanced approvals', 'Content library controls', 'Custom integrations', 'Unlimited campaigns', '20 team members'],
    cta: { label: 'Get Started', action: 'start' },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'A tailored solution for large organisations with greater control.',
    monthly: null,
    customNote: 'Custom pricing for your needs.',
    features: ['Governance and compliance', 'Dedicated onboarding', 'Single Sign-On (SSO)', 'Custom roles and permissions', 'Advanced support', 'Tailored limits to fit your organisation'],
    cta: { label: 'Talk to Sales', action: 'sales' },
  },
];

export const annualMonthly = (monthly: number) => Math.round(monthly * (1 - ANNUAL_DISCOUNT));
export const formatRand = (n: number) => `R${n.toLocaleString('en-ZA').replace(/\s/g, ',')}`;

export const PRICING_HIGHLIGHTS: { icon: IconKey; title: string; body: string }[] = [
  { icon: 'sparkles', title: 'No hidden fees', body: 'Transparent, straightforward pricing in South African rand (ZAR).' },
  { icon: 'layers', title: 'Built for growing teams', body: 'Flexible plans that scale with your goals.' },
  { icon: 'chart', title: 'Cancel or change anytime', body: 'Stay in control with flexible, no-lock-in plans.' },
];

export const PRICING_NOTE = 'All pricing in South African Rand (ZAR). Prices exclude VAT.';

export const PRICING_FAQS = [
  {
    id: 'billing',
    question: 'How does billing work?',
    answer:
      'Plans are priced per month in South African rand, excluding VAT, and choosing annual billing saves 15%. Self-service payment is not open yet, and the demonstration workspace processes no payments, so book a demo to talk through starting a plan.',
    link: { label: 'Book a demo', to: 'demo' },
  },
  {
    id: 'team-limit',
    question: 'What happens if we exceed our team limit?',
    answer:
      'Each plan includes a set number of team members: 2 on Starter, 8 on Growth and 20 on Scale. If you need more, move up a plan, or talk to sales about Enterprise, where limits are tailored to your organisation. Exactly how limits are enforced has not been finalised.',
    link: { label: 'Talk to sales', to: 'demo' },
  },
  {
    id: 'enterprise-onboarding',
    question: 'How does Enterprise onboarding work?',
    answer: 'Enterprise includes dedicated onboarding. The details are agreed with the HIMARK team, so book a demo to discuss what your organisation needs.',
    link: { label: 'Book a demo', to: 'demo' },
  },
];
