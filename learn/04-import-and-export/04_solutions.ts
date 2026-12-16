// Module 04 solutions. Other answers can be just as right: if the tests pass, it works.
// The import of formatKb below is underlined in red until you've done exercise 2 in 04_sizes.ts.
// This module changes several files: each part below says which.

// ---------------------------------------------------------------------------------------------
// 2. In 04_sizes.ts: add `export` in front of the function.
//
//    export function formatKb(bytes: number): string { … }
//
// 8. ⭐ The new file 04_units.ts:
//
//    import { MB } from './04_sizes';
//
//    export const GB = 1024 * MB;
// ---------------------------------------------------------------------------------------------

// The whole of 04_exercises.ts:

// 1. './04_size' had a typo: the file is 04_sizes.ts.
// 3. MB added to the same import line.
// 7. formatKb from the same file; FileInfo with `type`, since it's only a type.
import { KB, MB, formatKb, type FileInfo } from './04_sizes';

// 4. A default import: no braces, any name.
import welcome from './04_greeting';

// 5. A built-in Node module.
import { extname } from 'node:path';

export function toKilobytes(bytes: number): number {
  return bytes / KB;
}

export function toMegabytes(bytes: number): number {
  return bytes / MB;
}

export function greetingFor(nickname: string | undefined): string {
  return welcome(nickname ?? 'visitor');
}

export function fileExtension(name: string): string {
  return extname(name);
}

// 6. A re-export: KB doesn't need to be imported for this.
export { KB } from './04_sizes';

// 7. The parameter's type can now be FileInfo.
export function describeFile(file: FileInfo): string {
  return `${file.name} (${formatKb(file.size)})`;
}

// 8. ⭐
// export { GB } from './04_units';
