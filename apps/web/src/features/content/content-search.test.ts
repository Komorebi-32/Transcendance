import { describe, expect, it } from 'vitest';
import { ContentSearchQuerySchema, SEARCH_TEXT_MAX_LENGTH } from '@ft/shared';

/** What a search without any choice gives. */
const DEFAULTS = { sort: 'title', order: 'asc', page: 1, pageSize: 20 };

/** Reads a query the way the search page and the API get it: from a URL. */
function readQuery(query: string) {
  return ContentSearchQuerySchema.safeParse(Object.fromEntries(new URLSearchParams(query)));
}

describe('ContentSearchQuerySchema', () => {
  it('gives the defaults when the URL has no query', () => {
    expect(readQuery('').data).toEqual(DEFAULTS);
  });

  it('turns the numbers of the URL into numbers', () => {
    expect(readQuery('page=2&pageSize=50').data).toMatchObject({ page: 2, pageSize: 50 });
  });

  it.each(['q=', 'q=%20%20', 'type=', 'tag='])(
    'reads an empty field (%s) as nothing chosen',
    (query) => {
      expect(readQuery(query).data).toEqual(DEFAULTS);
    },
  );

  it('puts the tag in lower case, like content_tags', () => {
    expect(readQuery('tag=%20Classique%20').data?.tag).toBe('classique');
  });

  it.each(["L'Étranger", '<script>alert(1)</script>', "'; DROP TABLE contents; --"])(
    'keeps %s as plain text',
    (words) => {
      expect(readQuery(new URLSearchParams({ q: words }).toString()).data?.q).toBe(words);
    },
  );

  it.each([
    ['a wrong sort', 'sort=price', 'sort'],
    ['a wrong category', 'type=car', 'type'],
    ['words that are too long', `q=${'a'.repeat(SEARCH_TEXT_MAX_LENGTH + 1)}`, 'q'],
    ['page 0', 'page=0', 'page'],
  ])('refuses %s', (_, query, field) => {
    expect(readQuery(query).error?.issues[0]?.path).toEqual([field]);
  });
});
