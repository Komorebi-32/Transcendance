import { CreateContentSchema } from '@ft/shared';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { toFieldErrors } from './field-errors';

const ProfileSchema = z.object({
  name: z.string().min(1, { error: 'Name needed.' }).max(3, { error: 'Name too long.' }),
  bio: z.string().max(5, { error: 'Bio too long.' }),
});

function parseProfile(input: unknown) {
  const result = ProfileSchema.safeParse(input);
  if (result.success) throw new Error('expected the profile to be refused');
  return result.error;
}

describe('toFieldErrors', () => {
  it('gives one message per invalid field', () => {
    const error = parseProfile({ name: '', bio: 'far too long' });

    expect(toFieldErrors(error)).toEqual({ name: 'Name needed.', bio: 'Bio too long.' });
  });

  it('leaves out the valid fields', () => {
    const error = parseProfile({ name: 'Ada', bio: 'far too long' });

    expect(toFieldErrors(error)).toEqual({ bio: 'Bio too long.' });
  });

  it('keeps the first message of a field with several errors', () => {
    const schema = z
      .string()
      .min(5, { error: 'Too short.' })
      .regex(/^a/, { error: 'Wrong start.' });
    const result = z.object({ code: schema }).safeParse({ code: 'b' });

    expect(result.error && toFieldErrors(result.error)).toEqual({ code: 'Too short.' });
  });

  it('gives each nested field its own message, under the path the API uses', () => {
    const result = CreateContentSchema.safeParse({
      type: 'book',
      title: 'Dune',
      details: { pages: -1, isbn: 'x'.repeat(30) },
    });
    const errors = result.error && toFieldErrors(result.error);

    expect(errors?.['details.pages']).toEqual(expect.any(String));
    expect(errors?.['details.isbn']).toEqual(expect.any(String));
  });

  it('gives the error of a list item to the field of the list too', () => {
    const TagsSchema = z.object({ tags: z.array(z.string().min(1, { error: 'Empty tag.' })) });
    const result = TagsSchema.safeParse({ tags: ['jazz', ''] });

    expect(result.error && toFieldErrors(result.error)).toEqual({
      tags: 'Empty tag.',
      'tags.1': 'Empty tag.',
    });
  });

  it('gives a rule on the whole form to the field of its path', () => {
    const PasswordSchema = z
      .object({ password: z.string(), confirm: z.string() })
      .refine((form) => form.password === form.confirm, { error: 'No match.', path: ['confirm'] });
    const result = PasswordSchema.safeParse({ password: 'a', confirm: 'b' });

    expect(result.error && toFieldErrors(result.error)).toEqual({ confirm: 'No match.' });
  });
});
