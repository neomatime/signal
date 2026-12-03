import type { ActivityRecord, AppNotification } from '@/types/notification.types';
import type { SeedContext } from './context';

export function seedNotifications(ctx: SeedContext): AppNotification[] {
  return [
    { id: 'n1', kind: 'approval', title: 'Approval requested', body: 'Q1 Campaign Creative is awaiting your review.', href: '/content-studio/content/ct_q1_creative', createdAt: ctx.ago(3), read: false, clearable: false },
    { id: 'n2', kind: 'approval', title: 'Mandatory review', body: 'Half-year results highlights is a financial announcement and needs human approval.', href: '/content-studio/content/ct_results', createdAt: ctx.ago(5), read: false, clearable: false },
    { id: 'n3', kind: 'schedule', title: 'Publishing tomorrow', body: 'Behind the Scenes is scheduled for Instagram.', href: '/content-studio/content/ct_behind_scenes', createdAt: ctx.ago(6), read: false, clearable: true },
    { id: 'n4', kind: 'failure', title: 'Publishing failed', body: 'Webinar reminder could not be published to X (simulated).', href: '/content-studio/content/ct_webinar', createdAt: ctx.ago(48), read: true, clearable: true },
    { id: 'n5', kind: 'agent', title: 'Weekly summary ready', body: 'SIGNAL AI produced your weekly performance summary.', href: '/ai-agent/activity', createdAt: ctx.ago(24), read: true, clearable: true },
    { id: 'n6', kind: 'campaign', title: 'Campaign started', body: 'Q1 Brand Awareness is now active.', href: '/campaigns/c_q1_brand', createdAt: ctx.ago(48), read: true, clearable: true },
  ];
}

export function seedActivity(ctx: SeedContext): ActivityRecord[] {
  const a = (id: string, kind: ActivityRecord['kind'], title: string, detail: string, entityType: ActivityRecord['entityType'], entityId: string | null, actorId: string, hours: number): ActivityRecord => ({
    id, kind, title, detail, entityType, entityId, actorId, at: ctx.ago(hours),
  });
  return [
    a('a1', 'content_updated', 'Draft: Year-in-Review Campaign', 'Updated', 'content', 'ct_year_review', 'u_avery', 2),
    a('a2', 'content_scheduled', 'Scheduled: Product Feature Highlight', 'LinkedIn', 'content', 'ct_product_feature', 'u_avery', 3),
    a('a3', 'content_submitted', 'Review: Q1 Campaign Creative', 'Awaiting approval', 'content', 'ct_q1_creative', 'u_avery', 3.2),
    a('a4', 'content_submitted', 'Review: Half-year results highlights', 'Mandatory financial approval', 'content', 'ct_results', 'u_avery', 5),
    a('a5', 'agent_generated', 'Created campaign draft', 'Q1 Brand Awareness', 'agent', 'c_q1_brand', 'agent', 6),
    a('a6', 'content_changes_requested', 'Changes requested: Community water project update', 'Cite verified household figures', 'content', 'ct_community', 'u_thandi', 20),
    a('a7', 'agent_summary', 'Performance summary', 'Weekly content performance report', 'agent', null, 'agent', 24),
    a('a8', 'content_published', 'Published: Building a Smarter Tomorrow', 'LinkedIn', 'content', 'ct_smarter_tomorrow', 'u_avery', 26),
    a('a9', 'integration_connected', 'Connected integration: X (Twitter)', 'Account @HIMARK', 'integration', 'x', 'u_sipho', 30),
    a('a10', 'content_failed', 'Failed: Webinar reminder', 'Simulated channel error on X', 'content', 'ct_webinar', 'agent', 48),
    a('a11', 'agent_plan', 'Generated content plan', 'Next month · 12 content ideas', 'agent', null, 'agent', 96),
    a('a12', 'campaign_status', 'Campaign started: Q1 Brand Awareness', 'Active', 'campaign', 'c_q1_brand', 'u_avery', 48),
  ];
}
