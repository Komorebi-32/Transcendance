/**
 * Module 03 exercises. Run `pnpm learn 03` and make every test green.
 * Hints are at the end of 03_lesson.md.
 */

// A name for the shape of a file object (Module 05 explains `type`).
type FileInfo = { name: string; size: number; type: string };

const FILE_MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'application/pdf'];
const ERROR_STATUS: Record<string, number> = {
  not_found: 404,
  payload_too_large: 413,
  unsupported_media_type: 415,
};

// 1. Give the last file name of the list, or undefined when the list is empty.
export function lastFile(files: string[]): string | undefined {
  return undefined;
}

// 2. Is the type one of ALLOWED_TYPES?
export function isAllowedType(type: string): boolean {
  return false;
}

// 3. Give the list of the files' names, in the same order. Use map.
export function fileNames(files: FileInfo[]): string[] {
  return [];
}

// 4. Keep only the images: the files whose type starts with 'image/'. Use filter.
export function imagesOnly(files: FileInfo[]): FileInfo[] {
  return files;
}

// 5. Find the file with this name, or undefined if there is none. Use find.
export function findByName(files: FileInfo[], name: string): FileInfo | undefined {
  return undefined;
}

// 6. Add up the sizes of all the files. Use a for … of loop.
export function totalSize(files: FileInfo[]): number {
  return 0;
}

// 7. Is at least one file larger than FILE_MAX_SIZE? Use some.
export function anyTooLarge(files: FileInfo[]): boolean {
  return false;
}

// 8. Give the names in one string, separated by a comma and a space: 'cat.png, plan.pdf'.
export function nameList(files: FileInfo[]): string {
  return '';
}

// 9. Give a renamed copy of the file. Don't change the file you receive.
export function renameFile(file: FileInfo, name: string): FileInfo {
  return file;
}

// 10. Give the HTTP status of an error code from ERROR_STATUS, or 500 for an unknown code.
export function statusOf(code: string): number {
  return 0;
}

// 11. ⭐ Bonus. Count the files of each type:
//     two PNGs and one PDF give { 'image/png': 2, 'application/pdf': 1 }.
export function countByType(files: FileInfo[]): Record<string, number> {
  return {};
}
