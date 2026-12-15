import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  notFound,
} from '@tanstack/react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { LandingPage } from '@/features/landing/LandingPage';
import { NotFoundPage } from '@/features/pages/NotFoundPage';
import { isStepId } from '@/features/wizard/steps';

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

/** Documents page (like the Google Docs home): start, open, or find a PDS. */
const pdsIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pds',
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search.q === 'string' && search.q ? { q: search.q } : {},
  component: lazyRouteComponent(
    () => import('@/features/documents/DocumentsPage'),
    'DocumentsPage',
  ),
});

const pdsStepRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pds/$step',
  beforeLoad: ({ params }) => {
    if (!isStepId(params.step)) throw notFound();
  },
  component: lazyRouteComponent(() => import('@/features/wizard/WizardPage'), 'WizardPage'),
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy',
  component: lazyRouteComponent(() => import('@/features/pages/PrivacyPage'), 'PrivacyPage'),
});
const helpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/help',
  component: lazyRouteComponent(() => import('@/features/pages/HelpPage'), 'HelpPage'),
});
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: lazyRouteComponent(() => import('@/features/pages/AboutPage'), 'AboutPage'),
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  pdsIndexRoute,
  pdsStepRoute,
  privacyRoute,
  helpRoute,
  aboutRoute,
]);

export function createAppRouter() {
  return createRouter({ routeTree, defaultPreload: 'intent', scrollRestoration: true });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
