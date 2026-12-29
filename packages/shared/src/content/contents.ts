import { z } from 'zod';
import { IsoDateTimeSchema, UuidSchema } from '../common';

/**
 * The contents of a room: a book, a movie, a painting… Owner: Samira (D).
 * Every type has the same shared fields, plus its own fields in `details`
 * (documentation/database_schema.md §6). The web app and the API check a new
 * content with the same schema: one rule, two places.
 */

/** The fields every content has, whatever its type. */
const sharedFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
  /** Author, director, artist, photographer, developer… */
  creator: z.string().trim().max(120).optional(),
  year: z.int().min(0).max(2100).optional(),
  /** The owner's own rating, 1 to 5. */
  rating: z.int().min(1).max(5).optional(),
  /** A file uploaded first with POST /api/files. */
  fileId: UuidSchema.optional(),
};

/** A short text field of `details`. */
const text = (max: number) => z.string().trim().max(max).optional();
/** A count or a duration in `details`. */
const count = () => z.int().min(0).optional();

/** The fields of one type. Strict: a field of another type is refused. */
const BookDetailsSchema = z.strictObject({
  pages: count(),
  isbn: text(20),
  publisher: text(120),
  language: text(40),
});
const MovieDetailsSchema = z.strictObject({
  runtime_min: count(),
  language: text(40),
});
const MusicDetailsSchema = z.strictObject({
  album: text(120),
  duration_sec: count(),
  kind: z.enum(['track', 'album', 'playlist']).optional(),
  platform: text(60),
});
const MeditationDetailsSchema = z.strictObject({
  duration_min: count(),
  technique: text(60),
});
const PhotoDetailsSchema = z.strictObject({
  camera: text(60),
  location: text(120),
  taken_at: z.iso.date().optional(),
});
const GameDetailsSchema = z.strictObject({
  platform: text(60),
  hours_played: count(),
});
const PaintingDetailsSchema = z.strictObject({
  medium: text(60),
  width_cm: z.number().positive().optional(),
  height_cm: z.number().positive().optional(),
});

/**
 * The body of `POST /api/contents`. Zod reads `type` first, then checks the
 * fields of that type only (a discriminated union). `details` can be left out.
 */
export const CreateContentSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('book'), ...sharedFields, details: BookDetailsSchema.default({}) }),
  z.object({ type: z.literal('movie'), ...sharedFields, details: MovieDetailsSchema.default({}) }),
  z.object({ type: z.literal('music'), ...sharedFields, details: MusicDetailsSchema.default({}) }),
  z.object({
    type: z.literal('meditation'),
    ...sharedFields,
    details: MeditationDetailsSchema.default({}),
  }),
  z.object({ type: z.literal('photo'), ...sharedFields, details: PhotoDetailsSchema.default({}) }),
  z.object({ type: z.literal('game'), ...sharedFields, details: GameDetailsSchema.default({}) }),
  z.object({
    type: z.literal('painting'),
    ...sharedFields,
    details: PaintingDetailsSchema.default({}),
  }),
]);
export type CreateContent = z.infer<typeof CreateContentSchema>;

/** The fields the API adds or sends back as null when they are missing. */
const storedFields = {
  id: UuidSchema,
  ownerId: UuidSchema,
  title: z.string(),
  description: z.string().nullable(),
  creator: z.string().nullable(),
  year: z.int().nullable(),
  rating: z.int().nullable(),
  fileId: UuidSchema.nullable(),
  createdAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
};

/**
 * A content as the API sends it back: missing fields are null, dates are ISO
 * strings. A discriminated union too, so TypeScript knows the details of each
 * type: after `content.type === 'book'`, `content.details.pages` is a number.
 */
export const ContentSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('book'), ...storedFields, details: BookDetailsSchema }),
  z.object({ type: z.literal('movie'), ...storedFields, details: MovieDetailsSchema }),
  z.object({ type: z.literal('music'), ...storedFields, details: MusicDetailsSchema }),
  z.object({ type: z.literal('meditation'), ...storedFields, details: MeditationDetailsSchema }),
  z.object({ type: z.literal('photo'), ...storedFields, details: PhotoDetailsSchema }),
  z.object({ type: z.literal('game'), ...storedFields, details: GameDetailsSchema }),
  z.object({ type: z.literal('painting'), ...storedFields, details: PaintingDetailsSchema }),
]);
export type Content = z.infer<typeof ContentSchema>;
