/**
 * Module 04 exercises: this file is part of them (exercises 2 and 7).
 */

export const KB = 1024;
export const MB = 1024 * KB;

/** The shape of a file, for exercise 7. */
export interface FileInfo {
  name: string;
  size: number;
}

// 2. This function is useful elsewhere, but other files can't import it. Fix that.
function formatKb(bytes: number): string {
  return `${Math.round(bytes / KB)} kB`;
}
