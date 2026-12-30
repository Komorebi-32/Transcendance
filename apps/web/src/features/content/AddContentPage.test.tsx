// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { uploadFile } from '../../app/api/files';
import '../../i18n/i18n';
import { contentRoutes } from './routes';

vi.mock('../../app/api/files', () => ({ uploadFile: vi.fn(), deleteFile: vi.fn() }));

function renderAddContentPage() {
  const router = createMemoryRouter(contentRoutes, { initialEntries: ['/content/new'] });
  return render(<RouterProvider router={router} />);
}

describe('AddContentPage', () => {
  it('blocks Save while a file is uploading, so the content keeps its file', async () => {
    let finishUpload = (_file: { id: string }) => {};
    vi.mocked(uploadFile).mockReturnValue(
      new Promise((resolve) => {
        finishUpload = resolve;
      }),
    );
    const { container } = renderAddContentPage();
    const fileInput = container.querySelector('input[type="file"]');
    if (!(fileInput instanceof HTMLInputElement)) throw new Error('No file input');

    await userEvent.upload(fileInput, new File(['picture'], 'dune.png', { type: 'image/png' }));
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    finishUpload({ id: '0193b5d4-0000-7000-8000-000000000003' });
    expect(await screen.findByRole('button', { name: 'Save' })).toBeEnabled();
  });
});
