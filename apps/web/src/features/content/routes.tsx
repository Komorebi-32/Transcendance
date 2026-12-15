import type { RouteObject } from 'react-router';
import { AddContentPage } from './AddContentPage';
import { UploadTestPage } from './UploadTestPage';

/**
 * Pages of group D (Samira): content lists, details, add and edit.
 * Add your routes here: app/router.tsx already includes this list, inside the shared layout.
 */
export const contentRoutes: RouteObject[] = [
  { path: 'content/new', element: <AddContentPage /> },
  { path: 'content/upload-test', element: <UploadTestPage /> }, // temporary, no back end needed
];
