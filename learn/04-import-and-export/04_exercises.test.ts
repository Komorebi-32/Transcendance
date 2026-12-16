import { describe, expect, it } from 'vitest';
import * as exercises from './04_exercises';
import * as sizes from './04_sizes';

// Imported as namespaces, so that one missing export fails only its own test.
const { describeFile, fileExtension, greetingFor, toKilobytes, toMegabytes } = exercises;

it('1. the import path of 04_exercises.ts is fixed (this file loads)', () => {
  expect(toKilobytes(2048)).toBe(2);
});

it('2. 04_sizes.ts exports formatKb', () => {
  expect(typeof (sizes as Record<string, unknown>)['formatKb']).toBe('function');
});

it('3. toMegabytes uses MB', () => {
  expect(toMegabytes(3 * 1024 * 1024)).toBe(3);
});

describe('4. greetingFor uses the default export of 04_greeting.ts', () => {
  it('welcomes a member', () => {
    expect(greetingFor('Alex')).toBe('Welcome to the Showcase Room, Alex');
  });
  it('welcomes a visitor', () => {
    expect(greetingFor(undefined)).toBe('Welcome to the Showcase Room, visitor');
  });
});

describe('5. fileExtension uses extname from node:path', () => {
  it('gives .png', () => expect(fileExtension('photo.png')).toBe('.png'));
  it('gives the last extension only', () => expect(fileExtension('archive.tar.gz')).toBe('.gz'));
  it('gives nothing without extension', () => expect(fileExtension('README')).toBe(''));
});

it('6. 04_exercises.ts re-exports KB', () => {
  expect((exercises as Record<string, unknown>)['KB']).toBe(1024);
});

it('7. describeFile uses formatKb', () => {
  expect(describeFile({ name: 'cat.png', size: 2048 })).toBe('cat.png (2 kB)');
});

it('8. ⭐ 04_exercises.ts re-exports GB from 04_units.ts', () => {
  expect((exercises as Record<string, unknown>)['GB']).toBe(1024 * 1024 * 1024);
});
