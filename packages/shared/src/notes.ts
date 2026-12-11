import { z } from 'zod';
import { IsoDateTimeSchema, paginatedSchema, UuidSchema } from './common';

/**
 * EXAMPLE feature, "notes": the reference for documentation/platform/adding-a-feature.md.
 * Owner: Merve (platform). Temporary: we will remove this feature with the notes module once every group has a
 * real module to point to. Not a feature for the real project.
 */

export const NOTE_MAX_LENGTH = 280;

/** A note as the API sends it: dates as ISO strings, never Date objects (decision 0003). */
export const NoteSchema = z.object({
  id: UuidSchema,
  text: z.string(),
  createdAt: IsoDateTimeSchema,
});
export type Note = z.infer<typeof NoteSchema>;

/**
 * The body of `POST /api/notes`. The API checks it with ZodValidationPipe, and the
 * web app checks the form with the same schema before sending: one rule, two places.
 */
export const CreateNoteSchema = z.object({
  text: z.string().trim().min(1).max(NOTE_MAX_LENGTH),
});
export type CreateNote = z.infer<typeof CreateNoteSchema>;

/** One page of notes: `GET /api/notes?page=1&pageSize=20`, newest first. */
export const NotePageSchema = paginatedSchema(NoteSchema);
export type NotePage = z.infer<typeof NotePageSchema>;
