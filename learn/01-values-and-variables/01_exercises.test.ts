import { describe, expect, it } from 'vitest';
import {
  KB,
  MB,
  FILE_MAX_SIZE,
  countToThree,
  fileLabel,
  isTooLarge,
  sizeUnit,
  hasPreview,
  typeLabel,
  roomVolume,
  nicknameLength,
  progressText,
} from './01_exercises';

describe('1. sizes', () => {
  it('MB is 1024 kilobytes', () => expect(MB).toBe(1024 * KB));
  it('FILE_MAX_SIZE is 10 MB', () => expect(FILE_MAX_SIZE).toBe(10485760));
});

it('2. countToThree counts to 3', () => {
  expect(countToThree()).toBe(3);
});

it('3. fileLabel shows the name and the size', () => {
  expect(fileLabel('photo.png', 340)).toBe('photo.png (340 kB)');
  expect(fileLabel('plan.pdf', 12)).toBe('plan.pdf (12 kB)');
});

describe('4. isTooLarge', () => {
  it('accepts a small file', () => expect(isTooLarge(1000)).toBe(false));
  it('accepts exactly 10 MB', () => expect(isTooLarge(10485760)).toBe(false));
  it('refuses one byte more', () => expect(isTooLarge(10485761)).toBe(true));
});

describe('5. sizeUnit', () => {
  it('uses kB under a megabyte', () => expect(sizeUnit(340 * 1024)).toBe('kB'));
  it('uses MB from exactly a megabyte', () => expect(sizeUnit(1048576)).toBe('MB'));
  it('uses MB above', () => expect(sizeUnit(5 * 1048576)).toBe('MB'));
});

describe('6. hasPreview', () => {
  it('is true for PNG', () => expect(hasPreview('image/png')).toBe(true));
  it('is true for JPEG', () => expect(hasPreview('image/jpeg')).toBe(true));
  it('is false for PDF', () => expect(hasPreview('application/pdf')).toBe(false));
});

describe('7. typeLabel', () => {
  it('keeps a known type', () => expect(typeLabel('image/png')).toBe('image/png'));
  it('replaces an empty type', () => expect(typeLabel('')).toBe('unknown type'));
});

describe('8. roomVolume', () => {
  it('keeps a chosen volume', () => expect(roomVolume(80)).toBe(80));
  it('gives 50 when never chosen', () => expect(roomVolume(undefined)).toBe(50));
  it('keeps muted (0) muted', () => expect(roomVolume(0)).toBe(0));
});

describe('9. nicknameLength', () => {
  it('counts the characters', () => expect(nicknameLength('Alex')).toBe(4));
  it('gives 0 without a nickname', () => expect(nicknameLength(undefined)).toBe(0));
});

describe('10. ⭐ progressText', () => {
  it('shows half as 50%', () => expect(progressText(0.5)).toBe('50%'));
  it('rounds to a whole number', () => expect(progressText(0.333)).toBe('33%'));
  it('shows the end as 100%', () => expect(progressText(1)).toBe('100%'));
});
