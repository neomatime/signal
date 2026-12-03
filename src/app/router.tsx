import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from '@/components/layout/app-shell';
import { RouteError } from './route-error';

// Route-level code splitting: every page is lazily loaded.
const OverviewPage = lazy(() => import('@/features/overview/pages/overview-page'));
const ContentStudioPage = lazy(() => import('@/features/content-studio/pages/content-studio-page'));
const ContentEditorPage = lazy(() => import('@/features/content-studio/pages/content-editor-page'));
const ContentDetailPage = lazy(() => import('@/features/content-studio/pages/content-detail-page'));
const BrandLibraryPage = lazy(() => import('@/features/content-studio/pages/brand-library-page'));
const TemplatesPage = lazy(() => import('@/features/content-studio/pages/templates-page'));
const CalendarPage = lazy(() => import('@/features/calendar/pages/calendar-page'));
const AiAgentPage = lazy(() => import('@/features/ai-agent/pages/ai-agent-page'));
const AgentSettingsPage = lazy(() => import('@/features/ai-agent/pages/agent-settings-page'));
const AgentActivityPage = lazy(() => import('@/features/ai-agent/pages/agent-activity-page'));
const CampaignsPage = lazy(() => import('@/features/campaigns/pages/campaigns-page'));
const CampaignFormPage = lazy(() => import('@/features/campaigns/pages/campaign-form-page'));
const CampaignDetailPage = lazy(() => import('@/features/campaigns/pages/campaign-detail-page'));
const AnalyticsPage = lazy(() => import('@/features/analytics/pages/analytics-page'));
const IntegrationsPage = lazy(() => import('@/features/integrations/pages/integrations-page'));
const IntegrationDetailPage = lazy(() => import('@/features/integrations/pages/integration-detail-page'));
const SettingsPage = lazy(() => import('@/features/settings/pages/settings-page'));
const ProfilePage = lazy(() => import('@/features/profile/pages/profile-page'));
const SignInPage = lazy(() => import('@/features/auth/sign-in-page'));
const NotFoundPage = lazy(() => import('./not-found-page'));

export const router = createBrowserRouter([
  { path: '/sign-in', element: <SignInPage />, errorElement: <RouteError /> },
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="/overview" replace /> },
      { path: 'overview', element: <OverviewPage /> },
      { path: 'content-studio', element: <ContentStudioPage /> },
      { path: 'content-studio/new', element: <ContentEditorPage /> },
      { path: 'content-studio/content/:id', element: <ContentDetailPage /> },
      { path: 'content-studio/content/:id/edit', element: <ContentEditorPage /> },
      { path: 'content-studio/brand-library', element: <BrandLibraryPage /> },
      { path: 'content-studio/templates', element: <TemplatesPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'ai-agent', element: <AiAgentPage /> },
      { path: 'ai-agent/settings', element: <AgentSettingsPage /> },
      { path: 'ai-agent/activity', element: <AgentActivityPage /> },
      { path: 'campaigns', element: <CampaignsPage /> },
      { path: 'campaigns/new', element: <CampaignFormPage /> },
      { path: 'campaigns/:id', element: <CampaignDetailPage /> },
      { path: 'campaigns/:id/edit', element: <CampaignFormPage /> },
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'integrations', element: <IntegrationsPage /> },
      { path: 'integrations/:id', element: <IntegrationDetailPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
