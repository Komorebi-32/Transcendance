import { describe, expect, it } from 'vitest';
import { ContentTypeSchema, CreateContentSchema } from '@ft/shared';
import { DETAIL_FIELDS } from './detail-fields';

describe('DETAIL_FIELDS', () => {
  it.each(ContentTypeSchema.options)('names only fields of the %s schema', (type) => {
    const details = Object.fromEntries(DETAIL_FIELDS[type].map((field) => [field.name, undefined]));
    const result = CreateContentSchema.safeParse({ type, title: 'Dune', details });
    expect(result.success).toBe(true);
  });
});
