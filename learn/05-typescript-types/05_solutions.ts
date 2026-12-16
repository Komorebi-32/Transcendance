// Module 05 solutions. Other answers can be just as right: if the tests pass, it works.

// 1.
export interface FileInfo {
  name: string;
  size: number;
  type: string;
}

// 2.
export interface Member {
  nickname: string;
  avatarUrl?: string;
}

// 3.
export interface UploadedFile {
  readonly id: string;
}

// 4. The parameter's name, `progress`, is for readers: only its type is checked.
export interface UploadOptions {
  onProgress: (progress: number) => void;
  signal: AbortSignal;
}

// 5. With the type on the variable, `bytes` gets its type from Formatter.
export type Formatter = (bytes: number) => string;
export const formatKb: Formatter = (bytes) => `${Math.round(bytes / 1024)} kB`;

// 6. size as a number, and no `pages`: FileInfo has no such property.
export const sampleFile: FileInfo = {
  name: 'plan.pdf',
  size: 2048,
  type: 'application/pdf',
};

// 7. Also possible: `member.avatarUrl === undefined ? … : …`
export function describeMember(member: Member): string {
  return member.avatarUrl ? member.nickname : `${member.nickname} (no avatar)`;
}

// 8.
export interface UploadedFileDetails extends UploadedFile {
  name: string;
  size: number;
}

// 9. Each `typeof` check tells TypeScript what `error` is inside its `if`.
export function messageOf(error: unknown): string {
  if (typeof error === 'string') return error;
  if (typeof error === 'number') return `Error code ${error}`;
  return 'Unknown error';
}

// 10.
export interface Room {
  readonly id: string;
  name: string;
  members: Member[];
  volume?: number;
  onJoin: (member: Member) => void;
}
