import { z } from 'zod';
import { UuidSchema } from '../common';

/** The longest display name. The sign-up form uses the same limit. */
export const DISPLAY_NAME_MAX_LENGTH = 50;

/** The longest bio a member can write. Also the size of the `bio` column in the database. */
export const BIO_MAX_LENGTH = 280;

/**
 * The public profile of a member: `GET /api/users/:id`. Every logged-in member can
 * read it, so it never holds private data, such as the email.
 */
export const ProfileSchema = z.object({
  id: UuidSchema,
  displayName: z.string(),
  /** Null when the member wrote nothing. */
  bio: z.string().nullable(),
  /** The picture, from `GET /api/files/:id`. Null means the default avatar. */
  avatarFileId: UuidSchema.nullable(),
});
export type Profile = z.infer<typeof ProfileSchema>;

/**
 * The body of `PATCH /api/users/me`. Every field can be left out: only the ones sent change.
 * Null removes the bio or the avatar.
 */
export const UpdateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(DISPLAY_NAME_MAX_LENGTH),
    bio: z.string().trim().max(BIO_MAX_LENGTH).nullable(),
    /** An image sent first with `POST /api/files`. */
    avatarFileId: UuidSchema.nullable(),
  })
  .partial();
export type UpdateProfile = z.infer<typeof UpdateProfileSchema>;
