import { describe, expect, it } from 'vitest';
import { readInitials } from './initials';

describe('readInitials', () => {
  it.each([
    ['Alex Lopez', 'AL'],
    ['Ana Maria de la Cruz', 'AC'],
    ['  alex  ', 'AL'],
    ['é', 'É'],
    ['🧱bricks', '🧱B'],
    ['', ''],
  ])('reads "%s" as "%s"', (name, initials) => {
    expect(readInitials(name)).toBe(initials);
  });
});
