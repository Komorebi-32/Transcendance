import { API_PREFIX, ApiErrorSchema } from '@ft/shared';
import { ApiRequestError, NETWORK_ERROR } from './api-error';

/**
 * Anything with a `parse` method: every Zod schema of @ft/shared fits.
 * The response is checked against it, so a page never works with data that
 * breaks the contract.
 */
export interface ResponseSchema<T> {
  parse(data: unknown): T;
}

export interface RequestOptions {
  /** Cancels the request: pass the router's `request.signal` in a loader. */
  signal?: AbortSignal;
}

export interface UploadOptions extends RequestOptions {
  /** Called as the file is sent, with the part already sent: from 0 to 1. */
  onProgress?: (progress: number) => void;
  /** POST by default; PUT or PATCH to replace a file (e.g. an avatar). */
  method?: 'POST' | 'PUT' | 'PATCH';
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

const url = (path: string) => `/${API_PREFIX}${path}`;

/** The browser never reached the API. */
const networkError = (cause: unknown) =>
  new ApiRequestError(
    { statusCode: 0, code: NETWORK_ERROR, message: 'The API could not be reached' },
    { cause },
  );

/**
 * Calls the API at `/api<path>`. Owner: A (platform).
 * Success: the response checked with `schema` (or nothing without a schema, e.g. 204).
 * Failure: always an ApiRequestError carrying the shared ApiError format.
 */
async function request<T>(
  method: Method,
  path: string,
  { body, schema, signal }: RequestOptions & { body?: unknown; schema?: ResponseSchema<T> },
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // uploads: the browser sets the multipart Content-Type itself
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(url(path), { method, headers, body: payload, signal });
  } catch (error) {
    if (signal?.aborted) throw error; // cancelled on purpose: not an API error
    throw networkError(error);
  }
  return readResponse(response, `${method} ${path}`, schema);
}

/**
 * Sends a file with progress. `fetch` can't report how much of a request is sent,
 * so this one uses XMLHttpRequest; everything after the answer is shared with
 * `request`, so errors and the schema check work the same way.
 */
function upload<T>(
  path: string,
  form: FormData,
  schema: ResponseSchema<T>,
  { signal, onProgress, method = 'POST' }: UploadOptions = {},
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);

    const xhr = new XMLHttpRequest();
    const cancel = () => xhr.abort();
    signal?.addEventListener('abort', cancel, { once: true });
    const done = () => signal?.removeEventListener('abort', cancel);

    xhr.open(method, url(path));
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.upload.onload = () => onProgress?.(1); // the whole file is sent
    xhr.onload = () => {
      done();
      resolve(readResponse(toResponse(xhr), `${method} ${path}`, schema));
    };
    xhr.onerror = () => {
      done();
      reject(networkError(new Error('XMLHttpRequest failed')));
    };
    xhr.onabort = () => {
      done();
      reject(signal?.reason ?? new DOMException('Aborted', 'AbortError')); // cancelled on purpose
    };
    xhr.send(form); // the browser sets the multipart Content-Type itself
  });
}

/** The answer of an XMLHttpRequest, as `fetch` would give it, so `readResponse` handles both. */
function toResponse(xhr: XMLHttpRequest): Response {
  const body = xhr.status === 204 ? null : xhr.responseText;
  const headers = { 'Content-Type': xhr.getResponseHeader('Content-Type') ?? '' };
  return new Response(body, { status: xhr.status, headers });
}

/** After the answer, for `request` and `upload` alike. */
async function readResponse<T>(
  response: Response,
  call: string,
  schema?: ResponseSchema<T>,
): Promise<T> {
  if (!response.ok) throw await readError(response);
  if (!schema || response.status === 204) return undefined as T;

  try {
    return schema.parse(await response.json());
  } catch (error) {
    // The API answered, but not with what the contract says: a bug, not the member's fault.
    console.error(`${call}: the response does not match its schema`, error);
    throw new ApiRequestError(
      { statusCode: response.status, code: 'internal', message: 'Unexpected response' },
      { cause: error },
    );
  }
}

/** Reads the error body. Not an ApiError (e.g. an nginx 502 page)? Then it is `internal`. */
async function readError(response: Response): Promise<ApiRequestError> {
  const body: unknown = await response.json().catch(() => null);
  const parsed = ApiErrorSchema.safeParse(body);
  if (parsed.success) return new ApiRequestError(parsed.data);
  return new ApiRequestError({
    statusCode: response.status,
    code: 'internal',
    message: `HTTP ${response.status} without an ApiError body`,
  });
}

export const api = {
  get: <T>(path: string, schema: ResponseSchema<T>, options?: RequestOptions) =>
    request('GET', path, { schema, ...options }),
  post: <T = void>(
    path: string,
    body?: unknown,
    schema?: ResponseSchema<T>,
    options?: RequestOptions,
  ) => request('POST', path, { body, schema, ...options }),
  patch: <T = void>(
    path: string,
    body?: unknown,
    schema?: ResponseSchema<T>,
    options?: RequestOptions,
  ) => request('PATCH', path, { body, schema, ...options }),
  put: <T = void>(
    path: string,
    body?: unknown,
    schema?: ResponseSchema<T>,
    options?: RequestOptions,
  ) => request('PUT', path, { body, schema, ...options }),
  delete: <T = void>(path: string, schema?: ResponseSchema<T>, options?: RequestOptions) =>
    request('DELETE', path, { schema, ...options }),
  /** A file with a progress bar: `api.upload('/files', form, Schema, { signal, onProgress })`. */
  upload,
};
