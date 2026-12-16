/**
 * Module 05 exercises. Run `pnpm learn 05` and make every test green.
 * Do them in order: later exercises use the types of earlier ones.
 * Hints are at the end of 05_lesson.md.
 */

// 1. Write and export an interface named FileInfo, for a file with a name (text),
//    a size in bytes (a number) and a type, like 'image/png' (text).

// 2. Write and export an interface named Member: a nickname (text), and an avatar address,
//    avatarUrl (text), that a member may not have.

// 3. Write and export an interface named UploadedFile, with an id (text) that can never be
//    changed once set.

// 4. Write and export an interface named UploadOptions, like the upload field's:
//    onProgress, a function that takes a progress (a number) and gives back nothing;
//    signal, an AbortSignal.

// 5. Write and export a type named Formatter: a function that takes a number of bytes and
//    gives back a string. Then give formatKb the type Formatter.
export const formatKb = (bytes: number) => `${Math.round(bytes / 1024)} kB`;

// 6. This sample file doesn't match FileInfo: fix it so it does, without changing FileInfo.
//    It's a 2048-byte PDF named 'plan.pdf'.
export const sampleFile: FileInfo = {
  name: 'plan.pdf',
  size: '2048',
  type: 'application/pdf',
  pages: 3,
};

// 7. Describe a member: 'Bao' when they have an avatar, 'Bao (no avatar)' when they don't.
export function describeMember(member: Member): string {
  return '';
}

// 8. Write and export an interface named UploadedFileDetails: everything UploadedFile has,
//    plus a name (text) and a size (a number). Use `extends`.

// 9. An error can be anything. Give it as text: a string is given as it is,
//    a number n gives 'Error code n', anything else gives 'Unknown error'.
export function messageOf(error: unknown): string {
  return '';
}

// 10. ⭐ Bonus. Write and export an interface named Room, for a room of the Showcase Room:
//     an id (text) that never changes, a name (text), its members (a list of Member),
//     an optional volume (a number), and onJoin, a function that takes the Member who
//     joins and gives back nothing.
