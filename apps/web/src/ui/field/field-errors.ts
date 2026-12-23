import { z } from 'zod';

/** One message per field of a form, ready for the `error` prop of each field. */
export type FieldErrors<Values> = { [Field in keyof Values]?: string };

/**
 * Turns a Zod error into the first message of each field: `{ title: 'This field is required.' }`.
 * The messages are already in the member's language (see i18n/validation.ts).
 *
 * Only the fields at the top level of the form are kept: a nested object counts as one field.
 */
export function toFieldErrors<Values>(error: z.ZodError<Values>): FieldErrors<Values> {
  const { fieldErrors: messagesByField } = z.flattenError(error);
  const firstMessages: Record<string, string | undefined> = {};
  for (const [field, messages] of Object.entries<string[] | undefined>(messagesByField)) {
    firstMessages[field] = messages?.[0];
  }
  // Safe: the keys come from flattenError, which only uses the fields of `Values`
  return firstMessages as FieldErrors<Values>;
}
