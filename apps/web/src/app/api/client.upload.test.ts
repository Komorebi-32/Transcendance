import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ApiRequestError } from './api-error';
import { api } from './client';

/**
 * api.upload sends with XMLHttpRequest, which Node doesn't have: this fake plays the
 * browser's part, and each test decides how far the file has gone and what the API answers.
 */
class FakeXhr {
  static last: FakeXhr | undefined;
  method = '';
  url = '';
  headers: Record<string, string> = {};
  body: unknown;
  aborted = false;
  status = 0;
  responseText = '';
  private contentType = '';
  upload: { onprogress?: (event: ProgressEvent) => void; onload?: () => void } = {};
  onload?: () => void;
  onerror?: () => void;
  onabort?: () => void;

  constructor() {
    FakeXhr.last = this;
  }
  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }
  setRequestHeader(name: string, value: string) {
    this.headers[name] = value;
  }
  send(body: unknown) {
    this.body = body;
  }
  getResponseHeader(name: string) {
    return name.toLowerCase() === 'content-type' ? this.contentType : null;
  }
  abort() {
    this.aborted = true;
    this.onabort?.();
  }

  // What the test makes happen
  progress(loaded: number, total: number) {
    this.upload.onprogress?.({ lengthComputable: true, loaded, total } as ProgressEvent);
  }
  respond(status: number, body: unknown, contentType = 'application/json') {
    this.upload.onload?.();
    this.status = status;
    this.responseText = typeof body === 'string' ? body : JSON.stringify(body);
    this.contentType = contentType;
    this.onload?.();
  }
  fail() {
    this.onerror?.();
  }
}

const FileSchema = z.object({ id: z.string() });
const xhr = () => {
  if (!FakeXhr.last) throw new Error('no request was sent');
  return FakeXhr.last;
};

beforeEach(() => {
  FakeXhr.last = undefined;
  vi.stubGlobal('XMLHttpRequest', FakeXhr);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('api.upload', () => {
  it('sends the form to /api<path>, reports the progress, and returns the checked answer', async () => {
    const form = new FormData();
    const progress: number[] = [];
    const sending = api.upload('/files', form, FileSchema, { onProgress: (p) => progress.push(p) });

    expect(xhr().method).toBe('POST');
    expect(xhr().url).toBe('/api/files');
    expect(xhr().body).toBe(form);
    expect(xhr().headers['Content-Type']).toBeUndefined(); // the browser sets it, with the boundary

    xhr().progress(25, 100);
    xhr().progress(50, 100);
    xhr().respond(201, { id: 'f1' });

    await expect(sending).resolves.toEqual({ id: 'f1' });
    expect(progress).toEqual([0.25, 0.5, 1]);
  });

  it('can replace a file with PUT', async () => {
    const sending = api.upload('/me/avatar', new FormData(), FileSchema, { method: 'PUT' });
    expect(xhr().method).toBe('PUT');
    xhr().respond(200, { id: 'a1' });
    await expect(sending).resolves.toEqual({ id: 'a1' });
  });

  it('throws the ApiError sent by the API', async () => {
    const sending = api.upload('/files', new FormData(), FileSchema);
    xhr().respond(413, { statusCode: 413, code: 'payload_too_large', message: 'Too large' });
    const error = await sending.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiRequestError);
    expect((error as ApiRequestError).code).toBe('payload_too_large');
  });

  it('turns an answer that is not an ApiError (e.g. a proxy page) into internal', async () => {
    const sending = api.upload('/files', new FormData(), FileSchema);
    xhr().respond(502, '<html>502 Bad Gateway</html>', 'text/html');
    await expect(sending).rejects.toMatchObject({ code: 'internal', statusCode: 502 });
  });

  it('turns a network failure into network', async () => {
    const sending = api.upload('/files', new FormData(), FileSchema);
    xhr().fail();
    await expect(sending).rejects.toMatchObject({ code: 'network', statusCode: 0 });
  });

  it('turns an answer that breaks the schema into internal', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const sending = api.upload('/files', new FormData(), FileSchema);
    xhr().respond(201, { nope: true });
    await expect(sending).rejects.toMatchObject({ code: 'internal' });
  });

  it('stops the upload when the signal is aborted, as a cancellation, not an API error', async () => {
    const controller = new AbortController();
    const sending = api.upload('/files', new FormData(), FileSchema, { signal: controller.signal });
    xhr().progress(10, 100);
    controller.abort();
    const error = await sending.catch((e: unknown) => e);
    expect(xhr().aborted).toBe(true);
    expect(error).not.toBeInstanceOf(ApiRequestError);
  });

  it('sends nothing when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      api.upload('/files', new FormData(), FileSchema, { signal: controller.signal }),
    ).rejects.toBeDefined();
    expect(FakeXhr.last).toBeUndefined();
  });
});
