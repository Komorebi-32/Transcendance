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
});
