import type { RouteObject } from 'react-router';
import { AddContentPage } from './AddContentPage';
import { addContentAction } from './content.data';

/**
 * Pages of group D (Samira): content lists, details, add and edit.
 * Add your routes here: app/router.tsx already includes this list, inside the shared layout.
 */
export const contentRoutes: RouteObject[] = [
  { path: 'content/new', element: <AddContentPage />, action: addContentAction },
];
