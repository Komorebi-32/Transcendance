// Module 02 solutions. Other answers can be just as right: if the tests pass, it works.

const MB = 1024 * 1024;
const FILE_MAX_SIZE = 10 * MB;

// 1.
export function toKilobytes(bytes: number): number {
  return bytes / 1024;
}

// 2.
export function isPdf(type: string): boolean {
  return type === 'application/pdf';
}

// 3. `decimals = 0`: the default value also gives the type, number.
export function formatPercent(progress: number, decimals = 0): string {
  return `${(progress * 100).toFixed(decimals)}%`;
}

// 4. Early returns, type first: an unsupported file is refused whatever its size.
export function checkFile(type: string, size: number): string {
  if (type !== 'image/png' && type !== 'image/jpeg' && type !== 'application/pdf') {
    return 'unsupported';
  }
  if (size > FILE_MAX_SIZE) {
    return 'too-large';
  }
  return 'ok';
}

// 5.
export function simulateProgress(steps: number, onProgress: (progress: number) => void): void {
  for (let step = 1; step <= steps; step++) {
    onProgress(step / steps);
  }
}

// 6.
export const toMegabytes = (bytes: number): number => bytes / MB;

// 7.
export function describeFile({ name, size }: { name: string; size: number }): string {
  return `${name}, ${size} bytes`;
}

export function sizeParts(bytes: number): [number, string] {
  return bytes < MB ? [Math.round(bytes / 1024), 'kB'] : [Math.round(bytes / MB), 'MB'];
}

// 8.
export function formatSize(bytes: number): string {
  const [value, unit] = sizeParts(bytes);
  return `${value} ${unit}`;
}

// 9. `log.unshift(entry)` would also put it first, but it changes `log` itself.
export function addToLog(log: string[], entry: string): string[] {
  return [entry, ...log];
}

// 10. Each call of makeCounter creates its own `count`; the arrow function keeps it (a closure).
export function makeCounter(): () => number {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}
