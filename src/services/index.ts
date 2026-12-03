/**
 * Service registry. Every service is currently a mock that works against local stores.
 * Swap these exports for API-backed implementations of the same contracts later —
 * components import from here and never from the mock folder directly.
 */
export { contentService } from './mock/mock-content.service';
export { schedulingService } from './mock/mock-scheduling.service';
export { campaignService } from './mock/mock-campaign.service';
export { agentService } from './mock/mock-ai.service';
export { integrationService } from './mock/mock-integration.service';
export { analyticsService } from './mock/mock-analytics.service';
export { resetDemoData } from './mock/demo.service';
export { workspaceService } from './mock/mock-workspace.service';
export { authService, DEMO_MIN_PASSWORD_LENGTH } from './mock/mock-auth.service';
export { ServiceError } from './mock/context';
export type { ContentInput } from './contracts/content-service';
export type { CampaignInput } from './contracts/campaign-service';
export type { ReportRequest } from './contracts/analytics-service';
