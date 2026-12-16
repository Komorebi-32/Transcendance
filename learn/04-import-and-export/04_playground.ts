/**
 * Module 04 playground. Run it, change something, run it again:
 *
 *   node learn/04-import-and-export/04_playground.ts
 *
 * Node runs this file directly, so imports of our own files need the exact name, `.ts` included.
 */

// A named import, a type-only import, and a default import, from the same file
import { MB, formatKb, type FileInfo } from './04_tools.ts';
import welcome from './04_tools.ts';

// A namespace import: everything the file exports, in one object
import * as tools from './04_tools.ts';

// A module built into Node
import { extname } from 'node:path';

// A renamed import
import { formatKb as kilobytes } from './04_tools.ts';

console.log('--- named');
console.log(MB, formatKb(348160));

console.log('--- default');
console.log(welcome('Alex'));

console.log('--- namespace');
console.log(Object.keys(tools)); // what 04_tools.ts exports (types aren't there: they're gone)
console.log(tools.formatKb(2048));

console.log('--- renamed');
console.log(kilobytes(4096));

console.log('--- node:path');
console.log(extname('photo.png'), extname('archive.tar.gz'), JSON.stringify(extname('README')));

console.log('--- types');
const file: FileInfo = { name: 'cat.png', size: 348160 };
console.log(file);

// Try these one at a time, and run the playground after each:
// 1. Remove `type` before FileInfo in the first import. VS Code is happy, but Node crashes:
//    "does not provide an export named 'FileInfo'". The type was removed from 04_tools.ts
//    before it ran, so there's nothing to import.
// 2. Import KB from './04_tools.ts'. It isn't exported: read the error.
// 3. Remove `.ts` from a path. Node can't find the file.
