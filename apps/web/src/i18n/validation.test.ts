import { createInstance, type TFunction } from 'i18next';
import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { SUPPORTED_LANGUAGES } from './languages';
import { resources } from './resources';
import { validationMessage } from './validation';

/** Zod's issues → our translated messages, through the same hook as i18n.ts. */

const Form = z.object({
  name: z.string().trim().min(1).max(3),
  code: z.string().min(4),
  email: z.email(),
  age: z.number(),
});

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({ resources, lng: 'en', fallbackLng: 'en', defaultNS: 'common' });
  z.config({ customError: (issue) => validationMessage(i18n.t as TFunction<'common'>, issue) });
});

/** Checks the form and returns the message of each field. */
async function messages(lng: string, input: unknown) {
  await i18n.changeLanguage(lng);
  const result = Form.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe('validation messages', () => {
  it('explains each kind of problem, in English', async () => {
    expect(await messages('en', { name: ' ', code: 'ab', email: 'nope', age: 'x' })).toEqual({
      name: ['This field is required.'],
      code: ['Enter at least 4 characters.'],
      email: ['This format is not valid.'],
      age: ['This value is not valid.'],
    });
    expect(await messages('en', { name: 'abcd', code: 'abcd', email: 'a@b.co', age: 1 })).toEqual({
      name: ['Enter at most 3 characters.'],
    });
  });

  it('treats a missing field as required', async () => {
    expect((await messages('en', {})).age).toEqual(['This field is required.']);
  });

  it.each(SUPPORTED_LANGUAGES.filter((lng) => lng !== 'en'))('speaks %s too', async (lng) => {
    const result = await messages(lng, { name: ' ', code: 'ab', email: 'nope', age: 'x' });
    const english = await messages('en', { name: ' ', code: 'ab', email: 'nope', age: 'x' });
    for (const field of ['name', 'code', 'email', 'age'] as const) {
      expect(result[field]?.[0]).toBeTruthy();
      expect(result[field]).not.toEqual(english[field]);
    }
  });
});
