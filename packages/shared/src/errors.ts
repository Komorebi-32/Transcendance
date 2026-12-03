import { z } from 'zod';

/**
 * Error format of the whole API, for REST responses and Socket.IO error events.
 * Owner: A (platform). Contract: adding a code is a small non-breaking PR;
 * renaming or removing one is a breaking change (CONTRIBUTING §3.2).
 */

/** Machine-readable codes. The web app shows the translation `errors.<code>`. */
export const ErrorCodeSchema = z.enum([
  'validation_failed', // 400  input does not match the schema
  'unauthenticated', // 401  not logged in
  'forbidden', // 403  logged in, but not allowed
  'not_found', // 404
  'conflict', // 409  e.g. email already used
  'payload_too_large', // 413  upload too big
  'unsupported_media_type', // 415  wrong file type
  'rate_limited', // 429
  'internal', // 500  anything unexpected; details stay in the server log
]);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

/** The HTTP status that goes with each code. */
export const ERROR_STATUS = {
  validation_failed: 400,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  payload_too_large: 413,
  unsupported_media_type: 415,
  rate_limited: 429,
  internal: 500,
} as const satisfies Record<ErrorCode, number>;

/** One invalid field: where it is (a dot path such as `details.isbn`) and what is wrong. */
export const FieldErrorSchema = z.object({
  path: z.string(),
  message: z.string(),
});
export type FieldError = z.infer<typeof FieldErrorSchema>;

/** The body of every error response. `message` is English, for developers: never shown as is. */
export const ApiErrorSchema = z.object({
  statusCode: z.int(),
  code: ErrorCodeSchema,
  message: z.string(),
  details: z.array(FieldErrorSchema).optional(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;
