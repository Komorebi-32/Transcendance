import {
  CreateNoteSchema,
  NotePageSchema,
  NoteSchema,
  PageQuerySchema,
  type NotePage,
} from '@ft/shared';
import { z } from 'zod';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { ApiRequestError, errorMessageKey } from '../../app/api/api-error';
import { api } from '../../app/api/client';

/**
 * EXAMPLE feature (adding-a-feature.md): what the notes page loads and sends.
 * Kept apart from the component, so it can be tested without a browser.
 */

export const NOTES_PAGE_SIZE = 10;

/** Before the page shows: one page of notes. `?page=` comes from the URL; a wrong value means page 1. */
export function notesLoader({ request }: LoaderFunctionArgs): Promise<NotePage> {
  const raw = new URL(request.url).searchParams.get('page') ?? undefined;
  const page = PageQuerySchema.shape.page.catch(1).parse(raw);
  const query = new URLSearchParams({ page: String(page), pageSize: String(NOTES_PAGE_SIZE) });
  return api.get(`/notes?${query}`, NotePageSchema, { signal: request.signal });
}

export interface NotesActionResult {
  /** The note was saved: the form can be emptied. */
  ok?: true;
  /** Messages per field, already translated (see i18n/validation.ts). */
  fieldErrors?: { text?: string[] };
  /** A failure of the request itself, as a translation key. */
  formError?: ReturnType<typeof errorMessageKey>;
}

/**
 * When the form is sent. The note is checked with the same shared schema as the API
 * uses, so the member sees mistakes at once, in their language, without a request.
 * After it returns, the router reloads the page's data: the new note appears.
 */
export async function notesAction({ request }: ActionFunctionArgs): Promise<NotesActionResult> {
  const form = await request.formData();
  const parsed = CreateNoteSchema.safeParse({ text: form.get('text') });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  try {
    await api.post('/notes', parsed.data, NoteSchema);
    return { ok: true };
  } catch (error) {
    // A failed send stays on the page, next to the form; a failed load goes to the error page
    if (error instanceof ApiRequestError) return { formError: errorMessageKey(error) };
    throw error;
  }
}
