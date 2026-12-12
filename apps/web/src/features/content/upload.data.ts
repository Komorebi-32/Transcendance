import type { UploadedFile, UploadOptions } from '../../ui/UploadField';

/**
 * TEMPORARY: nothing is checked or sent. These two functions only play the steps of
 * the upload field, until the upload module exists (#6). Owner: Samira.
 * Keep their parameters and results, and replace what is inside.
 * What to do, step by step: documentation/upload_notice.fr.md
 */

/**
 * To do: check the file with the shared rules, then send it.
 * To refuse a file, throw an ApiRequestError with the code `payload_too_large` or
 * `unsupported_media_type`: the field shows its message, already translated.
 */
export async function uploadFile(
  _file: File,
  { onProgress, signal }: UploadOptions,
): Promise<UploadedFile> {
  for (let step = 1; step <= 10 && !signal.aborted; step++) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    onProgress(step / 10);
  }
  return { id: crypto.randomUUID() };
}

/** To do: delete the file on the server. */
export async function deleteFile(_id: string): Promise<void> {}
