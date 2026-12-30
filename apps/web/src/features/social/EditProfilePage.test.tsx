// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Profile } from '@ft/shared';
import { api } from '../../app/api/client';
import '../../i18n/i18n';
import { socialRoutes } from './routes';

const ADA: Profile = {
  id: '0193b5d4-0000-7000-8000-00000000ada0',
  displayName: 'Ada',
  bio: 'I collect old books.',
  avatarFileId: '0193b5d4-0000-7000-8000-0000000f0001',
};

/** Opens the page, and waits for the profile to fill the form. */
async function openEditProfilePage() {
  const router = createMemoryRouter(socialRoutes, { initialEntries: ['/profile/edit'] });
  render(<RouterProvider router={router} />);
  return {
    name: await screen.findByLabelText(/Display name/),
    bio: screen.getByLabelText(/About/),
  };
}

const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

describe('EditProfilePage', () => {
  beforeEach(() => {
    vi.spyOn(api, 'get').mockResolvedValue(ADA);
    vi.spyOn(api, 'patch').mockReset().mockResolvedValue(ADA);
  });

  it('starts with the current profile', async () => {
    const { name, bio } = await openEditProfilePage();
    expect(name).toHaveValue('Ada');
    expect(bio).toHaveValue('I collect old books.');
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveAttribute(
      'src',
      `/api/files/${ADA.avatarFileId}`,
    );
  });

  it('sends an emptied bio and a removed picture as null', async () => {
    const { bio } = await openEditProfilePage();
    await userEvent.clear(bio);
    await userEvent.click(screen.getByRole('button', { name: 'Remove my picture' }));
    await save();
    expect(await screen.findByText('Your profile is saved.')).toBeVisible();
    expect(vi.mocked(api.patch).mock.calls[0]?.[1]).toEqual({
      displayName: 'Ada',
      bio: null,
      avatarFileId: null,
    });
  });

  it('explains a mistake under its field, and sends nothing', async () => {
    const { name, bio } = await openEditProfilePage();
    await userEvent.clear(name);
    await userEvent.type(bio, ' And maps.');
    await save();
    expect(await screen.findByText('This field is required.')).toBeVisible();
    expect(bio).toHaveValue('I collect old books. And maps.');
    expect(api.patch).not.toHaveBeenCalled();
  });
});
