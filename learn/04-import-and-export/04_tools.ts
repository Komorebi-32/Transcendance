/** Module 04 playground's helper module: what it exports, the playground can import. */

const KB = 1024; // not exported: private to this file

export const MB = 1024 * KB;

export function formatKb(bytes: number): string {
  return `${Math.round(bytes / KB)} kB`;
}

export interface FileInfo {
  name: string;
  size: number;
}

export default function welcome(name: string): string {
  return `Welcome to the Showcase Room, ${name}`;
}
