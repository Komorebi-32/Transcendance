import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { ProfileSchema, UpdateProfileSchema, type Profile, type UpdateProfile } from '@ft/shared';
import { ApiRequestError, errorMessageKey } from '../../app/api/api-error';
import { api } from '../../app/api/client';
import { uploadFile } from '../../app/api/files';
import { toFieldErrors, type FieldErrors, type UploadedFile, type UploadOptions } from '../../ui';

/** Before the page shows: the member's current profile, to fill the form. */
export function editProfileLoader({ request }: LoaderFunctionArgs): Promise<Profile> {
  return api.get('/users/me', ProfileSchema, { signal: request.signal });
}

/** Turns the sent form into the body of `PATCH /api/users/me`: an empty bio or avatar is null. */
export function readProfileForm(form: FormData) {
  return {
    displayName: form.get('displayName'),
    bio: form.get('bio') || null,
    avatarFileId: form.get('avatarFileId') || null,
  };
}

export interface EditProfileActionResult {
  isSaved?: true;
  /** One message per field, already translated. */
  fieldErrors?: FieldErrors<UpdateProfile>;
  /** A failure of the request itself, as a translation key. */
  formError?: ReturnType<typeof errorMessageKey>;
}

/** When the form is sent: checked with the shared schema, then saved. */
export async function editProfileAction({
  request,
}: ActionFunctionArgs): Promise<EditProfileActionResult> {
  const parsed = UpdateProfileSchema.safeParse(readProfileForm(await request.formData()));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  try {
    await api.patch('/users/me', parsed.data, ProfileSchema);
    return { isSaved: true };
  } catch (error) {
    // A failed send stays on the page, next to the form
    if (error instanceof ApiRequestError) return { formError: errorMessageKey(error) };
    throw error;
  }
}

/** Sends a new avatar. The upload also takes PDFs, but an avatar is a picture. */
export async function uploadAvatar(file: File, options: UploadOptions): Promise<UploadedFile> {
  if (!file.type.startsWith('image/')) {
    throw new ApiRequestError({
      statusCode: 415,
      code: 'unsupported_media_type',
      message: 'An avatar is a picture',
    });
  }
  return uploadFile(file, options);
}
