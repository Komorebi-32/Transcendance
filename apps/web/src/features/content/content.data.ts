import { ContentSchema, CreateContentSchema, type CreateContent } from '@ft/shared';
import type { ActionFunctionArgs } from 'react-router';
import { ApiRequestError, errorMessageKey } from '../../app/api/api-error';
import { api } from '../../app/api/client';
import { toFieldErrors, type FieldErrors } from '../../ui';

/** The fields the form sends as text, but the schema wants as numbers. */
const NUMBER_FIELDS = new Set([
  'year',
  'rating',
  'pages',
  'runtime_min',
  'duration_sec',
  'duration_min',
  'hours_played',
  'width_cm',
  'height_cm',
]);

/** Reads one value of the form: nothing for an empty field, a number for a number field. */
function readValue(name: string, value: string) {
  if (value.trim() === '') return undefined;
  return NUMBER_FIELDS.has(name) ? Number(value) : value;
}

/**
 * Turns the sent form into the body of `POST /api/contents`, ready for `CreateContentSchema`.
 * The fields of one type are named `details.<field>` in the form: they go into `details`.
 */
export function readContentForm(form: FormData) {
  const content: Record<string, unknown> = {};
  const details: Record<string, unknown> = {};
  for (const [name, value] of form) {
    // A file is not sent here: the upload field sends it first, then gives its fileId
    if (typeof value !== 'string') continue;
    if (name.startsWith('details.')) {
      const field = name.slice('details.'.length);
      details[field] = readValue(field, value);
    } else {
      content[name] = readValue(name, value);
    }
  }
  return { ...content, details };
}

export interface AddContentActionResult {
  /** The content was saved, with this id: the page says so and empties the form. */
  savedId?: string;
  /** One message per field, already translated. A type field has its dot path: `details.isbn`. */
  fieldErrors?: FieldErrors<CreateContent>;
  /** A failure of the request itself, as a translation key. */
  formError?: ReturnType<typeof errorMessageKey>;
  /** The API refused the file: it is not one of the member's files. */
  isFileRefused?: true;
}

/** Keeps an API failure on the page. A refused file gets its own message, under the upload field. */
function readApiError(error: ApiRequestError): AddContentActionResult {
  const isFileRefused = error.details?.some((detail) => detail.path === 'fileId') ?? false;
  return isFileRefused ? { isFileRefused: true } : { formError: errorMessageKey(error) };
}

/**
 * When the form is sent. The content is checked with the same shared schema as the API uses,
 * so the member sees mistakes at once, in their language, without a request.
 */
export async function addContentAction({
  request,
}: ActionFunctionArgs): Promise<AddContentActionResult> {
  const parsed = CreateContentSchema.safeParse(readContentForm(await request.formData()));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  try {
    const content = await api.post('/contents', parsed.data, ContentSchema);
    return { savedId: content.id };
  } catch (error) {
    // A failed send stays on the page, next to the form; a failed load goes to the error page
    if (error instanceof ApiRequestError) return readApiError(error);
    throw error;
  }
}
