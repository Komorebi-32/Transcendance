import { expectTypeOf, it } from 'vitest';
// The whole file as one namespace: a missing type then fails only its own test.
import type * as exercises from './05_exercises';

it('1. FileInfo has a name, a size and a type', () => {
  expectTypeOf<exercises.FileInfo>().toEqualTypeOf<{ name: string; size: number; type: string }>();
});

it('2. Member has a nickname and an optional avatarUrl', () => {
  expectTypeOf<exercises.Member>().toEqualTypeOf<{ nickname: string; avatarUrl?: string }>();
});

it('3. UploadedFile has a read-only id', () => {
  expectTypeOf<exercises.UploadedFile>().toEqualTypeOf<{ readonly id: string }>();
});

it('4. UploadOptions has onProgress and signal', () => {
  expectTypeOf<exercises.UploadOptions>().toEqualTypeOf<{
    onProgress: (progress: number) => void;
    signal: AbortSignal;
  }>();
});

it('5. Formatter is a function from bytes to text, and formatKb is one', () => {
  expectTypeOf<exercises.Formatter>().toEqualTypeOf<(bytes: number) => string>();
  expectTypeOf<typeof exercises.formatKb>().toEqualTypeOf<exercises.Formatter>();
});

it('8. UploadedFileDetails extends UploadedFile with a name and a size', () => {
  expectTypeOf<exercises.UploadedFileDetails>().toEqualTypeOf<{
    readonly id: string;
    name: string;
    size: number;
  }>();
  expectTypeOf<exercises.UploadedFileDetails>().toExtend<exercises.UploadedFile>();
});

it('10. ⭐ Room has all its properties', () => {
  expectTypeOf<exercises.Room>().toEqualTypeOf<{
    readonly id: string;
    name: string;
    members: exercises.Member[];
    volume?: number;
    onJoin: (member: exercises.Member) => void;
  }>();
});
