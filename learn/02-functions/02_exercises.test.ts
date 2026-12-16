import { describe, expect, it } from 'vitest';
import {
  addToLog,
  checkFile,
  describeFile,
  formatPercent,
  formatSize,
  isPdf,
  makeCounter,
  simulateProgress,
  toKilobytes,
  toMegabytes,
} from './02_exercises';

const MB = 1024 * 1024;

it('1. toKilobytes divides by 1024', () => {
  expect(toKilobytes(2048)).toBe(2);
  expect(toKilobytes(512)).toBe(0.5);
});

describe('2. isPdf (a function you write and export)', () => {
  it('is true for a PDF', () => expect(isPdf('application/pdf')).toBe(true));
  it('is false for an image', () => expect(isPdf('image/png')).toBe(false));
});

describe('3. formatPercent', () => {
  it('has no decimals by default', () => expect(formatPercent(0.5)).toBe('50%'));
  it('shows the decimals asked for', () => expect(formatPercent(0.1234, 1)).toBe('12.3%'));
});

describe('4. checkFile', () => {
  it('accepts a small PNG', () => expect(checkFile('image/png', 1000)).toBe('ok'));
  it('accepts a JPEG of exactly 10 MB', () => expect(checkFile('image/jpeg', 10 * MB)).toBe('ok'));
  it('accepts a PDF', () => expect(checkFile('application/pdf', 1000)).toBe('ok'));
  it('refuses a GIF', () => expect(checkFile('image/gif', 1000)).toBe('unsupported'));
  it('refuses a big PNG', () => expect(checkFile('image/png', 11 * MB)).toBe('too-large'));
  it('checks the type first', () => expect(checkFile('video/mp4', 50 * MB)).toBe('unsupported'));
});

it('5. simulateProgress calls onProgress once per step', () => {
  const received: number[] = [];
  simulateProgress(4, (progress) => received.push(progress));
  expect(received).toEqual([0.25, 0.5, 0.75, 1]);
});

it('6. toMegabytes divides by 1024 * 1024', () => {
  expect(toMegabytes(3 * MB)).toBe(3);
});

it('7. describeFile uses the name and size', () => {
  expect(describeFile({ name: 'plan.pdf', size: 2048 })).toBe('plan.pdf, 2048 bytes');
});

describe('8. formatSize', () => {
  it('shows megabytes', () => expect(formatSize(2 * MB)).toBe('2 MB'));
  it('shows kilobytes', () => expect(formatSize(340 * 1024)).toBe('340 kB'));
});

describe('9. addToLog', () => {
  it('puts the new entry first', () => {
    expect(addToLog(['older', 'oldest'], 'new')).toEqual(['new', 'older', 'oldest']);
  });
  it('does not change the original log', () => {
    const log = ['older'];
    const updated = addToLog(log, 'new');
    expect(log).toEqual(['older']);
    expect(updated).not.toBe(log);
  });
});

describe('10. ⭐ makeCounter', () => {
  it('counts 1, 2, 3', () => {
    const next = makeCounter();
    expect([next(), next(), next()]).toEqual([1, 2, 3]);
  });
  it('gives counters that count separately', () => {
    const a = makeCounter();
    const b = makeCounter();
    a();
    a();
    expect(b()).toBe(1);
  });
});
