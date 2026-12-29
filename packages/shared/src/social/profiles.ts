import { z } from 'zod';
import { UuidSchema } from '../common';

/** The longest bio a member can write. Also the size of the `bio` column in the database. */
export const BIO_MAX_LENGTH = 280;

/**
 * The public profile of a member: `GET /api/users/:id`. Everyone can read it, so it never
 * holds private data, such as the email.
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
