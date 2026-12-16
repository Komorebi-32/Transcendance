import { describe, expect, it } from 'vitest';
import {
  anyTooLarge,
  countByType,
  fileNames,
  findByName,
  imagesOnly,
  isAllowedType,
  lastFile,
  nameList,
  renameFile,
  statusOf,
  totalSize,
} from './03_exercises';

const cat = { name: 'cat.png', size: 300, type: 'image/png' };
const plan = { name: 'plan.pdf', size: 2000, type: 'application/pdf' };
const dog = { name: 'dog.jpg', size: 50, type: 'image/jpeg' };
const huge = { name: 'huge.png', size: 11 * 1024 * 1024, type: 'image/png' };

describe('1. lastFile', () => {
  it('gives the last name', () => expect(lastFile(['a.png', 'b.png', 'c.pdf'])).toBe('c.pdf'));
  it('gives undefined for an empty list', () => expect(lastFile([])).toBeUndefined());
});

describe('2. isAllowedType', () => {
  it('accepts a PDF', () => expect(isAllowedType('application/pdf')).toBe(true));
  it('refuses a GIF', () => expect(isAllowedType('image/gif')).toBe(false));
});

it('3. fileNames gives the names in order', () => {
  expect(fileNames([cat, plan, dog])).toEqual(['cat.png', 'plan.pdf', 'dog.jpg']);
  expect(fileNames([])).toEqual([]);
});

it('4. imagesOnly keeps PNG and JPEG files', () => {
  expect(imagesOnly([cat, plan, dog])).toEqual([cat, dog]);
});

describe('5. findByName', () => {
  it('finds a file', () => expect(findByName([cat, plan], 'plan.pdf')).toBe(plan));
  it('gives undefined when missing', () => expect(findByName([cat], 'x.png')).toBeUndefined());
});

describe('6. totalSize', () => {
  it('adds the sizes', () => expect(totalSize([cat, plan, dog])).toBe(2350));
  it('is 0 without files', () => expect(totalSize([])).toBe(0));
});

describe('7. anyTooLarge', () => {
  it('is false when all are small', () => expect(anyTooLarge([cat, plan])).toBe(false));
  it('is true with one huge file', () => expect(anyTooLarge([cat, huge])).toBe(true));
});

it('8. nameList joins the names', () => {
  expect(nameList([cat, plan])).toBe('cat.png, plan.pdf');
  expect(nameList([dog])).toBe('dog.jpg');
});

describe('9. renameFile', () => {
  it('gives the new name and keeps the rest', () => {
    expect(renameFile(cat, 'kitten.png')).toEqual({
      name: 'kitten.png',
      size: 300,
      type: 'image/png',
    });
  });
  it('does not change the original', () => {
    const original = { ...cat };
    renameFile(original, 'kitten.png');
    expect(original.name).toBe('cat.png');
  });
});

describe('10. statusOf', () => {
  it('gives a known status', () => expect(statusOf('payload_too_large')).toBe(413));
  it('gives 500 for an unknown code', () => expect(statusOf('teapot')).toBe(500));
});

it('11. ⭐ countByType counts each type', () => {
  expect(countByType([cat, plan, huge])).toEqual({ 'image/png': 2, 'application/pdf': 1 });
  expect(countByType([])).toEqual({});
});
