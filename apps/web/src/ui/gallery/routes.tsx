import type { RouteObject } from 'react-router';
import { GalleryPage } from './GalleryPage';

/** The gallery of the toolkit, in every build. Owner: Benjamin (design system). */
export const kitRoutes: RouteObject[] = [{ path: 'kit', element: <GalleryPage /> }];
