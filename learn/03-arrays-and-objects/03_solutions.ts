// Module 03 solutions. Other answers can be just as right: if the tests pass, it works.

type FileInfo = { name: string; size: number; type: string };

const FILE_MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'application/pdf'];
const ERROR_STATUS: Record<string, number> = {
  not_found: 404,
  payload_too_large: 413,
  unsupported_media_type: 415,
};

// 1.
export function lastFile(files: string[]): string | undefined {
  return files.at(-1);
}

// 2.
export function isAllowedType(type: string): boolean {
  return ALLOWED_TYPES.includes(type);
}

// 3.
export function fileNames(files: FileInfo[]): string[] {
  return files.map((file) => file.name);
}

// 4.
export function imagesOnly(files: FileInfo[]): FileInfo[] {
  return files.filter((file) => file.type.startsWith('image/'));
}

// 5.
export function findByName(files: FileInfo[], name: string): FileInfo | undefined {
  return files.find((file) => file.name === name);
}

// 6. Also possible in one line: files.reduce((total, file) => total + file.size, 0)
export function totalSize(files: FileInfo[]): number {
  let total = 0;
  for (const file of files) {
    total += file.size;
  }
  return total;
}

// 7.
export function anyTooLarge(files: FileInfo[]): boolean {
  return files.some((file) => file.size > FILE_MAX_SIZE);
}

// 8.
export function nameList(files: FileInfo[]): string {
  return files.map((file) => file.name).join(', ');
}

// 9. `file.name = name; return file;` would pass the first test, but change the original.
export function renameFile(file: FileInfo, name: string): FileInfo {
  return { ...file, name };
}

// 10.
export function statusOf(code: string): number {
  return ERROR_STATUS[code] ?? 500;
}

// 11.
export function countByType(files: FileInfo[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const file of files) {
    counts[file.type] = (counts[file.type] ?? 0) + 1;
  }
  return counts;
}
