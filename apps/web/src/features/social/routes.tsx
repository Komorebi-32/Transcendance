import type { RouteObject } from 'react-router';
import { EditProfilePage } from './EditProfilePage';
import { editProfileAction, editProfileLoader } from './profile.data';

/**
 * Pages of group C (Amandine): profile, friends and chat, Privacy Policy (/privacy) and Terms of Service (/terms).
 * Add your routes here: app/router.tsx already includes this list, inside the shared layout.
 */
export const socialRoutes: RouteObject[] = [
  {
    path: 'profile/edit',
    element: <EditProfilePage />,
    loader: editProfileLoader,
    action: editProfileAction,
  },
];
