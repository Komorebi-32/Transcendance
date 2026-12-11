import { createBrowserRouter, type RouteObject } from 'react-router';
import { contentRoutes } from '../features/content/routes';
import { identityRoutes } from '../features/identity/routes';
import { notesRoutes } from '../features/notes/routes';
import { roomRoutes } from '../features/room/routes';
import { socialRoutes } from '../features/social/routes';
import { RootLayout } from './layout/RootLayout';
import { HomePage, homeLoader } from './pages/HomePage';
import { LoadingPage } from './pages/LoadingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorPage } from './pages/RouteErrorPage';

/**
 * Every page of the app. Owner: Merve (platform).
 * Groups don't edit this file: each adds its pages to features/<area>/routes.tsx.
 */
export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    HydrateFallback: LoadingPage, // shown while the first page's loader runs
    errorElement: <RouteErrorPage />, // last resort, if the layout itself fails
    children: [
      {
        // A page that fails shows the error page inside the layout: the footer stays.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <HomePage />, loader: homeLoader },
          ...identityRoutes,
          ...roomRoutes,
          ...socialRoutes,
          ...contentRoutes,
          ...notesRoutes, // EXAMPLE feature, temporary (adding-a-feature.md)
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
