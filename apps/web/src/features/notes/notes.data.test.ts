import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { NOTE_MAX_LENGTH } from '@ft/shared';
import { NOTES_PAGE_SIZE, notesAction, notesLoader } from './notes.data';

/** EXAMPLE feature: the notes page's loader and action, without a browser. */

const note = {
  id: '0193b5d4-0000-7000-8000-000000000001',
  text: 'Hi',
  createdAt: '2026-12-11T10:00:00.000Z',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function mockFetch(answer: () => Promise<Response>) {
  const fetchMock = vi.fn<typeof fetch>(answer);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

// The router calls loaders and actions with more fields; these tests use only `request`
const load = (url: string) => notesLoader({ request: new Request(url) } as LoaderFunctionArgs);
const send = (text: string) => {
  const body = new FormData();
  body.set('text', text);
  const request = new Request('http://localhost/notes', { method: 'POST', body });
  return notesAction({ request } as ActionFunctionArgs);
};

afterEach(() => vi.unstubAllGlobals());

describe('notesLoader', () => {
  it('asks the API for the page in the URL', async () => {
    const page = { items: [note], page: 2, pageSize: NOTES_PAGE_SIZE, total: 11 };
    const fetchMock = mockFetch(async () => json(page));
    await expect(load('http://localhost/notes?page=2')).resolves.toEqual(page);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`/api/notes?page=2&pageSize=${NOTES_PAGE_SIZE}`);
  });

  it('falls back to page 1 for a wrong ?page', async () => {
    const fetchMock = mockFetch(async () =>
      json({ items: [], page: 1, pageSize: NOTES_PAGE_SIZE, total: 0 }),
    );
    await load('http://localhost/notes?page=abc');
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`/api/notes?page=1&pageSize=${NOTES_PAGE_SIZE}`);
  });
});

describe('notesAction', () => {
  it.each([
    ['empty', '   '],
    ['too long', 'x'.repeat(NOTE_MAX_LENGTH + 1)],
  ])('stops an %s note before any request, with a message for the field', async (_, text) => {
    const fetchMock = mockFetch(async () => json(note, 201));
    const result = await send(text);
    expect(result.fieldErrors?.text).toHaveLength(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends a valid note, trimmed', async () => {
    const fetchMock = mockFetch(async () => json(note, 201));
    await expect(send('  Hi  ')).resolves.toEqual({ ok: true });
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe('{"text":"Hi"}');
  });

  it('keeps an API failure on the page, as a translation key', async () => {
    mockFetch(async () =>
      json({ statusCode: 429, code: 'rate_limited', message: 'Slow down' }, 429),
    );
    await expect(send('Hi')).resolves.toEqual({ formError: 'errors:rate_limited' });
  });
});
