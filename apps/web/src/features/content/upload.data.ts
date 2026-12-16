import { FILE_MAX_SIZE, FILE_MIME_TYPES, UploadedFileSchema } from '@ft/shared';
import { api } from '../../app/api/client';
import { ApiRequestError } from '../../app/api/api-error';
import type { UploadedFile, UploadOptions } from '../../ui/UploadField';

export async function uploadFile(
  file: File,
  { signal, onProgress }: UploadOptions,
): Promise<UploadedFile> {
  if (!FILE_MIME_TYPES.includes(file.type))
    throw new ApiRequestError({
      statusCode: 415,
      code: 'unsupported_media_type',
      message: 'Unsupported file type',
    });
  if (file.size > FILE_MAX_SIZE)
    throw new ApiRequestError({
      statusCode: 413,
      code: 'payload_too_large',
      message: 'File too large',
    });

  const form = new FormData();
  form.append('file', file);
  return api.upload('/files', form, UploadedFileSchema, { signal, onProgress });
}

export async function deleteFile(id: string): Promise<void> {
  await api.delete(`/files/${id}`);
}
