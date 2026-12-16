/**
 * Module 01 playground. Run it, change something, run it again:
 *
 *   node learn/01-values-and-variables/01_playground.ts
 *
 * Nothing here is checked: break it, it's the point.
 */

// --- Values and their kinds ---
console.log('--- kinds');
console.log(typeof 'photo.png', typeof 1024, typeof true, typeof undefined);

// --- const and let ---
console.log('--- const and let');
const KB = 1024;
const MB = 1024 * KB;
let progress = 0;
progress = 0.5;
console.log('MB is', MB, 'and progress is', progress);
// Try: uncomment the next line. VS Code underlines it, and Node refuses to run.
// MB = 2;

// --- Types are inferred: hover over these names in VS Code ---
const fileName = 'photo.png';
const fileSize = 348160;
const isImage = fileName.endsWith('.png');
// Try: uncomment. The red underline says why.
// progress = 'half';

// --- Strings ---
console.log('--- strings');
console.log(fileName + ' (' + fileSize / KB + ' kB)');
console.log(`${fileName} (${fileSize / KB} kB)`);
console.log(fileName.length, 'image/png'.startsWith('image/'), '  hi  '.trim());

// --- Numbers ---
console.log('--- numbers');
console.log(10 % 3, 3 / 2, Math.round(1.6), 0.1 + 0.2);

// --- Comparisons and booleans ---
console.log('--- comparisons');
const FILE_MAX_SIZE = 10 * MB;
console.log('too large?', fileSize > FILE_MAX_SIZE);
console.log('image and small?', isImage && fileSize <= FILE_MAX_SIZE);

// --- Ternary ---
console.log('--- ternary');
const unit = fileSize < MB ? 'kilobyte' : 'megabyte';
console.log(unit);

// --- ||, ?? and ?. ---
console.log('--- || ?? ?.');
const unknownType = '';
console.log(unknownType || 'unknown type'); // 'unknown type'
console.log(unknownType ?? 'unknown type'); // '' : ?? keeps the empty string
const volume = 0;
console.log(volume || 50, volume ?? 50); // 50 0

let nickname: string | undefined;
console.log(nickname?.length ?? 0); // 0
nickname = 'Alex';
console.log(nickname?.length ?? 0); // 4

const type = '';
console.log(type ?? 'unknown type');

// Your turn: write the quiz expressions of the lesson here and check your answers.

// Makes this file a module: its names stay its own, instead of clashing with other files' (Module 04).
export {};
