/**
 * Module 01 exercises. Run `pnpm learn 01` and make every test green.
 *
 * Each function is already written except its result, after `return`: replace what follows
 * `return` (or the value after `=`) with the right expression. Hints are at the end of 01_lesson.md.
 */

// 1. KB is the number of bytes in a kilobyte. Write MB from KB (a megabyte is 1024 kilobytes),
//    then FILE_MAX_SIZE, the upload limit, from MB: 10 megabytes.
export const KB = 1024;
export const MB = 0;
export const FILE_MAX_SIZE = 0;

// 2. This function should count to 3, but it crashes. Hover over the red underline,
//    then change one word so it works.
export function countToThree(): number {
  const count = 0;
  count = count + 1;
  count = count + 1;
  count = count + 1;
  return count;
}

// 3. Give the label shown under an uploaded file, made from its name and its size in kB.
//    fileLabel('photo.png', 340) gives 'photo.png (340 kB)'. Use a template literal.
export function fileLabel(name: string, kilobytes: number): string {
  return '';
}

// 4. Is the file larger than FILE_MAX_SIZE (exercise 1)? Exactly FILE_MAX_SIZE is allowed.
export function isTooLarge(bytes: number): boolean {
  return false;
}

// 5. Which unit should a size use? Under a megabyte: 'kB'. From a megabyte up: 'MB'.
//    Use the ternary operator ? :
export function sizeUnit(bytes: number): string {
  return '';
}

// 6. Can the field show a preview? Only for 'image/png' and 'image/jpeg'.
export function hasPreview(type: string): boolean {
  return false;
}

// 7. The browser gives '' as the type of a file it can't identify.
//    Give the type, or 'unknown type' when it's ''.
export function typeLabel(type: string): string {
  return '';
}

// 8. A member's room volume: a number from 0 (muted) to 100, or undefined if never chosen.
//    Give the volume, or 50 when it was never chosen. Careful: muted must stay muted.
export function roomVolume(volume: number | undefined): number {
  return 0;
}

// 9. Give the number of characters in a nickname, or 0 when there is no nickname.
//    Use ?. and ??
export function nicknameLength(nickname: string | undefined): number {
  return 0;
}

// 10. ⭐ Bonus. Progress goes from 0 to 1. Show it as a whole percentage:
//     progressText(0.5) gives '50%', progressText(0.333) gives '33%'.
export function progressText(progress: number): string {
  return '';
}
