import { describe, expect, it } from 'vitest';
import { describeMember, formatKb, messageOf, sampleFile } from './05_exercises';

// The tests of the types themselves are in 05_exercises.test-d.ts.

it('5. formatKb still works', () => {
  expect(formatKb(348160)).toBe('340 kB');
});

it('6. sampleFile matches FileInfo', () => {
  expect(sampleFile).toEqual({ name: 'plan.pdf', size: 2048, type: 'application/pdf' });
});

describe('7. describeMember', () => {
  it('shows the nickname', () => {
    expect(describeMember({ nickname: 'Bao', avatarUrl: '/a/bao.png' })).toBe('Bao');
  });
  it('says when there is no avatar', () => {
    expect(describeMember({ nickname: 'Bao' })).toBe('Bao (no avatar)');
  });
});

describe('9. messageOf', () => {
  it('keeps a string', () => expect(messageOf('Disk full')).toBe('Disk full'));
  it('explains a number', () => expect(messageOf(404)).toBe('Error code 404'));
  it('gives up on anything else', () => expect(messageOf({ oops: true })).toBe('Unknown error'));
  it('gives up on undefined', () => expect(messageOf(undefined)).toBe('Unknown error'));
});
