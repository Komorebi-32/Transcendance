/**
 * Module 02 exercises. Run `pnpm learn 02` and make every test green.
 * Hints are at the end of 02_lesson.md.
 */

const MB = 1024 * 1024;
const FILE_MAX_SIZE = 10 * MB;

// 1. Write the body: give the number of kilobytes in `bytes`. 2048 bytes are 2 kB.
export function toKilobytes(bytes: number): number {
  return 0;
}

// 2. Write a whole function, below this comment, from `export function` to its last `}`:
//    isPdf takes a file type (a string) and returns true when it's 'application/pdf'.

// 3. Show a progress from 0 to 1 as a percentage, with `decimals` digits after the point.
//    `decimals` is 0 when left out: formatPercent(0.5) gives '50%',
//    formatPercent(0.1234, 1) gives '12.3%'.
//    Numbers have a method for decimals: (12.345).toFixed(1) gives the string '12.3'.
//    Add the default value to the parameter yourself.
export function formatPercent(progress: number, decimals: number): string {
  return '';
}

// 4. Check a file before sending it, like uploadFile does. Return:
//    'unsupported' if the type is not 'image/png', 'image/jpeg' or 'application/pdf';
//    otherwise 'too-large' if the size is more than FILE_MAX_SIZE;
//    otherwise 'ok'.
export function checkFile(type: string, size: number): string {
  return '';
}

// 5. Simulate an upload in `steps` steps: call onProgress once per step, with the progress
//    so far. With 4 steps: onProgress(0.25), onProgress(0.5), onProgress(0.75), onProgress(1).
export function simulateProgress(steps: number, onProgress: (progress: number) => void): void {}

// 6. Write this arrow function's result: the number of megabytes in `bytes`.
export const toMegabytes = (bytes: number): number => 0;

// 7. Describe a file in one line: { name: 'plan.pdf', size: 2048 } gives 'plan.pdf, 2048 bytes'.
//    The parameter is destructured: use `name` and `size` directly.
export function describeFile({ name, size }: { name: string; size: number }): string {
  return '';
}

// This helper is done: it gives a size's value and unit as a two-item array.
// sizeParts(2 * MB) gives [2, 'MB']. `[number, string]` is the type of such an array.
export function sizeParts(bytes: number): [number, string] {
  return bytes < MB ? [Math.round(bytes / 1024), 'kB'] : [Math.round(bytes / MB), 'MB'];
}

// 8. Use sizeParts and array destructuring to give '2 MB' for 2 * MB, '340 kB' for 340 * 1024.
export function formatSize(bytes: number): string {
  return '';
}

// 9. Add an entry at the start of a log, newest first, and give back the new log.
//    Don't change the `log` you receive: build a new array with `...`.
export function addToLog(log: string[], entry: string): string[] {
  return log;
}

// 10. ⭐ Bonus. makeCounter gives back a function. Each call of that function returns the next
//     number: 1, then 2, then 3… Two counters made separately count separately.
export function makeCounter(): () => number {
  return () => 0;
}
