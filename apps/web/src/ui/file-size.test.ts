import { describe, expect, it } from 'vitest';
import { formatFileSize } from './file-size';

// Intl puts a no-break space between the number and its unit in some languages
const format = (bytes: number, language: string) =>
  formatFileSize(bytes, language).replace(/\s/g, ' ');

describe('formatFileSize', () => {
  it.each([
    [0, '0 kB'],
    [340 * 1024, '340 kB'],
    [2 * 1024 * 1024, '2 MB'],
    [1.25 * 1024 * 1024, '1.3 MB'],
  ])('shows %i bytes as %s', (bytes, expected) => {
    expect(format(bytes, 'en')).toBe(expected);
  });

  it("uses the language's own units and decimal mark", () => {
    expect(format(1.5 * 1024 * 1024, 'fr')).toBe('1,5 Mo');
  });
});
