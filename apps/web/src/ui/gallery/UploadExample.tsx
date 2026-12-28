import { ApiRequestError } from '../../app/api/api-error';
import { UploadField, type UploadedFile, type UploadOptions } from '../upload-field/UploadField';

const STEP_COUNT = 10;
const STEP_DURATION_MS = 200;

const waitForNextStep = () => new Promise((resolve) => setTimeout(resolve, STEP_DURATION_MS));

/** Pretends to send a file, slowly enough to see the progress. Refuses what is not a picture. */
async function simulateUpload(
  file: File,
  { onProgress, signal }: UploadOptions,
): Promise<UploadedFile> {
  if (!file.type.startsWith('image/')) {
    throw new ApiRequestError({
      statusCode: 415,
      code: 'unsupported_media_type',
      message: 'Unsupported file type',
    });
  }
  for (let step = 1; step <= STEP_COUNT && !signal.aborted; step++) {
    await waitForNextStep();
    onProgress(step / STEP_COUNT);
  }
  return { id: 'gallery-file' };
}

/** The upload field without an API: choose a picture to see its three states. */
export function UploadExample() {
  return (
    <UploadField
      label="Upload a picture"
      hint="Nothing is sent. Drop another kind of file to see the error."
      accept="image/*"
      upload={simulateUpload}
      remove={() => Promise.resolve()}
    />
  );
}
