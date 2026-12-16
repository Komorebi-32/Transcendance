/**
 * Module 03 playground. Run it, change something, run it again:
 *
 *   node learn/03-arrays-and-objects/03_playground.ts
 */

type FileInfo = { name: string; size: number; type: string };

// --- Arrays ---
console.log('--- arrays');
const types = ['image/png', 'image/jpeg', 'application/pdf'];
console.log(types[0], types.length, types.at(-1), types[3]);
const first = types[0]; // hover: string | undefined
if (first) console.log('is the first type an image?', first.startsWith('image/'));

// --- Changing an array (even a const one) ---
console.log('--- changing');
const names = ['a.png'];
names.push('b.png');
console.log(names);
names.pop();
console.log(names);
const withNew = [...names, 'c.png']; // a new array: names is unchanged
console.log(names, withNew);

// --- for … of ---
console.log('--- for of');
const files: FileInfo[] = [
  { name: 'cat.png', size: 348160, type: 'image/png' },
  { name: 'plan.pdf', size: 2_400_000, type: 'application/pdf' },
  { name: 'dog.jpg', size: 15_000_000, type: 'image/jpeg' },
];
for (const file of files) {
  console.log(file.name, file.size);
}

// --- Methods with callbacks ---
console.log('--- methods');
console.log(types.includes('image/gif'));
console.log(files.map((file) => file.name));
console.log(files.filter((file) => file.type.startsWith('image/')).length, 'images');
console.log(files.find((file) => file.name === 'plan.pdf'));
console.log(files.find((file) => file.name === 'nope.png')); // undefined
console.log(
  files.some((file) => file.size > 10 * 1024 * 1024),
  'some too large',
);
console.log(
  files.every((file) => file.size > 0),
  'all non-empty',
);
console.log(
  files
    .filter((file) => file.type.startsWith('image/'))
    .map((file) => file.name)
    .join(', '),
);

// --- Objects ---
console.log('--- objects');
const file = { name: 'photo.png', size: 348160, type: 'image/png' };
console.log(file.name, file['size']);
const key = 'type';
console.log(file[key]);
const progress = 0.5;
const state = { step: 'uploading', file, progress }; // shorthand
console.log(state.file.name, state.progress);

// --- Dictionaries ---
console.log('--- dictionaries');
const ERROR_STATUS: Record<string, number> = { not_found: 404, payload_too_large: 413 };
console.log(ERROR_STATUS['payload_too_large'], ERROR_STATUS['teapot'] ?? 'no such code');
console.log(Object.keys(ERROR_STATUS), Object.values(ERROR_STATUS));
for (const [code, status] of Object.entries(ERROR_STATUS)) {
  console.log(code, '→', status);
}

// --- References ---
console.log('--- references');
const a = { name: 'x' };
const b = a;
b.name = 'y';
console.log(a.name, a === b); // y true: the same object
const c = { ...a };
c.name = 'z';
console.log(a.name, a === c); // y false: a copy

// --- JSON ---
console.log('--- JSON');
const text = JSON.stringify({ id: 'abc', size: 3 });
console.log(text, typeof text);
const back = JSON.parse(text);
console.log(back.id, typeof back);

export {};
