/**
 * Module 04 exercises. Run `pnpm learn 04` and make every test green.
 * This module's exercises are also in 04_sizes.ts. Hints are at the end of 04_lesson.md.
 */

// 1. No test can run: this import's path is wrong, so the file can't load. Fix it.
import { KB } from './04_size';

// Already done: uses KB, imported above.
export function toKilobytes(bytes: number): number {
  return bytes / KB;
}

// 2. Is in 04_sizes.ts.

// 3. Import MB from './04_sizes' (add it to the import above), then use it here:
//    give the number of megabytes in `bytes`.
export function toMegabytes(bytes: number): number {
  return 0;
}

// 4. 04_greeting.ts has a default export: a function that builds a welcome message.
//    Import it, then use it here: welcome the nickname, or 'visitor' when there's none.
export function greetingFor(nickname: string | undefined): string {
  return '';
}

// 5. Give a file name's extension, '.png' for 'photo.png', with the function `extname`
//    of Node's built-in module 'node:path'. Import it, then use it.
export function fileExtension(name: string): string {
  return '';
}

// 6. The tests import KB from this file, not from 04_sizes.ts. Re-export it from here.

// 7. Describe a file: { name: 'cat.png', size: 2048 } gives 'cat.png (2 kB)'.
//    Use the FileInfo interface and the formatKb function of 04_sizes.ts: import them both.
//    FileInfo is only a type: import it the right way.
export function describeFile(file: { name: string; size: number }): string {
  return '';
}

// 8. ⭐ Bonus. Create a new file, 04_units.ts, next to this one. In it, export GB, the number
//    of bytes in a gigabyte (1024 MB), computed from MB imported from 04_sizes.ts.
//    Then re-export GB from this file.
