import { afterEach, describe, expect, it, vi } from 'vitest';
import { HealthResponseSchema } from '@ft/shared';
import { ApiRequestError, errorMessageKey } from './api-error';
import { api } from './client';

const health = { status: 'ok', service: 'api', version: '0.1.0', time: '2026-12-10T12:00:00.000Z' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Replaces the browser's fetch for one test, and returns the mock to inspect the calls. */
function mockFetch(answer: () => Promise<Response>) {
  const fetchMock = vi.fn<typeof fetch>(answer);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** Runs a call that must fail, and returns its error. */
async function failure(call: Promise<unknown>): Promise<ApiRequestError> {
  const error: unknown = await call.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiRequestError);
  return error as ApiRequestError;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('api client', () => {
  it('calls /api<path> and returns the data checked by the schema', async () => {
    const fetchMock = mockFetch(async () => json(health));
    await expect(api.get('/health', HealthResponseSchema)).resolves.toEqual(health);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/health');
  });

  it('sends a JSON body', async () => {
    const fetchMock = mockFetch(async () => new Response(null, { status: 204 }));
    await expect(api.post('/things', { name: 'x' })).resolves.toBeUndefined();
    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"name":"x"}');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
  });

  it('sends FormData as is, without a JSON Content-Type', async () => {
    const fetchMock = mockFetch(async () => new Response(null, { status: 204 }));
    const form = new FormData();
    await api.post('/uploads', form);
    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.body).toBe(form);
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false);
  });

  it('throws the ApiError sent by the API', async () => {
    mockFetch(async () =>
      json(
        {
          statusCode: 400,
          code: 'validation_failed',
          message: 'Invalid body',
          details: [{ path: 'name', message: 'Required' }],
        },
        400,
      ),
    );
    const error = await failure(api.post('/things', {}));
    expect(error.code).toBe('validation_failed');
    expect(error.statusCode).toBe(400);
    expect(error.details).toEqual([{ path: 'name', message: 'Required' }]);
    expect(errorMessageKey(error)).toBe('errors:validation_failed');
  });

  it('turns an error that is not an ApiError (e.g. a proxy page) into internal', async () => {
    mockFetch(async () => new Response('<html>502 Bad Gateway</html>', { status: 502 }));
    const error = await failure(api.get('/health', HealthResponseSchema));
    expect(error.code).toBe('internal');
    expect(error.statusCode).toBe(502);
  });

  it('turns a network failure into network', async () => {
    mockFetch(async () => Promise.reject(new TypeError('Failed to fetch')));
    const error = await failure(api.get('/health', HealthResponseSchema));
    expect(error.code).toBe('network');
    expect(error.statusCode).toBe(0);
    expect(errorMessageKey(error)).toBe('errors:network');
  });

  it('turns a response that breaks the schema into internal', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetch(async () => json({ ...health, status: 'maybe' }));
    const error = await failure(api.get('/health', HealthResponseSchema));
    expect(error.code).toBe('internal');
  });

  it('lets a cancelled request fail as a cancellation, not as an API error', async () => {
    mockFetch(async () => Promise.reject(new DOMException('Aborted', 'AbortError')));
    const controller = new AbortController();
    controller.abort();
    const error: unknown = await api
      .get('/health', HealthResponseSchema, { signal: controller.signal })
      .catch((e: unknown) => e);
    expect(error).not.toBeInstanceOf(ApiRequestError);
  });
});

describe('errorMessageKey', () => {
  it('falls back to internal for any other error', () => {
    expect(errorMessageKey(new Error('boom'))).toBe('errors:internal');
  });
});
