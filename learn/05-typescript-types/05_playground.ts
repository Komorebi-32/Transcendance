/**
 * Module 05 playground. Run it, change something, run it again:
 *
 *   node learn/05-typescript-types/05_playground.ts
 *
 * Most of this module happens in VS Code, not in the terminal: types are checked by the editor,
 * then removed before Node runs the file. Uncomment the "Try" lines and read the red underlines.
 */

// --- interface ---
interface FileInfo {
  name: string;
  size: number;
  type: string;
}

function describeFile(file: FileInfo): string {
  return `${file.name}, ${file.size} bytes`;
}

const cat: FileInfo = { name: 'cat.png', size: 2048, type: 'image/png' };
console.log(describeFile(cat));
// Try: remove `type: 'image/png'` from cat. What does VS Code say is missing?

// --- type ---
type Formatter = (bytes: number) => string;
const formatKb: Formatter = (bytes) => `${Math.round(bytes / 1024)} kB`; // hover over `bytes`
console.log(formatKb(348160));

// --- optional ---
interface Member {
  nickname: string;
  avatarUrl?: string;
}
const ada: Member = { nickname: 'Ada' };
const bao: Member = { nickname: 'Bao', avatarUrl: '/avatars/bao.png' };
console.log(ada.avatarUrl, bao.avatarUrl);
console.log(ada.avatarUrl?.length ?? 0, bao.avatarUrl?.length ?? 0);
// Try: console.log(ada.avatarUrl.length);

// --- readonly ---
interface UploadedFile {
  readonly id: string;
}
const uploaded: UploadedFile = { id: 'f3a9' };
console.log(uploaded.id);
// Try: uploaded.id = 'other';

// --- extends ---
interface UploadedFileDetails extends UploadedFile {
  name: string;
  size: number;
}
const details: UploadedFileDetails = { id: 'f3a9', name: 'cat.png', size: 2048 };
console.log(details);

// --- shape, not name ---
const browserFile = { name: 'dog.jpg', size: 4096, type: 'image/jpeg', lastModified: 1702 };
console.log(describeFile(browserFile)); // accepted: it has everything FileInfo needs
// Try: const typo: Member = { nickname: 'Ada', avatarURL: '/a.png' };

// --- unknown ---
function messageOf(error: unknown): string {
  if (typeof error === 'string') return error;
  return 'Unknown error';
}
console.log(messageOf('Disk full'), '|', messageOf(42));
// Try: change `unknown` to `any`, then write `return error.message.toUpperCase();` as the
// first line of messageOf. VS Code accepts it; run the playground and watch it crash.

export {};
