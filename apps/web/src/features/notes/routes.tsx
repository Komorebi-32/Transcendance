import type { RouteObject } from 'react-router';
import { NotesPage } from './NotesPage';
import { notesAction, notesLoader } from './notes.data';

/**
 * EXAMPLE feature (adding-a-feature.md), group A, temporary.
 * Your group's routes.tsx looks the same: a path, the page, its loader and action.
 */
export const notesRoutes: RouteObject[] = [
  { path: 'notes', element: <NotesPage />, loader: notesLoader, action: notesAction },
];
