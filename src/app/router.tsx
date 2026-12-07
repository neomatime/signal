import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from '@/components/layout/app-shell';
import { PublicLayout } from '@/components/layout/public-layout';
import { DemoRouteGuard } from '@/features/authentication/components/demo-route-guard';
import { MarketingLayout } from '@/features/marketing/components/marketing-layout';
import { PublicShell } from '@/features/marketing/components/public-shell';
import { PRODUCTS } from '@/features/marketing/content/products';
import { SOLUTIONS } from '@/features/marketing/content/solutions';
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
const LandingPage = lazy(() => import('@/features/landing/pages/landing-page'));
const LoginPage = lazy(() => import('@/features/authentication/pages/login-page'));
const ProductPage = lazy(() => import('@/features/marketing/pages/product-page'));
const SolutionPage = lazy(() => import('@/features/marketing/pages/solution-page'));
const PricingPage = lazy(() => import('@/features/marketing/pages/pricing-page'));
const GettingStartedPage = lazy(() => import('@/features/marketing/pages/getting-started-page'));
const ProductGuidesPage = lazy(() => import('@/features/marketing/pages/product-guides-page'));
const GuidePage = lazy(() => import('@/features/marketing/pages/guide-page'));
const FaqPage = lazy(() => import('@/features/marketing/pages/faq-page'));
const WhatsNewPage = lazy(() => import('@/features/marketing/pages/whats-new-page'));
const ReleasePage = lazy(() => import('@/features/marketing/pages/release-page'));
const LegalPage = lazy(() => import('@/features/marketing/pages/legal-page'));
const NotFoundPage = lazy(() => import('./not-found-page'));

export const router = createBrowserRouter([
  // Public pages share one shell (demo + pricing dialogs). The dark landing/sign-in scene and the light
  // marketing pages are separate layouts beneath it.
  {
    element: <PublicShell />,
    errorElement: <RouteError />,
    children: [
      {
        // Public pages share one layout so their backgrounds crossfade between routes.
        element: <PublicLayout />,
        children: [
          { path: '/', element: <LandingPage /> },
          { path: '/login', element: <LoginPage /> },
        ],
      },
      {
        element: <MarketingLayout />,
        children: [
          ...PRODUCTS.map((p) => ({ path: p.path, element: <ProductPage slug={p.slug} /> })),
          ...SOLUTIONS.map((s) => ({ path: s.path, element: <SolutionPage slug={s.slug} /> })),
          { path: '/pricing', element: <PricingPage /> },
          { path: '/resources/getting-started', element: <GettingStartedPage /> },
          { path: '/resources/product-guides', element: <ProductGuidesPage /> },
          { path: '/resources/guides/:slug', element: <GuidePage /> },
          { path: '/resources/faq', element: <FaqPage /> },
          { path: '/resources/whats-new', element: <WhatsNewPage /> },
          { path: '/resources/releases/:slug', element: <ReleasePage /> },
          { path: '/privacy', element: <LegalPage kind="privacy" /> },
          { path: '/terms', element: <LegalPage kind="terms" /> },
        ],
      },
    ],
  },
  { path: '/sign-in', element: <Navigate to="/login" replace /> },
  // Authenticated app. The guard demonstrates the journey only; it is not a security boundary.
  {
    path: '/',
    element: (
      <DemoRouteGuard>
        <AppShell />
      </DemoRouteGuard>
    ),
    errorElement: <RouteError />,
    children: [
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
