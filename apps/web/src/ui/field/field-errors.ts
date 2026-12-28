import type { z } from 'zod';

/**
 * The messages of a form, ready for the `error` prop of each field. A nested field has its dot
 * path, as in the API's errors: `errors['details.isbn']`.
 */
export type FieldErrors<Values> = { [Field in keyof Values]?: string } & {
  [nestedField: `${string}.${string}`]: string | undefined;
};

/**
 * Turns a Zod error into the first message of each field: `{ title: 'This field is required.' }`.
 * The messages are already in the member's language (see i18n/validation.ts).
 *
 * The error of a nested field is given twice: under its own path (`details.isbn`), and under its
 * top-level field (`details`), for a form that shows a whole list or object as one field.
 *
 * An error that belongs to no field is left out. Give a `.refine()` on the whole form a `path`
 * (`{ path: ['confirm'] }`), or its message is never shown.
 */
export function toFieldErrors<Values>(error: z.ZodError<Values>): FieldErrors<Values> {
  const firstMessages: Record<string, string | undefined> = {};
  for (const { path, message } of error.issues) {
    if (path.length === 0) continue;
    const topLevelField = String(path[0]);
    const fullPath = path.map(String).join('.');
    firstMessages[topLevelField] ??= message;
    firstMessages[fullPath] ??= message;
  }
  // Safe: the keys are the paths of the issues, which only name the fields of `Values`
  return firstMessages as FieldErrors<Values>;
}
