export type NotificationKind = 'approval' | 'schedule' | 'agent' | 'failure' | 'campaign' | 'system';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href: string | null;
  createdAt: string;
  read: boolean;
  clearable: boolean;
}

export type ActivityKind =
  | 'content_created'
  | 'content_updated'
  | 'content_submitted'
  | 'content_approved'
  | 'content_changes_requested'
  | 'content_scheduled'
  | 'content_rescheduled'
  | 'content_unscheduled'
  | 'content_published'
  | 'content_failed'
  | 'content_archived'
  | 'content_deleted'
  | 'campaign_created'
  | 'campaign_updated'
  | 'campaign_status'
  | 'campaign_deleted'
  | 'agent_run'
  | 'agent_generated'
  | 'agent_plan'
  | 'agent_summary'
  | 'integration_connected'
  | 'integration_disconnected'
  | 'asset_created'
  | 'asset_deleted'
  | 'settings_updated'
  | 'team_updated';

export type EntityType = 'content' | 'campaign' | 'schedule' | 'agent' | 'integration' | 'asset' | 'template' | 'workspace' | 'team';

export interface ActivityRecord {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  entityType: EntityType;
  entityId: string | null;
  actorId: string; // user id or 'agent'
  at: string;
}
