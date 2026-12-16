// Module 01 solutions. Other answers can be just as right: if the tests pass, it works.

// 1.
export const KB = 1024;
export const MB = 1024 * KB;
export const FILE_MAX_SIZE = 10 * MB;

// 2. `let` instead of `const`: count changes.
export function countToThree(): number {
  let count = 0;
  count = count + 1;
  count = count + 1;
  count = count + 1;
  return count;
}

// 3.
export function fileLabel(name: string, kilobytes: number): string {
  return `${name} (${kilobytes} kB)`;
}

// 4. `>`, not `>=`: exactly FILE_MAX_SIZE is still allowed.
export function isTooLarge(bytes: number): boolean {
  return bytes > FILE_MAX_SIZE;
}

// 5.
export function sizeUnit(bytes: number): string {
  return bytes < MB ? 'kB' : 'MB';
}

// 6.
export function hasPreview(type: string): boolean {
  return type === 'image/png' || type === 'image/jpeg';
}

// 7. `||` here, because '' must be replaced.
export function typeLabel(type: string): string {
  return type || 'unknown type';
}

// 8. `??` here, because 0 must be kept. With `||`, a muted room would jump to 50.
export function roomVolume(volume: number | undefined): number {
  return volume ?? 50;
}

// 9.
export function nicknameLength(nickname: string | undefined): number {
  return nickname?.length ?? 0;
}

// 10.
export function progressText(progress: number): string {
  return `${Math.round(progress * 100)}%`;
}
