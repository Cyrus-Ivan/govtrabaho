import { unlessLeaving } from '@/lib/leaving';
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  notFound,
  redirect,
} from '@tanstack/react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { LandingPage } from '@/features/landing/LandingPage';
import { ErrorPage } from '@/features/pages/ErrorPage';
import { NotFoundPage } from '@/features/pages/NotFoundPage';
import { isStepId } from '@/features/wizard/steps';
import { loadPrefs } from '@/lib/prefs';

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
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/documents/DocumentsPage')),
    'DocumentsPage',
  ),
});

/** Compare: .govtrabaho files side by side. A tool of its own, apart from the builder. */
const compareRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/compare',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/compare/ComparePage')),
    'ComparePage',
  ),
});

const docRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pds/d/$docId',
  beforeLoad: ({ params }) => {
    throw redirect({
      to: '/pds/d/$docId/$step',
      params: { docId: params.docId, step: 'personal' },
    });
  },
});

/** The editor for one document. The id in the URL decides which document is open. */
const docStepRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pds/d/$docId/$step',
  beforeLoad: ({ params }) => {
    if (!isStepId(params.step)) throw notFound();
  },
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/wizard/WizardPage')),
    'WizardPage',
  ),
});

/** Links from before documents had their own URLs (/pds/<step>): open the last document. */
const legacyStepRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pds/$step',
  beforeLoad: async ({ params }) => {
    if (!isStepId(params.step)) throw notFound();
    const { lastProfileId } = loadPrefs();
    const { getProfile } = await import('@/lib/profiles');
    if (lastProfileId && (await getProfile(lastProfileId))) {
      throw redirect({
        to: '/pds/d/$docId/$step',
        params: { docId: lastProfileId, step: params.step },
      });
    }
    throw redirect({ to: '/pds' });
  },
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/pages/PrivacyPage')),
    'PrivacyPage',
  ),
});
const helpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/help',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/pages/HelpPage')),
    'HelpPage',
  ),
});
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/pages/AboutPage')),
    'AboutPage',
  ),
});

/** The public pages in Filipino, at their own addresses for search engines (see lib/paths). */
const filLandingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fil',
  component: LandingPage,
});
const filHelpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fil/help',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/pages/HelpPage')),
    'HelpPage',
  ),
});
const filAboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fil/about',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/pages/AboutPage')),
    'AboutPage',
  ),
});
const filPrivacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fil/privacy',
  component: lazyRouteComponent(
    unlessLeaving(() => import('@/features/pages/PrivacyPage')),
    'PrivacyPage',
  ),
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  pdsIndexRoute,
  compareRoute,
  docRoute,
  docStepRoute,
  legacyStepRoute,
  privacyRoute,
  helpRoute,
  aboutRoute,
  filLandingRoute,
  filHelpRoute,
  filAboutRoute,
  filPrivacyRoute,
]);

export function createAppRouter() {
  return createRouter({
    routeTree,
    defaultPreload: 'intent',
    scrollRestoration: true,
    defaultErrorComponent: ErrorPage,
  });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
