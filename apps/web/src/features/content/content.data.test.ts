import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ActionFunctionArgs } from 'react-router';
import { CreateContentSchema } from '@ft/shared';
import { addContentAction, readContentForm } from './content.data';

function buildForm(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

describe('readContentForm', () => {
  it('turns the number fields into numbers and puts the type fields into details', () => {
    const form = buildForm({
      type: 'book',
      title: 'Dune',
      year: '1965',
      'details.pages': '412',
      'details.isbn': '978',
    });
    expect(readContentForm(form)).toEqual({
      type: 'book',
      title: 'Dune',
      year: 1965,
      details: { pages: 412, isbn: '978' },
    });
  });

  it('leaves the empty fields out, so the schema accepts them as optional', () => {
    const form = buildForm({
      type: 'movie',
      title: 'Alien',
      description: '',
      rating: ' ',
      fileId: '',
      'details.language': '',
    });
    expect(CreateContentSchema.safeParse(readContentForm(form)).success).toBe(true);
  });

  it('keeps a wrong number as a number, so the schema refuses it', () => {
    const form = buildForm({ type: 'book', title: 'Dune', year: 'abc' });
    expect(CreateContentSchema.safeParse(readContentForm(form)).success).toBe(false);
  });
});

const savedBook = {
  id: '0193b5d4-0000-7000-8000-000000000001',
  ownerId: '0193b5d4-0000-7000-8000-000000000002',
  type: 'book',
  title: 'Dune',
  description: null,
  creator: null,
  year: 1965,
  rating: null,
  fileId: null,
  details: {},
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function mockFetch(answer: () => Promise<Response>) {
  const fetchMock = vi.fn<typeof fetch>(answer);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

// The router calls actions with more fields; these tests use only `request`
const send = (fields: Record<string, string>) => {
  const request = new Request('http://localhost/content/new', {
    method: 'POST',
    body: buildForm(fields),
  });
  return addContentAction({ request } as ActionFunctionArgs);
};

afterEach(() => vi.unstubAllGlobals());

describe('addContentAction', () => {
  it('sends a valid content and says it is saved', async () => {
    const fetchMock = mockFetch(async () => json(savedBook, 201));
    await expect(send({ type: 'book', title: 'Dune', year: '1965' })).resolves.toEqual({
      savedId: savedBook.id,
    });
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(
      '{"type":"book","title":"Dune","year":1965,"details":{}}',
    );
  });

  it('stops a content without a title before any request, with a message for the field', async () => {
    const fetchMock = mockFetch(async () => json(savedBook, 201));
    const result = await send({ type: 'book', title: '  ' });
    expect(result.fieldErrors?.title).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('gives a wrong type field its dot path', async () => {
    mockFetch(async () => json(savedBook, 201));
    const result = await send({ type: 'book', title: 'Dune', 'details.pages': '-3' });
    expect(result.fieldErrors?.['details.pages']).toBeDefined();
  });

  it('keeps an API failure on the page, as a translation key', async () => {
    mockFetch(async () =>
      json({ statusCode: 429, code: 'rate_limited', message: 'Slow down' }, 429),
    );
    await expect(send({ type: 'book', title: 'Dune' })).resolves.toEqual({
      formError: 'errors:rate_limited',
    });
  });

  it('shows a file refused by the API under the upload field', async () => {
    const refusal = {
      statusCode: 400,
      code: 'validation_failed',
      message: 'Invalid body',
      details: [{ path: 'fileId', message: 'Not one of your files' }],
    };
    mockFetch(async () => json(refusal, 400));
    const fileId = '0193b5d4-0000-7000-8000-000000000003';
    await expect(send({ type: 'book', title: 'Dune', fileId })).resolves.toEqual({
      isFileRefused: true,
    });
  });
});
