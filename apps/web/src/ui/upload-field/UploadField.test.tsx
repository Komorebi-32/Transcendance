// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ApiRequestError } from '../../app/api/api-error';
import i18n from '../../i18n/i18n';
import { UploadField, type UploadedFile, type UploadOptions } from './UploadField';

type Upload = (file: File, options: UploadOptions) => Promise<UploadedFile>;

const notes = new File(['some notes'], 'notes.pdf', { type: 'application/pdf' });
const tooLarge = new ApiRequestError({
  statusCode: 413,
  code: 'payload_too_large',
  message: 'File too large',
});

function renderField(upload: Upload, remove = vi.fn(() => Promise.resolve())) {
  const onChange = vi.fn();
  render(
    <UploadField
      label="Upload a file"
      hint="PDF"
      accept="application/pdf"
      upload={upload}
      remove={remove}
      onChange={onChange}
    />,
  );
  return { onChange, remove };
}

const getInput = () => screen.getByLabelText(/browse your files/);

describe('UploadField', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('is a named group whose file input is reached with Tab', async () => {
    renderField(() => Promise.resolve({ id: 'file-1' }));

    await userEvent.tab();

    expect(screen.getByRole('group', { name: 'Upload a file' })).toBeInTheDocument();
    expect(getInput()).toHaveFocus();
    expect(getInput()).toHaveAccessibleDescription('PDF');
  });

  it('shows the progress while the file is sent', async () => {
    renderField((_file, { onProgress }) => {
      onProgress(0.6);
      return new Promise(() => {}); // never ends: the field stays on this step
    });

    await userEvent.upload(getInput(), notes);

    expect(screen.getByRole('progressbar', { name: 'Uploading notes.pdf' })).toHaveValue(0.6);
  });

  it('gives the id of the file once it is sent, and undefined once it is removed', async () => {
    const { onChange, remove } = renderField(() => Promise.resolve({ id: 'file-1' }));

    await userEvent.upload(getInput(), notes);
    expect(onChange).toHaveBeenLastCalledWith('file-1');
    await userEvent.click(await screen.findByRole('button', { name: 'Remove notes.pdf' }));

    expect(remove).toHaveBeenCalledWith('file-1');
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(getInput()).toHaveFocus();
  });

  it('shows why a file is refused, and lets the member choose another one', async () => {
    const { onChange } = renderField(() => Promise.reject(tooLarge));

    await userEvent.upload(getInput(), notes);

    expect(await screen.findByRole('alert')).toHaveTextContent(i18n.t('errors:payload_too_large'));
    expect(getInput()).toHaveAttribute('aria-invalid', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });
});
