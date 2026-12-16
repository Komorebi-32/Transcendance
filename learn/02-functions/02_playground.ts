/**
 * Module 02 playground. Run it, change something, run it again:
 *
 *   node learn/02-functions/02_playground.ts
 */

// --- Declaring and calling ---
console.log('--- functions');
function toKilobytes(bytes: number): number {
  return bytes / 1024;
}
console.log(toKilobytes(2048), toKilobytes(348160));
// Try: call toKilobytes('2048'). VS Code underlines the argument.

// --- Optional parameter and default value ---
function greet(name?: string): string {
  return `Hello, ${name ?? 'visitor'}`;
}
function formatPercent(progress: number, decimals = 0): string {
  return `${(progress * 100).toFixed(decimals)}%`;
}
console.log(greet(), greet('Alex'), formatPercent(0.1234), formatPercent(0.1234, 1));

// --- if, early return ---
console.log('--- if');
function sizeVerdict(bytes: number): string {
  if (bytes === 0) return 'empty';
  if (bytes > 10 * 1024 * 1024) return 'too large';
  return 'fine';
}
console.log(sizeVerdict(0), sizeVerdict(5000), sizeVerdict(50_000_000));

// --- Loops ---
console.log('--- loops');
for (let step = 1; step <= 4; step++) {
  console.log('step', step, 'progress', step / 4);
}
let size = 5_000_000;
let divisions = 0;
while (size > 1024) {
  size = size / 1024;
  divisions++;
}
console.log('divided by 1024', divisions, 'times, left with', size.toFixed(2));

// --- Arrow functions ---
console.log('--- arrows');
const half = (n: number) => n / 2;
const roundedHalf = (n: number) => {
  const result = n / 2;
  return Math.round(result);
};
const broken = (n: number) => {
  n * 2; // no return: gives undefined
};
console.log(half(5), roundedHalf(5), broken(5));

// --- Functions as values: callbacks ---
console.log('--- callbacks');
function simulate(steps: number, onProgress: (progress: number) => void): void {
  for (let step = 1; step <= steps; step++) onProgress(step / steps);
}
simulate(3, (progress) => console.log('received', progress));
simulate(2, (progress) => console.log(formatPercent(progress)));

// --- Closures ---
console.log('--- closures');
function makeLogger(prefix: string) {
  return (message: string) => console.log(`[${prefix}] ${message}`);
}
const uploadLog = makeLogger('upload');
uploadLog('started'); // remembers prefix = 'upload'
uploadLog('done');

// --- Destructuring ---
console.log('--- destructuring');
const file = { name: 'photo.png', size: 348160, type: 'image/png' };
const { name, type } = file;
console.log(name, type);
const { size: bytes } = file; // take `size`, call it `bytes`
console.log(bytes);
const [first, second] = ['image/png', 'image/jpeg', 'application/pdf'];
console.log(first, second);
function describe({ name, size }: { name: string; size: number }): string {
  return `${name}: ${size} bytes`;
}
console.log(describe(file));

// --- Spread ---
console.log('--- spread');
const pngs = ['a.png', 'b.png'];
const all = ['c.pdf', ...pngs];
console.log(all, pngs); // pngs is unchanged
const renamed = { ...file, name: 'cat.png' };
console.log(renamed.name, file.name);

// Makes this file a module: its names stay its own, instead of clashing with other files' (Module 04).
export {};
